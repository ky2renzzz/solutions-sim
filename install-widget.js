/* ==========================================================================
   .solutions // CLEAN DOWNLOAD WIDGET (PHONE APK + LAPTOP)
   Security checks (origin, magic-bytes, SHA-256, safe filename) run silently.
   ========================================================================== */
(() => {
  'use strict';

  const ALLOWED_EXTENSIONS = new Set(['.apk', '.exe', '.msi', '.dmg', '.appimage', '.zip']);
  const DEFAULT_RELEASES = {
    appName: '.solutions — Brand Simulator',
    version: '1.0.0',
    androidApk: {
      available: false,
      version: '1.0.0',
      fileName: 'solutions-sim-1.0.0.apk',
      url: '',
      sha256: '',
      sizeBytes: 0,
      minAndroid: '8.0+'
    },
    laptop: {
      available: true,
      version: '1.0.0',
      fileName: 'solutions-sim-laptop.zip',
      url: 'downloads/solutions-sim-laptop.zip',
      sha256: '',
      sizeBytes: 0
    }
  };

  let deferredInstallPrompt = null;
  let activeDownload = false;
  let releasesData = DEFAULT_RELEASES;
  let currentPlatformTab = 'phone';

  const $ = (sel) => document.querySelector(sel);

  function detectDevice() {
    const ua = navigator.userAgent || '';
    const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    const isAndroid = /Android/i.test(ua);
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Mac/i.test(platform) && navigator.maxTouchPoints > 1);
    const isMobile = isAndroid || isIOS || /Mobile/i.test(ua);
    const isStandalone =
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;

    return { isAndroid, isIOS, isMobile, isStandalone };
  }

  function formatSize(bytes) {
    if (!bytes || bytes <= 0) return '';
    const mb = bytes / (1024 * 1024);
    if (mb >= 1) return `${mb.toFixed(1)} МБ`;
    return `${Math.max(1, Math.round(bytes / 1024))} КБ`;
  }

  function sanitizeFileName(name, fallbackExt) {
    const clean = String(name || '')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .replace(/\.{2,}/g, '.');
    return clean || `solutions-sim${fallbackExt || '.zip'}`;
  }

  function validateDownloadUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string' || rawUrl.includes('..')) {
      return { ok: false };
    }
    let parsed;
    try {
      parsed = new URL(rawUrl, window.location.href);
    } catch {
      return { ok: false };
    }
    const sameOrigin = parsed.origin === window.location.origin;
    if (!sameOrigin && parsed.protocol !== 'https:') return { ok: false };
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return { ok: false };

    const lowerPath = parsed.pathname.toLowerCase();
    const ext = lowerPath.slice(lowerPath.lastIndexOf('.'));
    if (!ALLOWED_EXTENSIONS.has(ext)) return { ok: false };

    return { ok: true, url: parsed.toString(), ext, sameOrigin };
  }

  function checkMagicBytes(bytes, ext) {
    if (!bytes || bytes.length < 4) return false;
    const headAscii = String.fromCharCode(...bytes.slice(0, 15)).trimStart().toLowerCase();
    if (headAscii.startsWith('<!doctype') || headAscii.startsWith('<html') || headAscii.startsWith('<?xml')) {
      return false;
    }
    if (ext === '.apk' || ext === '.zip') {
      return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
    }
    if (ext === '.exe') {
      return bytes[0] === 0x4d && bytes[1] === 0x5a;
    }
    if (ext === '.appimage') {
      return bytes[0] === 0x7f && bytes[1] === 0x45 && bytes[2] === 0x4c && bytes[3] === 0x46;
    }
    return true;
  }

  async function computeSha256Hex(buffer) {
    if (!window.crypto || !window.crypto.subtle) return null;
    const digest = await window.crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  function setStatus(msg, tone) {
    const el = $('#dl-status-box');
    if (!el) return;
    el.textContent = msg;
    el.className = 'dl-status-box' + (tone ? ` is-${tone}` : '');
    el.classList.remove('hidden');
  }

  function setProgress(pct) {
    const wrap = $('#dl-progress-wrap');
    const bar = $('#dl-progress-bar');
    if (!wrap || !bar) return;
    if (pct === null) {
      wrap.classList.add('hidden');
      bar.style.width = '0%';
      return;
    }
    wrap.classList.remove('hidden');
    bar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
  }

  async function downloadVerifiedFile(release) {
    if (activeDownload) return;
    const check = validateDownloadUrl(release.url);
    if (!check.ok) {
      setStatus('Файл недоступен для безопасного скачивания.', 'error');
      return;
    }

    activeDownload = true;
    setProgress(8);
    setStatus('Скачивание и проверка файла...', 'info');

    try {
      const response = await fetch(check.url, {
        method: 'GET',
        cache: 'no-store',
        credentials: check.sameOrigin ? 'same-origin' : 'omit',
        redirect: 'error'
      });

      if (!response.ok) {
        throw new Error('Файл не найден на сервере');
      }

      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      if (contentType.includes('text/html')) {
        throw new Error('Некорректный ответ сервера');
      }

      const total = Number(response.headers.get('content-length') || release.sizeBytes || 0);
      let buffer;

      if (response.body && response.body.getReader) {
        const reader = response.body.getReader();
        const chunks = [];
        let received = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          received += value.byteLength;
          if (total > 0) {
            setProgress(Math.round((received / total) * 84) + 8);
          }
        }
        const merged = new Uint8Array(received);
        let offset = 0;
        for (const chunk of chunks) {
          merged.set(chunk, offset);
          offset += chunk.byteLength;
        }
        buffer = merged.buffer;
      } else {
        buffer = await response.arrayBuffer();
      }

      setProgress(95);
      const bytes = new Uint8Array(buffer);
      if (!checkMagicBytes(bytes, check.ext)) {
        throw new Error('Файл повреждён или не прошёл проверку подлинности');
      }

      const expectedHash = (release.sha256 || '').trim().toLowerCase();
      if (expectedHash && window.crypto && window.crypto.subtle) {
        const actualHash = await computeSha256Hex(buffer);
        if (actualHash !== expectedHash) {
          throw new Error('Контрольная сумма файла не совпала — загрузка отменена');
        }
      }

      setProgress(100);
      const safeName = sanitizeFileName(release.fileName, check.ext);
      const blob = new Blob([buffer], { type: 'application/octet-stream' });
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = safeName;
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
      setStatus(`Готово! Файл ${safeName} сохранён на устройство.`, 'ok');
    } catch (err) {
      setStatus(err.message || 'Не удалось скачать файл', 'error');
    } finally {
      activeDownload = false;
      setTimeout(() => setProgress(null), 1000);
    }
  }

  async function installOnPhoneOrShowGuide() {
    const dev = detectDevice();
    if (dev.isStandalone) {
      setStatus('Игра уже установлена на вашем устройстве.', 'ok');
      return;
    }

    if (deferredInstallPrompt) {
      try {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          setStatus('Игра устанавливается на экран телефона.', 'ok');
        } else {
          setStatus('Установка отменена.', 'info');
        }
        deferredInstallPrompt = null;
        renderWidget();
        return;
      } catch {
        // fallback to manual instruction below
      }
    }

    if (dev.isIOS) {
      setStatus('На iPhone: нажмите «Поделиться» внизу экрана → «На экран „Домой“».', 'info');
    } else {
      setStatus('APK-файл ещё не добавлен в сборку. Чтобы поставить игру на телефон прямо сейчас: откройте меню браузера ⋮ → «Установить приложение».', 'info');
    }
  }

  function renderWidget() {
    const dev = detectDevice();
    const body = $('#dl-platform-body');
    if (!body) return;

    document.querySelectorAll('.dl-tab-btn').forEach((btn) => {
      const active = btn.dataset.platform === currentPlatformTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (currentPlatformTab === 'phone') {
      const apk = releasesData.androidApk || DEFAULT_RELEASES.androidApk;
      const sizeStr = formatSize(apk.sizeBytes);
      const hasApk = Boolean(apk.available && apk.url);

      body.innerHTML = `
        <div class="dl-card">
          <div class="dl-card-head">
            <div>
              <div class="dl-card-title">.solutions для телефона</div>
              <div class="dl-card-sub">${hasApk ? `Android ${apk.minAndroid || '8.0+'} · ${sizeStr || 'APK'}` : 'Android и iPhone · работает без интернета'}</div>
            </div>
            <span class="dl-badge is-ready">${hasApk ? 'APK' : 'Готово'}</span>
          </div>
          ${dev.isIOS && hasApk ? '<p class="dl-note">На iPhone файлы .apk не открываются — установите игру через «На экран Домой».</p>' : ''}
          <button type="button" id="dl-main-btn" class="btn-primary dl-action-btn">
            ${hasApk ? `Скачать APK${sizeStr ? ' (' + sizeStr + ')' : ''}` : deferredInstallPrompt ? 'Установить на телефон' : 'Скачать на телефон'}
          </button>
        </div>
      `;

      const btn = $('#dl-main-btn');
      if (btn) {
        btn.addEventListener('click', () => {
          if (hasApk) downloadVerifiedFile(apk);
          else installOnPhoneOrShowGuide();
        });
      }
    } else {
      const laptop = releasesData.laptop || DEFAULT_RELEASES.laptop;
      const sizeStr = formatSize(laptop.sizeBytes);
      const hasZip = Boolean(laptop.available && laptop.url);

      body.innerHTML = `
        <div class="dl-card">
          <div class="dl-card-head">
            <div>
              <div class="dl-card-title">.solutions для ноутбука</div>
              <div class="dl-card-sub">Windows, macOS и Linux · полный оффлайн-архив${sizeStr ? ' · ' + sizeStr : ''}</div>
            </div>
            <span class="dl-badge is-ready">ZIP</span>
          </div>
          <button type="button" id="dl-main-btn" class="btn-primary dl-action-btn">
            Скачать на ноутбук${sizeStr ? ' (' + sizeStr + ')' : ''}
          </button>
        </div>
      `;

      const btn = $('#dl-main-btn');
      if (btn) {
        btn.addEventListener('click', () => {
          if (hasZip) {
            downloadVerifiedFile(laptop);
          } else {
            setStatus('Архив для ноутбука пока не прикреплён.', 'info');
          }
        });
      }
    }
  }

  function openModal() {
    const modal = $('#download-modal');
    if (!modal) return;
    const dev = detectDevice();
    currentPlatformTab = dev.isMobile ? 'phone' : 'laptop';
    setProgress(null);
    const statusEl = $('#dl-status-box');
    if (statusEl) statusEl.classList.add('hidden');
    renderWidget();
    modal.classList.remove('hidden', 'is-leaving');
  }

  function closeModal() {
    const modal = $('#download-modal');
    if (!modal || modal.classList.contains('hidden')) return;
    modal.classList.add('is-leaving');
    setTimeout(() => {
      modal.classList.add('hidden');
      modal.classList.remove('is-leaving');
    }, 240);
  }

  async function loadReleases() {
    try {
      const res = await fetch('downloads/releases.json', { cache: 'no-store', credentials: 'same-origin' });
      if (res.ok) {
        const json = await res.json();
        if (json && typeof json === 'object') {
          releasesData = Object.assign({}, DEFAULT_RELEASES, json);
        }
      }
    } catch {
      // Keep defaults silently
    }
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator) || window.location.protocol === 'file:') return;
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  }

  function init() {
    registerServiceWorker();
    loadReleases();

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      const modal = $('#download-modal');
      if (modal && !modal.classList.contains('hidden')) {
        renderWidget();
      }
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      setStatus('Игра установлена на устройство.', 'ok');
      renderWidget();
    });

    const openBtn = $('#btn-download-app');
    if (openBtn) openBtn.addEventListener('click', openModal);

    const closeBtn = $('#dl-close');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    const modal = $('#download-modal');
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }

    document.querySelectorAll('.dl-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentPlatformTab = btn.dataset.platform === 'laptop' ? 'laptop' : 'phone';
        const statusEl = $('#dl-status-box');
        if (statusEl) statusEl.classList.add('hidden');
        renderWidget();
      });
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
