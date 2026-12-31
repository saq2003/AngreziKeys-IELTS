# Silent Auto-Update — AngreziKeys

Author: Tuppers

## Windows app (Setup build)

- The installed Setup build checks GitHub Releases in the background
  (30 seconds after start, then every 4 hours) using `electron-updater`.
- Updates download silently — no popup, no notification, no dialog.
- The update installs automatically when the user quits the app
  (`autoInstallOnAppQuit`), and the next launch runs the new version.
- NSIS is configured as one-click, per-user, so installation needs no
  admin prompt.
- The Portable build does not auto-update (electron-updater limitation);
  only the Setup build does.
- Version 1.0.0 did not contain the updater, so users must install
  1.0.1 (or later) once manually; every update after that is silent.

## Publishing an update

1. Bump `version` in `package.json`.
2. Push a tag, e.g. `v1.0.2`.
3. GitHub Actions builds the installer and publishes the release with
   `AngreziKeys-Setup-<version>.exe`, `latest.yml` and the `.blockmap`
   file — `latest.yml` is required for the updater to see the release.
4. Installed apps pick it up silently on their next background check.

## Website

The website is deployed from this repository (Vercel), so every push to
`main` redeploys it automatically — visitors always get the latest
version with no action needed.

## Signing limit (honest note)

The installer is not code-signed. Windows SmartScreen may warn on the
first manual install ("More info → Run anyway"). Silent background
updates after that do not show SmartScreen, but a signed certificate
would still be needed for a fully warning-free first install.
