## Android app

A native Android WebView wrapper is included in `android/`. It packages the same Pocket PC web app into an installable APK. Every push to `main` runs the Android build workflow and publishes the APK as a GitHub Release asset.

- **Download APK:** [Pocket PC Android releases](https://github.com/haneeshblox-spec/Pocket-PC/releases/tag/android-latest)
- **Build status:** [Android APK workflow](https://github.com/haneeshblox-spec/Pocket-PC/actions/workflows/android-apk.yml)
- **Install:** download `Pocket-PC-Android.apk` on Android, open it, and allow installation from your browser/files app if Android asks.
- The automated output is an **unsigned debug APK** for testing, not a Play Store-signed release.

# Pocket PC 5.0

A mobile-first desktop environment simulation for Android phones and modern browsers. Pocket PC gives you a familiar desktop workspace, app launcher, taskbar, draggable windows and a set of built-in productivity and creative tools.

## Run

Open `index.html`, or serve this folder from a static HTTPS host. For an app-like experience, use your mobile browser's **Add to Home screen / Install app** option.

## Use your phone like a PC

1. Open the hosted Pocket PC HTTPS site in Chrome on Android.
2. Use Chrome's **⋮ → Install app** or **Add to Home screen**, then launch its icon.
3. Rotate to landscape and open apps from the Start menu.
4. Optionally pair a Bluetooth keyboard and mouse in Android Settings → Bluetooth.
5. For a monitor, check whether your exact phone model supports USB-C video output or a desktop mode before buying an adapter. Some phones only mirror their display.

The in-app **Phone-to-PC Guide** walks through these steps. Pocket PC is a desktop-style web app running on Android, not a replacement operating system or Windows PC emulator.

## Apps and features

- **Desktop Hub:** a start page with a live clock, common app shortcuts, setup guide and keyboard shortcut tips.
- **Web Studio:** write HTML, CSS and JavaScript in one place, save a starter project locally, and preview it in a sandboxed frame with network access blocked.
- **Clock:** live local time plus UTC, New York and London clocks.
- **Touchpad:** virtual pointer with click, right-click, double-click and scrolling inside Pocket PC.
- **Task Manager:** view, switch and close Pocket PC windows, plus browser-reported battery and storage hints.
- **Web Studio improvements:** automatic local saving and export as a standalone HTML file.
- **Reliability:** window positions stay put when app contents refresh, and Code Studio's worker timeout no longer overwrites completed output.
- **Workspace 4.0:** full-screen mode, a simple lock screen, window snapping on larger screens, resizable desktop windows, light/midnight themes, display scale, show-desktop control and keyboard shortcuts.

- **Phone-to-PC Guide:** step-by-step setup for installing Pocket PC, landscape mode, pairing peripherals and optional external displays.
- **Desktop:** wallpaper, desktop shortcuts, app launcher, taskbar, quick settings, brightness control and movable, minimizable, maximizable and closable app windows.
- **File Explorer / Virtual Drive:** create folders and text files, import files from your device, search the current folder, rename, delete, open and download files. File contents and folders are stored in the browser using IndexedDB.
- **Backup and restore:** File Explorer can export the virtual drive as a JSON backup (up to 25 MB of original file data per export) and restore a backup, replacing the current virtual drive after confirmation.
- **Text Editor:** edit and save text files in the virtual drive.
- **Media Player:** open locally imported images, audio and video files.
- **Paint:** draw with touch or mouse and save PNG artwork into the Pictures folder.
- **Notes, Documents and To-do:** local notes, saved documents and a persistent task list.
- **Calculator, Calendar, Focus Timer and System Info.**
- **Terminal:** basic virtual-drive commands such as `ls`, `pwd`, `cd`, `mkdir`, `touch` and `cat`.
- **Code Studio:** saves JavaScript locally and runs it in a short-lived Web Worker. The worker has no DOM access; common network and persistent-storage APIs are disabled, and runs are stopped after three seconds.

## Storage and privacy

The virtual drive is stored in IndexedDB for the current browser and website origin. Notes, to-do items, wallpaper preference and code are stored locally in the browser as well. Clearing the browser's site data can remove these files, so export backups regularly. Imported files are not uploaded to a server by Pocket PC. A service worker caches the app shell on supported HTTPS hosts after the first successful load, allowing the interface to reopen offline. The first load and installation still require an internet connection.

## Important limitations

Pocket PC is a browser-based desktop simulation, not a replacement for Android, Windows or Linux. Browser security does not permit unrestricted access to the phone's storage, native desktop program execution, or direct hardware control. Importing and exporting files must happen through the browser's file picker and download system. Wi-Fi and Bluetooth quick-setting tiles are visual toggles, not controls for the phone radios. External websites open in a separate browser tab. Code Studio is a lightweight JavaScript sandbox, not a full operating-system shell or secure environment for untrusted code.

## Roadmap

- Native Android shell and hardware integrations remain separate future work; browser limits still apply.

- Sandboxed HTML/CSS/JS preview projects
- Window snapping and multi-window workspace improvements
- Optional Android packaging with Capacitor or a native Kotlin shell
