import http.server
import os
import posixpath
import socket
import socketserver
import urllib.parse

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("PORT", "8080"))

DOWNLOAD_EXTENSIONS = (".apk", ".exe", ".msi", ".dmg", ".zip", ".appimage")
BLOCKED_SEGMENTS = {".git", ".agents", "__pycache__"}

EXTRA_MIME_TYPES = {
    ".apk": "application/vnd.android.package-archive",
    ".webmanifest": "application/manifest+json; charset=utf-8",
    ".webp": "image/webp",
    ".exe": "application/vnd.microsoft.portable-executable",
    ".msi": "application/x-msi",
    ".dmg": "application/x-apple-diskimage",
    ".appimage": "application/x-executable",
    ".zip": "application/zip",
    ".json": "application/json; charset=utf-8",
}


def get_lan_ip():
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"


class DevHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        **EXTRA_MIME_TYPES,
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def _is_blocked_path(self):
        parsed = urllib.parse.urlsplit(self.path)
        clean_path = posixpath.normpath(urllib.parse.unquote(parsed.path))
        parts = [p for p in clean_path.split("/") if p]
        for part in parts:
            if part.startswith(".") or part in BLOCKED_SEGMENTS:
                return True
        return False

    def do_GET(self):
        if self._is_blocked_path():
            self.send_error(403, "Forbidden")
            return
        super().do_GET()

    def do_HEAD(self):
        if self._is_blocked_path():
            self.send_error(403, "Forbidden")
            return
        super().do_HEAD()

    def list_directory(self, path):
        self.send_error(403, "Directory listing disabled")
        return None

    def end_headers(self):
        parsed = urllib.parse.urlsplit(self.path)
        clean_path = posixpath.normpath(urllib.parse.unquote(parsed.path))
        ext = os.path.splitext(clean_path)[1].lower()

        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")

        if ext in DOWNLOAD_EXTENSIONS:
            filename = os.path.basename(clean_path) or f"solutions-package{ext}"
            safe_name = "".join(c for c in filename if c.isalnum() or c in "._-")
            self.send_header("Content-Disposition", f'attachment; filename="{safe_name}"')
            self.send_header("Cache-Control", "no-store, max-age=0")
        else:
            self.send_header("Cache-Control", "no-store, must-revalidate")

        super().end_headers()

    def log_message(self, format, *args):
        pass


class LanServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    lan_ip = get_lan_ip()
    with LanServer(("0.0.0.0", PORT), DevHandler) as httpd:
        print(f"Local:   http://localhost:{PORT}", flush=True)
        print(f"Phone:   http://{lan_ip}:{PORT}", flush=True)
        httpd.serve_forever()
