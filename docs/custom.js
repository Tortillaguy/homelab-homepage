// Copland OS look for Homepage: wallpaper logo, CRT static layer, and a short boot splash
// (at most once every 6 h per browser; click to skip).
(() => {
  if (window.__navi) return;
  window.__navi = true;

  // Vector redraw of the Copland OS Enterprise mark so it stays sharp at any size.
  const LOGO = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 380" role="img" aria-label="Copland OS Enterprise">
  <defs>
    <radialGradient id="cpHalo" cx="240" cy="150" r="185" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#2f6bff" stop-opacity=".85"/>
      <stop offset=".45" stop-color="#2050ee" stop-opacity=".55"/>
      <stop offset="1" stop-color="#2050ee" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="cpStem" x1="0" y1="232" x2="0" y2="290" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#58bef8"/><stop offset="1" stop-color="#58bef8" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="cpCore" cx="240" cy="150" r="34" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#7fd6ff"/><stop offset="1" stop-color="#3fa9f0"/>
    </radialGradient>
    <filter id="cpGlow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="7" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="cpSoft" x="-20%" y="-60%" width="140%" height="220%">
      <feGaussianBlur stdDeviation="3" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <circle cx="240" cy="150" r="185" fill="url(#cpHalo)"/>
  <g filter="url(#cpGlow)" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="240" cy="150" r="47" stroke="#2440c4" stroke-width="11" opacity=".9"/>
    <circle cx="240" cy="150" r="32" fill="url(#cpCore)"/>
    <path d="M160 284 Q224 284 224 250 L224 218 A70 70 0 1 1 256 218 L256 250 Q256 284 320 284" stroke="url(#cpStem)" stroke-width="20"/>
    <path d="M162 84 C130 100 100 128 100 148 C100 168 130 196 162 210" stroke="#4fb6f5" stroke-width="20"/>
    <path d="M318 84 C350 100 380 128 380 148 C380 168 350 196 318 210" stroke="#4fb6f5" stroke-width="20"/>
    <circle cx="242" cy="39" r="11" fill="#5cc4fb"/>
    <circle cx="106" cy="217" r="11" fill="#5cc4fb"/>
    <circle cx="375" cy="220" r="11" fill="#5cc4fb"/>
  </g>
  <g filter="url(#cpSoft)" text-anchor="middle" font-family="'Liberation Serif','Times New Roman','Nimbus Roman',Tinos,Times,serif" font-style="italic" font-weight="700">
    <text x="240" y="327" font-size="33" fill="#d3daf4">Copland OS Enterprise</text>
    <text x="240" y="353" font-size="15" fill="#aeb8e4" letter-spacing=".6">Produced By Tachibana Lab</text>
  </g>
</svg>`;

  const add = (id, html, first) => {
    const el = document.createElement("div");
    el.id = id;
    el.setAttribute("aria-hidden", "true");
    if (html) el.innerHTML = html;
    first ? document.body.prepend(el) : document.body.appendChild(el);
    return el;
  };

  const VIEWPORT = "width=device-width, initial-scale=1";
  const start = () => {
    // Homepage's viewport meta blocks pinch zoom; Next.js re-renders it, so keep putting zoom back
    const fixViewport = () => {
      const m = document.querySelector('meta[name="viewport"]');
      if (m && m.content !== VIEWPORT) m.content = VIEWPORT;
    };
    fixViewport();
    new MutationObserver(fixViewport).observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["content"] });
    add("navi-wall", LOGO, true);
    add("navi-noise");

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = 0;
    try { last = Number(localStorage.getItem("navi-boot") || 0); } catch (e) {}
    if (reduce || Date.now() - last < 6 * 3600 * 1000) return;
    try { localStorage.setItem("navi-boot", String(Date.now())); } catch (e) {}

    const boot = add("navi-boot", "<div>" + LOGO + "</div>");
    const done = () => { boot.classList.add("out"); setTimeout(() => boot.remove(), 700); };
    boot.addEventListener("click", done);
    setTimeout(done, 1900);
  };

  // ── In-app window for Open WebUI ───────────────────────────────────────────────────────────
  // Open WebUI lives on another port, so a plain link would leave the installed app (Chrome shows
  // a browser bar). Instead its tile opens it in a full-screen frame inside the app, with the mic
  // allowed. Back (button or Android gesture) returns to the desktop; the frame is kept alive so
  // the chat is still there next time. "/#talk" opens it directly (used by the app-icon shortcut).
  // Set url to your Open WebUI address (must be HTTPS, and the page itself must be HTTPS).
  const EMBED = { url: window.NAVI_EMBED_URL || "https://homelab.example.ts.net:8443/", title: "Open WebUI" };
  let win = null, baseKey = null, opener = null;
  const openWin = (push) => {
    if (location.protocol !== "https:") return false; // mic needs a secure top-level page
    if (!win) {
      win = document.createElement("div");
      win.id = "navi-app";
      win.innerHTML =
        '<div class="bar"><button type="button" class="back" aria-label="Back to the desktop">◂ ' + (document.title || "home") + '</button>' +
        "<span>" + EMBED.title + "</span>" +
        '<a class="pop" href="' + EMBED.url + '" target="_blank" rel="noreferrer" aria-label="Open in browser">↗</a></div>' +
        '<iframe title="' + EMBED.title + '" src="' + EMBED.url + '" ' +
        'allow="microphone; camera; autoplay; clipboard-read; clipboard-write; fullscreen; display-capture; screen-wake-lock"></iframe>';
      document.body.appendChild(win);
      // Pages visited inside the frame add their own history entries, so "back" alone would step
      // through the chat first. The button jumps straight to the desktop entry instead.
      win.querySelector(".back").addEventListener("click", () => {
        if (baseKey && window.navigation && navigation.entries().some((en) => en.key === baseKey)) {
          navigation.traverseTo(baseKey);
        } else {
          closeWin();
          history.replaceState(null, "", location.pathname);
        }
      });
    }
    if (!win.classList.contains("open")) opener = document.activeElement;
    win.classList.add("open");
    document.documentElement.classList.add("navi-app-open");
    document.getElementById("__next")?.setAttribute("inert", "");
    if (push) {
      baseKey = window.navigation ? navigation.currentEntry.key : null;
      history.pushState({ naviApp: true }, "", "#talk");
    }
    return true;
  };
  const closeWin = () => {
    if (!win?.classList.contains("open")) return;
    win.classList.remove("open");
    document.documentElement.classList.remove("navi-app-open");
    document.getElementById("__next")?.removeAttribute("inert");
    opener?.focus();
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href]");
    if (!a || a.classList.contains("pop") || !a.href.startsWith(EMBED.url.replace(/\/$/, ""))) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if (openWin(true)) e.preventDefault();
  }, true);
  addEventListener("popstate", () => (location.hash === "#talk" ? openWin(false) : closeWin()));
  const deepLink = () => {
    if (location.hash !== "#talk") return;
    // make Back land on the desktop rather than leaving the app
    history.replaceState(null, "", location.pathname);
    openWin(true);
  };

  // ── System tray ───────────────────────────────────────────────────────────────
  // Background services aren't launchers, so they live as small icons in the menu bar beside the
  // clock instead of a window. Homepage still renders the "Background" group from services.yaml
  // (hidden by custom.css) so its container status and widgets keep polling; this mirrors that
  // hidden group into tray icons, each with a flyout. Add a service to that group to add an icon.
  const TRAY_GROUP = "Background";
  const TRAY_LINKS = { Scale: "Weight chart" }; // flyout button text for items with an href
  const OK = ["running", "healthy"], WARN = ["starting", "unknown", "partial"];
  let tray = null, flyout = null, flyoutHtml = "", openName = null, queued = false;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const readTray = () => {
    const g = [...document.querySelectorAll(".services-group")]
      .find((x) => x.querySelector(".service-group-name")?.textContent.trim() === TRAY_GROUP);
    if (!g) return null;
    if (!g.classList.contains("navi-tray-src")) g.classList.add("navi-tray-src");
    return [...g.querySelectorAll("li.service")].map((li) => {
      const st = li.querySelector(".docker-status, .ping-status, .site-monitor-status");
      const label = st ? (st.getAttribute("title") || st.textContent).trim() : "";
      const key = label.toLowerCase();
      const blocks = [...li.querySelectorAll(".service-block")].map((b) => ({
        label: b.querySelector(".service-block-label")?.textContent.trim() || "",
        value: b.querySelector(".service-block-value")?.textContent.trim() || "",
      }));
      let level = !st || OK.includes(key) ? "ok" : WARN.includes(key) ? "warn" : "bad";
      // the VPN falls back to the home line when the tunnel is down: still up, but worth a glance
      const route = blocks.find((b) => b.label.toLowerCase() === "route");
      if (level === "ok" && route && !/vpn/i.test(route.value)) level = "warn";
      const name = li.dataset.name;
      const desc = li.querySelector(".service-description")?.textContent.trim() || "";
      const icon = li.querySelector(".service-icon > div, .service-icon img");
      return { name, desc, label, level, blocks, icon, href: li.querySelector("a[href]")?.href };
    });
  };
  const trayButton = (name) => tray?.querySelector('[data-name="' + CSS.escape(name) + '"]');
  const renderFlyout = (items) => {
    const it = items?.find((x) => x.name === openName);
    if (!it) { closeFlyout(); return; }
    if (!flyout) {
      flyout = document.createElement("div");
      flyout.id = "navi-flyout";
      flyout.tabIndex = -1;
      flyout.setAttribute("role", "dialog");
      flyout.addEventListener("keydown", (e) => {
        if (e.key !== "Tab") return;
        const btn = trayButton(openName), links = flyout.querySelectorAll("a");
        if (!e.shiftKey && document.activeElement !== links[links.length - 1] && links.length) return;
        if (e.shiftKey) e.preventDefault();
        closeFlyout();
        btn?.focus();
      });
      document.body.appendChild(flyout);
    }
    flyout.classList.remove("lvl-ok", "lvl-warn", "lvl-bad");
    flyout.classList.add("lvl-" + it.level);
    flyout.setAttribute("aria-label", it.name);
    const html =
      '<div class="hd"><span class="dot"></span><b>' + esc(it.name) + "</b>" +
      '<span class="st">' + esc(it.label || "—") + "</span></div>" +
      (it.desc ? '<p class="ds">' + esc(it.desc) + "</p>" : "") +
      (it.blocks.length ? '<dl>' + it.blocks.map((b) => "<dt>" + esc(b.label) + "</dt><dd>" + esc(b.value) + "</dd>").join("") + "</dl>" : "") +
      (it.href ? '<a class="go" href="' + esc(it.href) + '">' + esc(TRAY_LINKS[it.name] || "Open") + " ▸</a>" : "");
    if (flyoutHtml !== html) flyout.innerHTML = flyoutHtml = html;
    const btn = trayButton(it.name);
    if (btn) {
      const r = btn.getBoundingClientRect(), w = flyout.offsetWidth;
      flyout.style.top = Math.round(r.bottom + 10) + "px";
      flyout.style.left = Math.round(Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))) + "px";
      flyout.style.setProperty("--arrow", Math.round(r.left + r.width / 2 - parseFloat(flyout.style.left)) + "px");
    }
  };
  const closeFlyout = () => {
    openName = null;
    if (flyout) { flyout.remove(); flyout = null; flyoutHtml = ""; }
    tray?.querySelectorAll("button[aria-expanded=true]").forEach((b) => b.setAttribute("aria-expanded", "false"));
  };
  const renderTray = () => {
    queued = false;
    const items = readTray();
    const host = document.getElementById("information-widgets-right");
    if (!items || !host) return;
    if (!tray || !tray.isConnected) {
      tray = document.createElement("div");
      tray.id = "navi-tray";
      tray.setAttribute("role", "group");
      tray.setAttribute("aria-label", "Background services");
      tray.addEventListener("click", (e) => {
        const b = e.target.closest("button[data-name]");
        if (!b) return;
        e.stopPropagation();
        const same = openName === b.dataset.name;
        closeFlyout();
        if (same) return;
        openName = b.dataset.name;
        b.setAttribute("aria-expanded", "true");
        renderFlyout(readTray());
        if (e.detail === 0) { // opened from the keyboard
          flyout?.classList.add("kbd");
          (flyout?.querySelector("a") || flyout)?.focus();
        }
      });
      host.prepend(tray);
    }
    const sig = JSON.stringify(items.map((x) => [x.name, x.level, x.label, x.icon && (x.icon.getAttribute("src") || x.icon.getAttribute("style"))]));
    if (tray.dataset.sig !== sig) {
      tray.dataset.sig = sig;
      tray.innerHTML = "";
      for (const it of items) {
        const b = document.createElement("button");
        b.type = "button";
        b.dataset.name = it.name;
        b.className = "lvl-" + it.level;
        b.title = it.name + (it.label ? " · " + it.label : "");
        b.setAttribute("aria-label", b.title);
        b.setAttribute("aria-haspopup", "dialog");
        b.setAttribute("aria-expanded", String(openName === it.name));
        if (it.icon) {
          const ic = it.icon.cloneNode(true);
          ic.removeAttribute("style");
          ic.className = "ic";
          if (ic.tagName === "IMG") ic.src = it.icon.src;
          else ic.style.mask = ic.style.webkitMask = it.icon.style.mask || it.icon.style.webkitMask;
          b.appendChild(ic);
        }
        b.insertAdjacentHTML("beforeend", '<span class="dot"></span>');
        tray.appendChild(b);
      }
    }
    if (openName) renderFlyout(items);
  };
  const queueTray = () => { if (!queued) { queued = true; requestAnimationFrame(renderTray); } };
  const startTray = () => {
    new MutationObserver((muts) => {
      if (muts.every((m) => (flyout && flyout.contains(m.target)) || (tray && tray.contains(m.target)))) return;
      queueTray();
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["title", "class", "src"] });
    document.addEventListener("click", (e) => { if (flyout && !flyout.contains(e.target)) closeFlyout(); });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !openName) return;
      const btn = trayButton(openName);
      closeFlyout();
      btn?.focus();
    });
    addEventListener("resize", () => openName && renderFlyout(readTray()));
    queueTray();
  };

  const init = () => { start(); deepLink(); startTray(); };
  if (document.body) init();
  else document.addEventListener("DOMContentLoaded", init);
})();
