# Pocket PC 3.1

A mobile-first desktop environment simulation for Android phones and modern browsers. Pocket PC gives you a familiar desktop workspace, app launcher, taskbar, draggable windows and a set of built-in productivity and creative tools.

## Run

Open `index.html`, or serve this folder from a static HTTPS host. For an app-like experience, use your mobile browser's **Add to Home screen / Install app** option.

## Apps and features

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

- Sandboxed HTML/CSS/JS preview projects
- Window snapping and multi-window workspace improvements
- Optional Android packaging with Capacitor or a native Kotlin shell
