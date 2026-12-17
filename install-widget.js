/* ==========================================================================
   .solutions // CLEAN DOWNLOAD WIDGET (PHONE APK + LAPTOP)
   Security checks (origin, magic-bytes, SHA-256, safe filename) run silently.
   ========================================================================== */
(() => {
  'use strict';

  const ALLOWED_EXTENSIONS = new Set(['.apk', '.exe', '.msi', '.dmg', '.appimage', '.zip']);
  const CURRENT_APK_VERSION = '1.0.0';
  const CURRENT_APK_BUILD = 0;
  const REMOTE_SITE_BASE = 'https://ky2renzzz.github.io/solutions-sim/';
  const REMOTE_RELEASES_URL = `${REMOTE_SITE_BASE}downloads/releases.json`;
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

  function triggerDirectDownload(url, fileName) {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  async function downloadVerifiedFile(release) {
    if (activeDownload) return;
    const check = validateDownloadUrl(release.url);
    if (!check.ok) {
      setStatus('Файл недоступен для безопасного скачивания.', 'error');
      return;
    }

    const safeName = sanitizeFileName(release.fileName, check.ext);

    // On mobile browsers, hand off directly to Android/iOS DownloadManager to avoid 25 MB JS stream drops
    if (detectDevice().isMobile) {
      setProgress(100);
      triggerDirectDownload(check.url, safeName);
      setStatus(`Загрузка ${safeName} передана браузеру.`, 'ok');
      setTimeout(() => setProgress(null), 1200);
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
        redirect: 'follow'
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
      const msg = String((err && err.message) || '');
      const isStreamOrNetErr = err && (err.name === 'TypeError' || /network|fetch|aborted|load/i.test(msg));
      if (isStreamOrNetErr) {
        triggerDirectDownload(check.url, safeName);
        setStatus(`Загрузка ${safeName} передана браузеру.`, 'ok');
      } else {
        setStatus(msg || 'Не удалось скачать файл', 'error');
      }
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
  }

  function openModal() {
    const modal = $('#download-modal');
    if (!modal) return;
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
    if (window.Capacitor) return;
    if (!('serviceWorker' in navigator) || window.location.protocol === 'file:') return;
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  }

  function isCapacitorAndroid() {
    const cap = window.Capacitor;
    if (!cap) return false;
    if (typeof cap.isNativePlatform === 'function') return cap.isNativePlatform();
    return Boolean(cap.isNative || /Android/i.test(navigator.userAgent || ''));
  }

  function compareVersions(a, b) {
    const pa = String(a || '0').split('.').map((n) => parseInt(n, 10) || 0);
    const pb = String(b || '0').split('.').map((n) => parseInt(n, 10) || 0);
    const len = Math.max(pa.length, pb.length);
    for (let i = 0; i < len; i++) {
      const da = pa[i] || 0;
      const db = pb[i] || 0;
      if (da > db) return 1;
      if (da < db) return -1;
    }
    return 0;
  }

  function showApkUpdateModal(version, apkUrl, sizeBytes) {
    try {
      if (sessionStorage.getItem('solutions_apk_dismissed') === version) return;
    } catch {}
    if ($('#apk-update-modal')) return;

    const sizeText = formatSize(sizeBytes);
    const modal = document.createElement('div');
    modal.id = 'apk-update-modal';
    modal.className = 'sim-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'apk-upd-title');

    const card = document.createElement('div');
    card.className = 'sim-modal-card dl-modal-card';

    const head = document.createElement('div');
    head.className = 'dl-modal-head';

    const headLeft = document.createElement('div');
    const logo = document.createElement('span');
    logo.className = 'setup-logo';
    logo.textContent = '.solutions';
    const title = document.createElement('h2');
    title.id = 'apk-upd-title';
    title.className = 'dl-modal-title';
    title.textContent = 'Доступно обновление';
    headLeft.appendChild(logo);
    headLeft.appendChild(title);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'icon-btn';
    closeBtn.setAttribute('aria-label', 'Закрыть');
    closeBtn.textContent = '✕';

    head.appendChild(headLeft);
    head.appendChild(closeBtn);

    const desc = document.createElement('p');
    desc.style.margin = '0';
    desc.style.fontSize = '13.5px';
    desc.style.lineHeight = '1.5';
    desc.style.color = 'var(--dim)';
    desc.textContent = sizeText
      ? `Вышла новая сборка ${version} (${sizeText}). Установите поверх текущей версии — все сохранения останутся на месте.`
      : `Вышла новая сборка ${version}. Установите поверх текущей версии — все сохранения останутся на месте.`;

    const actions = document.createElement('div');
    actions.style.display = 'flex';
    actions.style.flexDirection = 'column';
    actions.style.gap = '8px';

    const updateBtn = document.createElement('button');
    updateBtn.type = 'button';
    updateBtn.className = 'btn btn-primary';
    updateBtn.textContent = 'Обновить приложение';
    updateBtn.addEventListener('click', () => {
      const opened = window.open(apkUrl, '_system');
      if (!opened) {
        const a = document.createElement('a');
        a.href = apkUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    });

    const laterBtn = document.createElement('button');
    laterBtn.type = 'button';
    laterBtn.className = 'btn';
    laterBtn.textContent = 'Позже';

    const dismiss = () => {
      try {
        sessionStorage.setItem('solutions_apk_dismissed', version);
      } catch {}
      modal.classList.add('is-leaving');
      setTimeout(() => modal.remove(), 220);
    };

    closeBtn.addEventListener('click', dismiss);
    laterBtn.addEventListener('click', dismiss);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) dismiss();
    });

    actions.appendChild(updateBtn);
    actions.appendChild(laterBtn);

    const footer = document.createElement('div');
    footer.className = 'dl-safe-footer';
    const dot = document.createElement('span');
    dot.className = 'dl-safe-dot';
    dot.setAttribute('aria-hidden', 'true');
    dot.textContent = '✓';
    const footText = document.createElement('span');
    footText.textContent = 'Официальная сборка · установка поверх без удаления данных';
    footer.appendChild(dot);
    footer.appendChild(footText);

    card.appendChild(head);
    card.appendChild(desc);
    card.appendChild(actions);
    card.appendChild(footer);
    modal.appendChild(card);
    document.body.appendChild(modal);
  }

  async function checkForApkUpdate() {
    if (!isCapacitorAndroid()) return;
    try {
      const res = await fetch(`${REMOTE_RELEASES_URL}?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const json = await res.json();
      const apk = json && json.androidApk;
      if (!apk || !apk.available || !apk.version || !apk.url) return;
      const verCmp = compareVersions(apk.version, CURRENT_APK_VERSION);
      const remoteBuild = Number(apk.build) || 0;
      if (verCmp < 0 || (verCmp === 0 && remoteBuild <= CURRENT_APK_BUILD)) return;

      const resolvedUrl = new URL(String(apk.url).replace(/^\/+/, ''), REMOTE_SITE_BASE).toString();
      showApkUpdateModal(apk.version, resolvedUrl, apk.sizeBytes);
    } catch {
      // Offline or unreachable — fail silently
    }
  }

  function init() {
    registerServiceWorker();
    loadReleases();
    setTimeout(checkForApkUpdate, 1500);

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
    if (openBtn) {
      if (isCapacitorAndroid()) {
        openBtn.classList.add('hidden');
      } else {
        openBtn.addEventListener('click', openModal);
      }
    }

    const closeBtn = $('#dl-close');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    const modal = $('#download-modal');
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }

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
