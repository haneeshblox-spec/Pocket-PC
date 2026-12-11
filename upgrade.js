/* Pocket PC 4.0 — desktop experience upgrade layer */
(function () {
  "use strict";
  const $ = (s, root) => (root || document).querySelector(s);
  const $$ = (s, root) => Array.from((root || document).querySelectorAll(s));
  const PREF_KEY = "pp40-preferences";
  const PROJECT_KEY = "pp40-webstudio";
  const defaults = { theme: "midnight", brightness: 100, showDesktopWidget: true, scale: 100 };
  function readJSON(key, fallback) {
    try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); }
    catch (_) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (_) { notify("Could not save settings. Device storage may be full."); return false; }
  }
  const prefs = Object.assign({}, defaults, readJSON(PREF_KEY, {}));
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c]);
  function notify(message) { if (typeof toast === "function") toast(message); }
  function savePrefs() { writeJSON(PREF_KEY, prefs); }
  function applyPrefs() {
    const desktop = $(".desktop");
    if (!desktop) return;
    desktop.dataset.pc40Theme = prefs.theme;
    desktop.style.setProperty("--pc40-brightness", String(Math.max(35, Math.min(100, Number(prefs.brightness) || 100)) / 100));
    desktop.style.setProperty("--pc40-scale", String(Math.max(85, Math.min(115, Number(prefs.scale) || 100)) / 100));
    const brightness = $("#brightness");
    if (brightness) brightness.value = String(prefs.brightness);
    const scale = $("#pc40Scale");
    if (scale) scale.value = String(prefs.scale);
    const themeButtons = $$("[data-pc40-theme]");
    themeButtons.forEach(button => button.classList.toggle("active", button.dataset.pc40Theme === prefs.theme));
  }
  function setTheme(theme) {
    prefs.theme = theme === "light" ? "light" : "midnight";
    savePrefs(); applyPrefs(); notify(prefs.theme === "light" ? "Light workspace enabled" : "Midnight workspace enabled");
  }

  function addLauncherButton(host, id, icon, name) {
    if (!host || host.querySelector('[data-app="' + id + '"]')) return;
    const button = document.createElement("button");
    button.type = "button"; button.dataset.app = id; button.textContent = icon;
    const small = document.createElement("small"); small.textContent = name;
    button.appendChild(small); host.appendChild(button);
  }
  function addLaunchers() {
    const desktop = $(".desktop-icons"), grid = $(".app-grid");
    addLauncherButton(desktop, "home", "🏠", "Desktop Hub");
    addLauncherButton(desktop, "webstudio", "🧑‍💻", "Web Studio");
    addLauncherButton(desktop, "clock", "🕒", "Clock");
    addLauncherButton(grid, "home", "🏠", "Desktop Hub");
    addLauncherButton(grid, "webstudio", "🧑‍💻", "Web Studio");
    addLauncherButton(grid, "clock", "🕒", "Clock");
  }

  function dashboardUI() {
    const date = new Date();
    const greeting = date.getHours() < 12 ? "Good morning" : (date.getHours() < 18 ? "Good afternoon" : "Good evening");
    return '<div class="pc40-home">' +
      '<section class="pc40-home-hero"><div><span class="pc40-eyebrow">YOUR MOBILE WORKSPACE</span><h2>' + greeting + '</h2><p>Everything you need, gathered in one place.</p></div><div class="pc40-home-clock" id="pc40HomeClock">--:--</div><small id="pc40HomeDate">' + esc(date.toLocaleDateString([], { weekday:"long", month:"long", day:"numeric" })) + '</small></section>' +
      '<h3>Quick launch</h3><div class="pc40-home-grid">' +
      '<button data-app="files"><span>📁</span><b>File Explorer</b><small>Files and backups</small></button>' +
      '<button data-app="notes"><span>📝</span><b>Notes</b><small>Write something down</small></button>' +
      '<button data-app="webstudio"><span>🧑‍💻</span><b>Web Studio</b><small>Build a web page</small></button>' +
      '<button data-app="code"><span>💻</span><b>Code Studio</b><small>Run JavaScript</small></button>' +
      '<button data-app="paint"><span>🎨</span><b>Paint</b><small>Draw with touch</small></button>' +
      '<button data-app="tutorial"><span>🖥️</span><b>Phone-to-PC Guide</b><small>Setup instructions</small></button>' +
      '</div><section class="pc40-home-bottom"><div><b>Make it yours</b><p>Use a keyboard and mouse, choose a wallpaper, and switch to full-screen mode for more room.</p><button class="ui-btn primary" data-pc40-action="fullscreen">Enter full screen</button></div><div><b>Good to know</b><p>Pocket PC runs inside your browser. It does not replace Android or run Windows desktop software.</p><button class="ui-btn" data-pc40-action="open-guide">Read the setup guide</button></div></section>' +
      '<p class="pc40-shortcuts">Keyboard: <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>S</kbd> Start menu · <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>F</kbd> Full screen · <kbd>Esc</kbd> Close panels</p></div>';
  }

  function clockUI() {
    return '<div class="pc40-clock-app"><div class="pc40-clock-face"><span id="pc40ClockTime">--:--:--</span><small id="pc40ClockDate">Loading date…</small></div><h3>World clocks</h3><div class="pc40-world-clocks">' +
      '<div><b>Local time</b><span id="pc40LocalTime">--:--</span><small id="pc40LocalZone">Your device timezone</small></div>' +
      '<div><b>UTC</b><span id="pc40UtcTime">--:--</span><small>Coordinated Universal Time</small></div>' +
      '<div><b>New York</b><span id="pc40NewYorkTime">--:--</span><small>America/New_York</small></div>' +
      '<div><b>London</b><span id="pc40LondonTime">--:--</span><small>Europe/London</small></div>' +
      '</div><p class="muted">Times use your device clock and timezone database.</p></div>';
  }

  const starterHTML = '<main class="welcome"><h1>Hello, Pocket PC!</h1><p>Your first web page is running on your phone.</p><button id="demoButton">Click me</button><p id="message"></p></main>';
  const starterCSS = 'body{font-family:system-ui,sans-serif;margin:0;padding:32px;background:linear-gradient(135deg,#dce8ff,#f5e9ff);color:#17233d}.welcome{max-width:560px;margin:10vh auto;padding:28px;border-radius:24px;background:white;box-shadow:0 18px 55px #26385d22}h1{margin-top:0}button{border:0;border-radius:12px;padding:12px 18px;background:#536fe0;color:white;font-weight:700}';
  const starterJS = 'document.querySelector("#demoButton").addEventListener("click",()=>{document.querySelector("#message").textContent="It works! You built this in Pocket PC.";});';
  function webStudioUI() {
    const saved = readJSON(PROJECT_KEY, { html: starterHTML, css: starterCSS, js: starterJS });
    return '<div class="pc40-webstudio"><div class="pc40-studio-toolbar"><div><b>Web Studio</b><small>HTML · CSS · JavaScript</small></div><div><button class="ui-btn" data-pc40-action="starter">Starter</button><button class="ui-btn" data-pc40-action="save-project">Save</button><button class="ui-btn primary" data-pc40-action="preview">▶ Preview</button></div></div>' +
      '<div class="pc40-code-fields"><label>HTML<textarea id="pc40Html" spellcheck="false">' + esc(saved.html || "") + '</textarea></label><label>CSS<textarea id="pc40Css" spellcheck="false">' + esc(saved.css || "") + '</textarea></label><label>JavaScript<textarea id="pc40Js" spellcheck="false">' + esc(saved.js || "") + '</textarea></label></div>' +
      '<div class="pc40-preview-head"><b>Live preview</b><span>Sandboxed preview · no network access</span></div><iframe id="pc40Preview" title="Web Studio preview" sandbox="allow-scripts"></iframe><p class="muted">Save stores one project on this browser. The preview is isolated from the Pocket PC interface.</p></div>';
  }
  function currentProject() {
    return { html: $("#pc40Html") ? $("#pc40Html").value : starterHTML, css: $("#pc40Css") ? $("#pc40Css").value : starterCSS, js: $("#pc40Js") ? $("#pc40Js").value : starterJS };
  }
  function saveProject() {
    if (writeJSON(PROJECT_KEY, currentProject())) notify("Web Studio project saved on this device");
  }
  function runPreview() {
    const frame = $("#pc40Preview");
    if (!frame) return;
    const project = currentProject();
    const safeJS = project.js.replace(/<\/script/gi, "<\\/script");
    const policy = "default-src 'none'; img-src data: blob:; media-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; font-src data:; form-action 'none'; base-uri 'none'";
    frame.srcdoc = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="' + policy + '"><style>' + project.css + '</style></head><body>' + project.html + '<script>' + safeJS + '<\/script></body></html>';
    notify("Preview refreshed");
  }
  function resetProject() {
    if (!confirm("Replace the current editor contents with the starter project?")) return;
    const h = $("#pc40Html"), c = $("#pc40Css"), j = $("#pc40Js");
    if (h) h.value = starterHTML; if (c) c.value = starterCSS; if (j) j.value = starterJS;
    runPreview();
  }

  function addTopControls() {
    const topbar = $(".topbar");
    if (!topbar || $("#pc40Fullscreen")) return;
    const status = document.createElement("span");
    status.id = "pc40Status"; status.className = "pc40-status"; status.textContent = navigator.onLine ? "Online" : "Offline";
    const lock = document.createElement("button");
    lock.id = "pc40LockButton"; lock.type = "button"; lock.title = "Lock Pocket PC"; lock.setAttribute("aria-label", "Lock Pocket PC"); lock.textContent = "⌑";
    const full = document.createElement("button");
    full.id = "pc40Fullscreen"; full.type = "button"; full.title = "Toggle full screen"; full.setAttribute("aria-label", "Toggle full screen"); full.textContent = "⛶";
    topbar.insertBefore(status, $("#quickBtn"));
    topbar.insertBefore(lock, $("#quickBtn"));
    topbar.insertBefore(full, $("#quickBtn"));
    lock.addEventListener("click", lockScreen);
    full.addEventListener("click", toggleFullscreen);
    const showDesktop = document.createElement("button");
    showDesktop.id = "pc40ShowDesktop"; showDesktop.type = "button"; showDesktop.title = "Show desktop"; showDesktop.setAttribute("aria-label", "Show desktop"); showDesktop.textContent = "▱";
    const tray = $(".tray");
    if (tray) tray.insertBefore(showDesktop, tray.firstChild);
    showDesktop.addEventListener("click", () => {
      state.windows.forEach(item => { item.min = true; });
      renderWindows();
      $("#startPanel").classList.add("hidden");
      $("#quickPanel").classList.add("hidden");
    });
    const note = document.createElement("p");
    note.className = "pc40-demo-note";
    note.textContent = "Wi-Fi, Bluetooth and sound tiles are interface demos; manage real device settings in Android.";
    const quick = $("#quickPanel");
    if (quick && !$(".pc40-demo-note", quick)) quick.appendChild(note);
  }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
        try { if (screen.orientation && screen.orientation.lock) await screen.orientation.lock("landscape"); } catch (_) {}
      } else {
        notify("Full screen is not supported by this browser. Try Chrome's Install app option.");
        return;
      }
      notify(document.fullscreenElement ? "Full screen enabled" : "Full screen closed");
    } catch (_) { notify("Your browser did not allow full screen. Try launching the installed app."); }
  }
  function lockScreen() {
    let overlay = $("#pc40LockScreen");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "pc40LockScreen"; overlay.className = "pc40-lock-screen";
      overlay.innerHTML = '<div class="pc40-lock-card"><div class="pc40-lock-mark">P</div><span>POCKET PC</span><strong id="pc40LockTime">--:--</strong><small id="pc40LockDate"> </small><p>Your workspace is paused.</p><button class="ui-btn primary" id="pc40Unlock">Unlock workspace</button></div>';
      $(".desktop").appendChild(overlay);
      $("#pc40Unlock", overlay).addEventListener("click", () => { overlay.classList.add("hidden"); });
    }
    overlay.classList.remove("hidden");
    updateLiveClocks();
  }
  function updateStatus() {
    const status = $("#pc40Status");
    if (status) status.textContent = navigator.onLine ? "● Online" : "○ Offline";
    const b = $("#pc40Battery");
    if (b && navigator.getBattery) navigator.getBattery().then(battery => { b.textContent = Math.round(battery.level * 100) + "%"; }).catch(() => {});
  }
  function updateLiveClocks() {
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour:"2-digit", minute:"2-digit", second:"2-digit" });
    const shortTime = now.toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" });
    const date = now.toLocaleDateString([], { weekday:"long", year:"numeric", month:"long", day:"numeric" });
    const setText = (id, value) => { const node = $("#" + id); if (node) node.textContent = value; };
    setText("pc40HomeClock", shortTime); setText("pc40HomeDate", date);
    setText("pc40ClockTime", time); setText("pc40ClockDate", date);
    setText("pc40LocalTime", shortTime); setText("pc40LocalZone", Intl.DateTimeFormat().resolvedOptions().timeZone || "Device timezone");
    setText("pc40UtcTime", now.toLocaleTimeString("en-GB", { timeZone:"UTC", hour:"2-digit", minute:"2-digit" }));
    setText("pc40NewYorkTime", now.toLocaleTimeString("en-US", { timeZone:"America/New_York", hour:"2-digit", minute:"2-digit" }));
    setText("pc40LondonTime", now.toLocaleTimeString("en-GB", { timeZone:"Europe/London", hour:"2-digit", minute:"2-digit" }));
    setText("pc40LockTime", shortTime); setText("pc40LockDate", date);
    const widgetTime = $("#pc40WidgetTime"); if (widgetTime) widgetTime.textContent = shortTime;
    const widgetDate = $("#pc40WidgetDate"); if (widgetDate) widgetDate.textContent = now.toLocaleDateString([], { weekday:"short", month:"short", day:"numeric" });
  }
  function addDesktopWidget() {
    const workspace = $(".workspace");
    if (!workspace || !prefs.showDesktopWidget || $("#pc40DesktopWidget")) return;
    const widget = document.createElement("section");
    widget.id = "pc40DesktopWidget"; widget.className = "pc40-desktop-widget";
    widget.innerHTML = '<span class="pc40-eyebrow">POCKET PC</span><b id="pc40WidgetTime">--:--</b><small id="pc40WidgetDate"> </small><button data-app="home">Open Desktop Hub ↗</button>';
    workspace.appendChild(widget);
  }
  function setupSearch() {
    const input = $("#appSearch");
    if (!input || input.dataset.pc40Bound) return;
    input.dataset.pc40Bound = "1";
    input.addEventListener("keydown", event => {
      if (event.key !== "Enter") return;
      const first = $$(".app-grid button").find(button => button.style.display !== "none" && button.dataset.app);
      if (first) { openApp(first.dataset.app); input.value = ""; $$(".app-grid button").forEach(button => button.style.display = "flex"); }
    });
  }
  function addWindowControls() {
    const previousRender = renderWindows;
    if (previousRender.__pc40Wrapped) return;
    function enhancedRenderWindows() {
      previousRender();
      bindSettingsInputs();
      const workspace = $(".workspace");
      $$(".window", workspace).forEach((element, index) => {
        const item = state.windows.find(win => win.id === element.dataset.id);
        if (!item) return;
        element.classList.toggle("pc40-snap-left", item.snap === "left");
        element.classList.toggle("pc40-snap-right", item.snap === "right");
        const controls = $(".window-controls", element);
        if (!controls || controls.dataset.pc40Bound) return;
        controls.dataset.pc40Bound = "1";
        const left = document.createElement("button");
        left.type = "button"; left.className = "pc40-snap-control"; left.title = "Snap left"; left.textContent = "◧";
        left.addEventListener("click", event => { event.stopPropagation(); item.snap = item.snap === "left" ? null : "left"; item.max = false; renderWindows(); });
        const right = document.createElement("button");
        right.type = "button"; right.className = "pc40-snap-control"; right.title = "Snap right"; right.textContent = "◨";
        right.addEventListener("click", event => { event.stopPropagation(); item.snap = item.snap === "right" ? null : "right"; item.max = false; renderWindows(); });
        controls.insertBefore(right, controls.lastElementChild);
        controls.insertBefore(left, controls.lastElementChild);
        element.addEventListener("pointerdown", () => {
          window.pc40Z = Math.max(Number(window.pc40Z) || 110, ...$$(".window", workspace).map(node => Number(node.style.zIndex) || 0)) + 1;
          element.style.zIndex = String(window.pc40Z);
        }, { passive: true });
      });
    }
    enhancedRenderWindows.__pc40Wrapped = true;
    renderWindows = enhancedRenderWindows;
  }
  function addWindowLifecycle() {
    const previousOpen = openApp;
    if (previousOpen.__pc40Wrapped) return;
    function enhancedOpen(id) {
      previousOpen(id);
      if (id === "webstudio") setTimeout(runPreview, 80);
    }
    enhancedOpen.__pc40Wrapped = true;
    openApp = enhancedOpen;
  }
  function applyQuickSettings() {
    const desktop = $(".desktop");
    const brightness = $("#brightness");
    if (brightness) {
      brightness.value = String(prefs.brightness);
      brightness.oninput = event => { prefs.brightness = Number(event.target.value) || 100; desktop.style.setProperty("--pc40-brightness", String(prefs.brightness / 100)); savePrefs(); };
    }
    $$("[data-toggle]").forEach(button => {
      const key = button.dataset.toggle;
      if (!(key in state.toggles)) return;
      button.classList.toggle("active", !!state.toggles[key]);
      button.onclick = () => {
        state.toggles[key] = !state.toggles[key];
        button.classList.toggle("active", state.toggles[key]);
        if (key === "dark") {
          desktop.dataset.pc40Dim = state.toggles.dark ? "true" : "false";
          notify("Dim display " + (state.toggles.dark ? "enabled" : "disabled"));
        } else {
          notify(key + " tile " + (state.toggles[key] ? "enabled" : "disabled") + " (visual demo)");
        }
      };
    });
  }
  function appendSettings() {
    if (!apps.settings) return;
    const base = apps.settings.render;
    if (base.__pc40Wrapped) return;
    const enhanced = function () {
      return base() + '<hr><section class="pc40-settings"><h3>Workspace controls</h3><div class="pc40-setting-row"><div><b>Appearance</b><small>Choose the desktop colour mode.</small></div><div class="pc40-theme-buttons"><button class="ui-btn" data-pc40-theme="midnight">Midnight</button><button class="ui-btn" data-pc40-theme="light">Light</button></div></div>' +
        '<div class="pc40-setting-row"><div><b>Display scale</b><small>Adjust interface size.</small></div><select id="pc40Scale"><option value="85">85%</option><option value="90">90%</option><option value="95">95%</option><option value="100">100%</option><option value="105">105%</option><option value="110">110%</option><option value="115">115%</option></select></div>' +
        '<div class="pc40-setting-row"><div><b>Full screen</b><small>Use more of your phone display.</small></div><button class="ui-btn primary" data-pc40-action="fullscreen">Toggle</button></div>' +
        '<div class="pc40-setting-row"><div><b>Lock workspace</b><small>Show a simple privacy screen.</small></div><button class="ui-btn" data-pc40-action="lock">Lock</button></div>' +
        '<p class="muted">These controls change Pocket PC only. Android radios, system permissions and native hardware remain managed by Android.</p></section>';
    };
    enhanced.__pc40Wrapped = true;
    apps.settings.render = enhanced;
  }

  function handleActions(event) {
    const actionButton = event.target.closest("[data-pc40-action]");
    if (actionButton) {
      const action = actionButton.dataset.pc40Action;
      if (action === "preview") runPreview();
      else if (action === "save-project") saveProject();
      else if (action === "starter") resetProject();
      else if (action === "fullscreen") toggleFullscreen();
      else if (action === "lock") lockScreen();
      else if (action === "open-guide") openApp("tutorial");
      event.preventDefault();
      return;
    }
    const themeButton = event.target.closest("[data-pc40-theme]");
    if (themeButton) setTheme(themeButton.dataset.pc40Theme);
  }
  function bindSettingsInputs() {
    const scale = $("#pc40Scale");
    if (scale && !scale.dataset.pc40Bound) {
      scale.dataset.pc40Bound = "1";
      scale.value = String(prefs.scale);
      scale.addEventListener("change", event => { prefs.scale = Number(event.target.value) || 100; savePrefs(); applyPrefs(); });
    }
  }
  function addAppDefinitions() {
    const terminalRender = apps.terminal.render;
    apps.terminal.render = () => terminalRender().replace("v3.1", "v4.0");
    const settingsRender = apps.settings.render;
    apps.settings.render = () => settingsRender().replace("Version 3.1", "Version 4.0");
    if (apps.system) { const systemRender = apps.system.render; apps.system.render = () => systemRender().replace("Version 3.1", "Version 4.0"); }
    apps.home = { name:"Desktop Hub", icon:"🏠", render:dashboardUI };
    apps.webstudio = { name:"Web Studio", icon:"🧑‍💻", render:webStudioUI };
    apps.clock = { name:"Clock", icon:"🕒", render:clockUI };
  }

  addAppDefinitions();
  appendSettings();
  addLaunchers();
  addTopControls();
  addDesktopWidget();
  addWindowControls();
  addWindowLifecycle();
  setupSearch();
  applyPrefs();
  applyQuickSettings();
  updateStatus();
  updateLiveClocks();
  document.addEventListener("click", handleActions);
  document.addEventListener("change", bindSettingsInputs);
  window.addEventListener("online", updateStatus);
  window.addEventListener("offline", updateStatus);
  window.addEventListener("resize", () => { updateLiveClocks(); });
  window.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      const lock = $("#pc40LockScreen");
      if (lock && !lock.classList.contains("hidden")) return;
      $("#startPanel").classList.add("hidden"); $("#quickPanel").classList.add("hidden");
    }
    if (!(event.ctrlKey && event.altKey)) return;
    const key = event.key.toLowerCase();
    if (key === "s") { event.preventDefault(); $("#startPanel").classList.toggle("hidden"); $("#quickPanel").classList.add("hidden"); }
    if (key === "f") { event.preventDefault(); toggleFullscreen(); }
    if (key === "n") { event.preventDefault(); openApp("notes"); }
    if (key === "h") { event.preventDefault(); openApp("home"); }
  });
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault(); window.pc40InstallPrompt = event;
    const status = $("#pc40Status"); if (status) status.textContent = "Install available";
  });
  document.addEventListener("click", async event => {
    const install = event.target.closest("[data-pc40-install]");
    if (!install) return;
    if (!window.pc40InstallPrompt) { openApp("tutorial"); notify("In Chrome, use ⋮ → Install app or Add to Home screen."); return; }
    window.pc40InstallPrompt.prompt();
    try { await window.pc40InstallPrompt.userChoice; } catch (_) {}
    window.pc40InstallPrompt = null;
  });
  window.setInterval(updateLiveClocks, 1000);
  window.setInterval(updateStatus, 30000);
  window.setTimeout(() => { applyPrefs(); addDesktopWidget(); }, 300);
  window.PocketPC = {
    version: "4.0",
    openApp: id => openApp(id),
    showDesktop: () => { state.windows.forEach(item => { item.min = true; }); renderWindows(); },
    setTheme: setTheme,
    fullscreen: toggleFullscreen,
    lock: lockScreen
  };
})();