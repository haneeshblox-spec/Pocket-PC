# Pocket PC

A mobile-first desktop environment simulation designed for Android phones and modern browsers.

## Run
Open `index.html` or serve this folder from a static HTTPS host. For PWA installation, use your browser's **Add to Home screen / Install app** option.

## Included
- Desktop wallpaper, shortcuts, taskbar and app launcher
- Quick settings panel and brightness control
- Movable, minimizable, maximizable and closable app windows
- File Explorer demo with local import listing
- Browser launcher, Notes with localStorage persistence, Calculator and Terminal
- Calendar, Gallery starter, Settings and Code Studio with local save/run

## Limitations
Pocket PC is a browser-based desktop simulation, not a replacement for Android, Windows or Linux. Browser security prevents arbitrary access to phone storage, native desktop program execution and direct hardware control. Wi-Fi/Bluetooth tiles are visual toggles. External websites open in a separate browser tab. Code Studio executes JavaScript locally in the page context and should only run code you trust.

## Roadmap
- Persistent virtual filesystem with import/export
- IndexedDB-backed files and projects
- Sandboxed code preview and window snapping
- Optional Android packaging with Capacitor or a native Kotlin shell
