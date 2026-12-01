/* =========================================================================
   APK DIRECT DOWNLOAD HANDLER, TOAST & SHA-256 VERIFICATION
   ========================================================================= */
window.ArrowDrift = window.ArrowDrift || {};

window.ArrowDrift.Download = (() => {
  const { CONFIG } = window.ArrowDrift;
  let hideTimer = null;
  let progressInterval = null;

  function startFileDownload() {
    const link = document.createElement('a');
    link.href = CONFIG.apkUrl;
    link.setAttribute('download', CONFIG.apkFileName);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function showDownloadToast() {
    const toast = document.getElementById('dlToast');
    const title = document.getElementById('dlToastTitle');
    const sub = document.getElementById('dlToastSub');
    const pct = document.getElementById('dlToastPct');
    const fill = document.getElementById('dlToastFill');
    const fallbackLink = document.getElementById('dlToastFallback');

    if (!toast) return;

    clearTimeout(hideTimer);
    clearInterval(progressInterval);

    toast.classList.add('show');
    title.textContent = 'Starting ArrowDrift APK Download...';
    sub.textContent = `${CONFIG.apkFileName} (${CONFIG.apkSizeLabel}) • ${CONFIG.packageId}`;
    pct.textContent = '25%';
    fill.style.width = '25%';

    if (fallbackLink) {
      fallbackLink.href = CONFIG.apkUrl;
      fallbackLink.setAttribute('download', CONFIG.apkFileName);
    }

    let progress = 25;
    progressInterval = setInterval(() => {
      progress = Math.min(100, progress + 25);
      pct.textContent = `${progress}%`;
      fill.style.width = `${progress}%`;

      if (progress >= 100) {
        clearInterval(progressInterval);
        title.textContent = 'APK Download Started!';
        sub.textContent = `Saving ${CONFIG.apkFileName} (${CONFIG.apkSizeLabel}). Open it on Android to install.`;
        hideTimer = setTimeout(() => toast.classList.remove('show'), 5200);
      }
    }, 140);
  }

  function triggerApkDownload() {
    showDownloadToast();
    startFileDownload();
  }

  function copyChecksum(btn) {
    const statusEl = btn.querySelector('[data-sha-status]');
    const onCopied = () => {
      if (statusEl) {
        statusEl.textContent = 'Copied!';
        setTimeout(() => {
          statusEl.textContent = 'Copy SHA-256';
        }, 2000);
      }
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(CONFIG.apkSha256).then(onCopied).catch(() => {});
    } else {
      const ta = document.createElement('textarea');
      ta.value = CONFIG.apkSha256;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        onCopied();
      } catch (_) {}
      document.body.removeChild(ta);
    }
  }

  function init() {
    document.querySelectorAll('[data-download-apk]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (el.tagName === 'A' && el.getAttribute('href')) {
          // Let the native <a href="app-release.apk" download> trigger directly
          showDownloadToast();
        } else {
          e.preventDefault();
          triggerApkDownload();
        }
      });
    });

    const shaBtn = document.getElementById('copyShaBtn');
    if (shaBtn) {
      shaBtn.addEventListener('click', () => copyChecksum(shaBtn));
    }

    const shaDisplay = document.getElementById('shaDisplayText');
    if (shaDisplay) {
      const shortHash = `${CONFIG.apkSha256.slice(0, 10)}…${CONFIG.apkSha256.slice(-8)}`;
      shaDisplay.textContent = `SHA-256: ${shortHash} • ${CONFIG.apkSizeLabel}`;
      shaDisplay.title = CONFIG.apkSha256;
    }
  }

  return { init, triggerApkDownload };
})();
