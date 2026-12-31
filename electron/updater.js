// AngreziKeys — Author: Tuppers. MIT License.
// Silent auto-update: check GitHub Releases in background, download
// silently, install on quit. No popup, no notification, no dialog.
function setupSilentAutoUpdate(app) {
  // Dev mode aur Portable build mein update nahi hota (Portable ko
  // electron-updater support nahi karta — sirf NSIS Setup build).
  if (!app.isPackaged) return null;
  if (process.env.PORTABLE_EXECUTABLE_DIR) return null;

  let autoUpdater;
  try {
    ({ autoUpdater } = require('electron-updater'));
  } catch {
    return null; // updater missing ho toh app normally chale, crash nahi
  }

  autoUpdater.autoDownload = true; // background mein chup-chaap download
  autoUpdater.autoInstallOnAppQuit = true; // band karne par install, popup nahi
  autoUpdater.allowPrerelease = false;
  autoUpdater.allowDowngrade = false;
  // Koi dialog/notification nahi — error sirf console log mein.
  autoUpdater.on('error', (err) => {
    console.log('[update] silent check failed:', err && err.message);
  });
  autoUpdater.on('update-downloaded', (info) => {
    console.log('[update] downloaded, will install on quit:', info && info.version);
  });

  const check = () => {
    autoUpdater.checkForUpdates().catch((err) => {
      console.log('[update] silent check failed:', err && err.message);
    });
  };
  // Start ke 30 second baad pehla check (app slow na ho), phir har 4 ghante.
  setTimeout(check, 30 * 1000);
  setInterval(check, 4 * 60 * 60 * 1000);
  return autoUpdater;
}

module.exports = { setupSilentAutoUpdate };
