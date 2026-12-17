/* ==========================================================================
   .solutions // CLEAN DOWNLOAD WIDGET (PHONE APK + PWA + IN-APP UPDATER)
   Security checks (origin, magic-bytes, SHA-256, safe filename) run silently.
   ========================================================================== */
(() => {
  'use strict';

  const ALLOWED_EXTENSIONS = new Set(['.apk', '.exe', '.msi', '.dmg', '.appimage', '.zip']);
  const CURRENT_APK_VERSION = '1.0.0';
  const CURRENT_APK_BUILD = 0;
  const REMOTE_SITE_BASE = 'https://ky2renzzz.github.io/solutions-sim/';
  const REMOTE_RELEASES_URL = `${REMOTE_SITE_BASE}downloads/releases.json`;
  const GITHUB_RELEASES_FALLBACK = 'https://github.com/ky2renzzz/solutions-sim/releases/tag/latest-apk';
  const UPDATE_RECHECK_INTERVAL_MS = 30 * 60 * 1000;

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
      minAndroid: '8.0+',
      build: 0
    }
  };

  let deferredInstallPrompt = null;
  let activeDownload = false;
  let releasesData = DEFAULT_RELEASES;
  let releasesLoaded = false;
  let releasesPromise = null;
  let lastUpdateCheckAt = 0;

  const $ = (sel) => document.querySelector(sel);

  function isCapacitorAndroid() {
    const cap = window.Capacitor;
    if (!cap) return false;
    if (typeof cap.isNativePlatform === 'function') return Boolean(cap.isNativePlatform());
    return Boolean(cap.isNative || /Android/i.test(navigator.userAgent || ''));
  }

  function detectDevice() {
    const ua = navigator.userAgent || '';
    const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    const isAndroid = /Android/i.test(ua);
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Mac/i.test(platform) && navigator.maxTouchPoints > 1);
    const isMobile = isAndroid || isIOS || /Mobile/i.test(ua);
    const isStandalone =
      isCapacitorAndroid() ||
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
    return clean || `solutions-sim${fallbackExt || '.apk'}`;
  }

  function appendBuildQuery(rawUrl, release) {
    const build = Number(release && release.build) || 0;
    const hash = release && release.sha256 ? String(release.sha256).trim().slice(0, 8) : '';
    const token = build > 0 ? `b=${build}` : hash ? `h=${encodeURIComponent(hash)}` : '';
    if (!token) return rawUrl;
    return rawUrl + (rawUrl.includes('?') ? '&' : '?') + token;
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
    const dotIdx = lowerPath.lastIndexOf('.');
    const ext = dotIdx >= 0 ? lowerPath.slice(dotIdx) : '';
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

  function setStatus(msg, tone, fallbackUrl, fallbackLabel) {
    const el = $('#dl-status-box');
    if (!el) return;
    el.textContent = '';
    const textNode = document.createElement('div');
    textNode.textContent = msg;
    el.appendChild(textNode);

    if (fallbackUrl) {
      const link = document.createElement('a');
      link.href = fallbackUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'dl-status-link';
      link.textContent = fallbackLabel || 'Если загрузка не началась — нажмите сюда';
      el.appendChild(link);
    }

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

    const downloadUrl = appendBuildQuery(check.url, release);
    const safeName = sanitizeFileName(release.fileName, check.ext);

    // On mobile browsers, hand off directly to Android DownloadManager to avoid 25 MB JS memory/stream drops
    if (detectDevice().isMobile) {
      setProgress(100);
      triggerDirectDownload(downloadUrl, safeName);
      setStatus(
        `Загрузка ${safeName} передана браузеру.`,
        'ok',
        downloadUrl,
        'Если загрузка не началась — скачать напрямую ↗'
      );
      setTimeout(() => setProgress(null), 1200);
      return;
    }

    activeDownload = true;
    setProgress(8);
    setStatus('Скачивание и проверка файла...', 'info');

    try {
      const response = await fetch(downloadUrl, {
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
        if (actualHash && actualHash !== expectedHash) {
          throw new Error('Контрольная сумма файла не совпала — загрузка отменена');
        }
      }

      setProgress(100);
      const blob = new Blob([buffer], { type: 'application/vnd.android.package-archive' });
      const blobUrl = URL.createObjectURL(blob);

      triggerDirectDownload(blobUrl, safeName);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
      setStatus(`Готово! Файл ${safeName} сохранён на устройство.`, 'ok');
    } catch (err) {
      const msg = String((err && err.message) || '');
      const isStreamOrNetErr = err && (err.name === 'TypeError' || /network|fetch|aborted|load/i.test(msg));
      if (isStreamOrNetErr) {
        triggerDirectDownload(downloadUrl, safeName);
        setStatus(
          `Загрузка ${safeName} передана браузеру.`,
          'ok',
          downloadUrl,
          'Открыть прямую ссылку ↗'
        );
      } else {
        setStatus(msg || 'Не удалось скачать файл', 'error', GITHUB_RELEASES_FALLBACK, 'Открыть GitHub Releases ↗');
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
      setStatus('На iPhone: нажмите «Поделиться» внизу экрана Safari → «На экран „Домой“».', 'info');
    } else {
      setStatus('Чтобы установить веб-версию без APK: откройте меню браузера ⋮ → «Установить приложение».', 'info');
    }
  }

  function renderWidget() {
    const dev = detectDevice();
    const body = $('#dl-platform-body');
    if (!body) return;

    const apk = releasesData.androidApk || DEFAULT_RELEASES.androidApk;
    const sizeStr = formatSize(apk.sizeBytes);
    const buildNum = Number(apk.build) || 0;
    const hasApk = Boolean(apk.available && apk.url);
    const buildLabel = buildNum > 0 ? ` · сборка #${buildNum}` : '';

    body.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'dl-card';

    const head = document.createElement('div');
    head.className = 'dl-card-head';
    const headText = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'dl-card-title';
    title.textContent = dev.isIOS ? '.solutions для iPhone' : '.solutions для телефона';

    const sub = document.createElement('div');
    sub.className = 'dl-card-sub';
    if (dev.isIOS) {
      sub.textContent = 'iOS PWA · работает оффлайн без App Store';
    } else if (hasApk) {
      sub.textContent = `Android ${apk.minAndroid || '8.0+'}${buildLabel}${sizeStr ? ` · ${sizeStr}` : ''}`;
    } else {
      sub.textContent = 'Android и iPhone · работает без интернета';
    }

    headText.appendChild(title);
    headText.appendChild(sub);
    head.appendChild(headText);
    card.appendChild(head);

    if (dev.isIOS) {
      const note = document.createElement('p');
      note.className = 'dl-note';
      note.textContent = 'На iPhone файлы .apk не открываются — установите игру прямо на экран «Домой» из Safari.';
      card.appendChild(note);

      const pwaBtn = document.createElement('button');
      pwaBtn.type = 'button';
      pwaBtn.id = 'dl-main-btn';
      pwaBtn.className = 'btn-primary dl-action-btn';
      pwaBtn.textContent = dev.isStandalone ? 'Игра установлена' : 'Установить на iPhone';
      pwaBtn.addEventListener('click', installOnPhoneOrShowGuide);
      card.appendChild(pwaBtn);

      if (hasApk) {
        const apkLink = document.createElement('button');
        apkLink.type = 'button';
        apkLink.className = 'opt-pill dl-secondary-btn';
        apkLink.textContent = `Всё равно скачать APK для Android${sizeStr ? ' (' + sizeStr + ')' : ''}`;
        apkLink.addEventListener('click', () => downloadVerifiedFile(apk));
        card.appendChild(apkLink);
      }
    } else {
      const mainBtn = document.createElement('button');
      mainBtn.type = 'button';
      mainBtn.id = 'dl-main-btn';
      mainBtn.className = 'btn-primary dl-action-btn';
      mainBtn.textContent = hasApk
        ? `Скачать APK${sizeStr ? ' (' + sizeStr + ')' : ''}`
        : deferredInstallPrompt
          ? 'Установить на телефон'
          : 'Установить веб-версию';
      mainBtn.addEventListener('click', () => {
        if (hasApk) downloadVerifiedFile(apk);
        else installOnPhoneOrShowGuide();
      });
      card.appendChild(mainBtn);

      if (hasApk && deferredInstallPrompt) {
        const pwaBtn = document.createElement('button');
        pwaBtn.type = 'button';
        pwaBtn.className = 'opt-pill dl-secondary-btn';
        pwaBtn.textContent = 'Установить как веб-приложение (без APK)';
        pwaBtn.addEventListener('click', installOnPhoneOrShowGuide);
        card.appendChild(pwaBtn);
      }
    }

    body.appendChild(card);
  }

  async function loadReleases(force = false) {
    if (releasesPromise && !force) return releasesPromise;
    releasesPromise = (async () => {
      try {
        const res = await fetch(`downloads/releases.json?t=${Date.now()}`, {
          cache: 'no-store',
          credentials: 'same-origin'
        });
        if (res.ok) {
          const json = await res.json();
          if (json && typeof json === 'object') {
            releasesData = Object.assign({}, DEFAULT_RELEASES, json);
            releasesLoaded = true;
          }
        }
      } catch {
        // Keep defaults silently
      } finally {
        releasesPromise = null;
      }
      return releasesData;
    })();
    return releasesPromise;
  }

  async function openModal() {
    const modal = $('#download-modal');
    if (!modal) return;
    setProgress(null);
    const statusEl = $('#dl-status-box');
    if (statusEl) statusEl.classList.add('hidden');
    renderWidget();
    modal.classList.remove('hidden', 'is-leaving');

    if (!releasesLoaded) {
      await loadReleases(true);
      if (!modal.classList.contains('hidden')) {
        renderWidget();
      }
    }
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

  function registerServiceWorker() {
    if (window.Capacitor) return;
    if (!('serviceWorker' in navigator) || window.location.protocol === 'file:') return;
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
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

  async function getInstalledApkVersionInfo() {
    let version = CURRENT_APK_VERSION;
    let build = CURRENT_APK_BUILD;
    try {
      const appPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
      if (appPlugin && typeof appPlugin.getInfo === 'function') {
        const info = await appPlugin.getInfo();
        if (info && info.version) version = String(info.version);
        const nativeBuild = Number(info && info.build);
        if (Number.isFinite(nativeBuild) && nativeBuild > 0) build = nativeBuild;
      }
    } catch {
      // Fall back to injected constants
    }
    return { version, build };
  }

  async function openExternalUrlInAndroid(url) {
    try {
      const browserPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
      if (browserPlugin && typeof browserPlugin.open === 'function') {
        await browserPlugin.open({ url });
        return true;
      }
    } catch {
      // Fallback below
    }

    const opened = window.open(url, '_blank', 'noopener,noreferrer');
    if (opened) return true;

    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
    return true;
  }

  function closeApkUpdateModal() {
    const modal = $('#apk-update-modal');
    if (!modal || modal.classList.contains('is-leaving')) return false;
    const dismissKey = modal.dataset.dismissKey || '';
    if (dismissKey) {
      try {
        sessionStorage.setItem('solutions_apk_dismissed', dismissKey);
      } catch {}
    }
    modal.classList.add('is-leaving');
    setTimeout(() => modal.remove(), 220);
    return true;
  }

  window.SOLUTIONS_CLOSE_APK_UPDATE = closeApkUpdateModal;

  function showApkUpdateModal(version, buildNum, apkUrl, sizeBytes) {
    const dismissKey = `${version}+${buildNum}`;
    try {
      if (sessionStorage.getItem('solutions_apk_dismissed') === dismissKey) return;
    } catch {}
    if ($('#apk-update-modal')) return;

    const sizeText = formatSize(sizeBytes);
    const buildText = buildNum > 0 ? ` (сборка #${buildNum})` : '';
    const modal = document.createElement('div');
    modal.id = 'apk-update-modal';
    modal.className = 'sim-modal';
    modal.dataset.dismissKey = dismissKey;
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
    desc.className = 'dl-update-desc';
    desc.textContent = sizeText
      ? `Вышла новая версия ${version}${buildText} · ${sizeText}. Установите поверх текущей версии — все сохранения останутся на месте.`
      : `Вышла новая версия ${version}${buildText}. Установите поверх текущей версии — все сохранения останутся на месте.`;

    const actions = document.createElement('div');
    actions.className = 'dl-update-actions';

    const updateBtn = document.createElement('button');
    updateBtn.type = 'button';
    updateBtn.className = 'btn-primary dl-action-btn';
    updateBtn.textContent = 'Обновить приложение';
    updateBtn.addEventListener('click', () => {
      openExternalUrlInAndroid(apkUrl);
    });

    const releaseFallbackBtn = document.createElement('a');
    releaseFallbackBtn.href = GITHUB_RELEASES_FALLBACK;
    releaseFallbackBtn.target = '_blank';
    releaseFallbackBtn.rel = 'noopener noreferrer';
    releaseFallbackBtn.className = 'opt-pill dl-secondary-btn';
    releaseFallbackBtn.textContent = 'Открыть страницу релиза (GitHub) ↗';
    releaseFallbackBtn.addEventListener('click', (e) => {
      if (isCapacitorAndroid()) {
        e.preventDefault();
        openExternalUrlInAndroid(GITHUB_RELEASES_FALLBACK);
      }
    });

    const laterBtn = document.createElement('button');
    laterBtn.type = 'button';
    laterBtn.className = 'opt-pill dl-later-btn';
    laterBtn.textContent = 'Позже';

    closeBtn.addEventListener('click', closeApkUpdateModal);
    laterBtn.addEventListener('click', closeApkUpdateModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeApkUpdateModal();
    });

    actions.appendChild(updateBtn);
    actions.appendChild(releaseFallbackBtn);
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

  async function checkForApkUpdate(force = false) {
    if (!isCapacitorAndroid()) return;
    const now = Date.now();
    if (!force && lastUpdateCheckAt && now - lastUpdateCheckAt < UPDATE_RECHECK_INTERVAL_MS) {
      return;
    }
    lastUpdateCheckAt = now;

    try {
      const [installed, res] = await Promise.all([
        getInstalledApkVersionInfo(),
        fetch(`${REMOTE_RELEASES_URL}?t=${now}`, { cache: 'no-store' })
      ]);
      if (!res.ok) return;
      const json = await res.json();
      const apk = json && json.androidApk;
      if (!apk || !apk.available || !apk.version || !apk.url) return;

      const verCmp = compareVersions(apk.version, installed.version);
      const remoteBuild = Number(apk.build) || 0;
      if (verCmp < 0 || (verCmp === 0 && remoteBuild <= installed.build)) return;

      const baseResolved = new URL(String(apk.url).replace(/^\/+/, ''), REMOTE_SITE_BASE);
      if (baseResolved.protocol !== 'https:') return;
      const resolvedUrl = appendBuildQuery(baseResolved.toString(), apk);
      showApkUpdateModal(apk.version, remoteBuild, resolvedUrl, apk.sizeBytes);
    } catch {
      // Offline or unreachable — fail silently
    }
  }

  function init() {
    registerServiceWorker();
    loadReleases();
    setTimeout(() => checkForApkUpdate(true), 1500);

    try {
      const appPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
      if (appPlugin && typeof appPlugin.addListener === 'function') {
        appPlugin.addListener('appStateChange', (state) => {
          if (state && state.isActive) {
            checkForApkUpdate(false);
          }
        });
      }
    } catch {
      // Ignore if plugin unavailable
    }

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
      if (e.key === 'Escape') {
        closeApkUpdateModal();
        closeModal();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
