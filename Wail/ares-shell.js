/* ==========================================================================
   ares-shell.js — Shell unifié ARES (Sidebar compacte courbée + Floating Pill Navbar)
   ========================================================================== */
(function (global) {
  const NAV_ITEMS = [
    {
      id: "dashboard",
      label: "Dashboard",
      path: "Wail/dashboard.html",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>'
    },
    {
      id: "locations",
      label: "Locations",
      path: "Wail/locations.html",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>'
    },
    {
      id: "factures",
      label: "Factures",
      path: "Wail/factures.html",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>'
    },
    {
      id: "voitures",
      label: "Véhicules",
      path: "Marwan/voitures.html",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>'
    },
    {
      id: "maintenances",
      label: "Maintenance",
      path: "Marwan/maintenances.html",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>'
    },
    {
      id: "clients",
      label: "Clients",
      path: "Saad/clients.html",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>'
    },
    {
      id: "chauffeurs",
      label: "Chauffeurs",
      path: "Saad/chauffeurs.html",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="14" x="3" y="5" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M14 10h4M14 14h4"/></svg>'
    }
  ];

  const SIDEBAR_ORDER = ["dashboard", "locations", "voitures", "factures", "clients", "maintenances", "chauffeurs"];

  function getBasePrefix() {
    const p = window.location.pathname.replace(/\\/g, "/");
    if (p.includes("/Wail/") || p.includes("/Marwan/") || p.includes("/Saad/")) {
      return "../";
    }
    return "./";
  }

  function detectCurrentPageId() {
    const p = window.location.pathname.replace(/\\/g, "/").toLowerCase();
    for (let i = 0; i < NAV_ITEMS.length; i++) {
      const file = NAV_ITEMS[i].path.split("/")[1].toLowerCase();
      if (p.endsWith("/" + file)) return NAV_ITEMS[i].id;
    }
    return "dashboard";
  }

  function resolvePageIdFromHref(href) {
    if (!href) return null;
    const clean = href.split("?")[0].split("#")[0].toLowerCase();
    for (let i = 0; i < NAV_ITEMS.length; i++) {
      const file = NAV_ITEMS[i].path.split("/")[1].toLowerCase();
      if (clean.endsWith(file)) return NAV_ITEMS[i].id;
    }
    return null;
  }

  function getSessionUser() {
    if (global.AutoFleetAuth && typeof global.AutoFleetAuth.getSession === "function") {
      const s = global.AutoFleetAuth.getSession();
      if (s) return s;
    }
    for (const k of ["autofleet_session", "autofleet_temp_session", "currentUser"]) {
      try {
        const raw = localStorage.getItem(k) || sessionStorage.getItem(k);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && (parsed.name || parsed.nom || parsed.username || parsed.email)) {
            return parsed;
          }
        }
      } catch (_) {}
    }
    return { name: "Wail Rayadi", username: "wail", role: "Administrateur" };
  }

  function getInitials(name) {
    return String(name || "WR")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(function (p) { return p[0].toUpperCase(); })
      .join("") || "WR";
  }

  function applyTheme(theme) {
    const isDark = theme !== "light";
    document.body.classList.toggle("ares-dark-canvas", isDark);
    document.body.classList.toggle("ares-light-canvas", !isDark);
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    localStorage.setItem("ares_theme", isDark ? "dark" : "light");

    const sunEl = document.getElementById("aresSunGlyph");
    const moonEl = document.getElementById("aresMoonGlyph");
    const switchBtn = document.getElementById("aresThemeSwitchBtn");
    if (sunEl) sunEl.classList.toggle("active", !isDark);
    if (moonEl) moonEl.classList.toggle("active", isDark);
    if (switchBtn) {
      switchBtn.classList.toggle("is-dark", isDark);
      switchBtn.setAttribute("aria-checked", isDark ? "true" : "false");
    }

    const frame = document.getElementById("aresSpaFrame");
    if (frame && frame.contentWindow) {
      frame.contentWindow.postMessage({ type: "ares:theme", theme: isDark ? "dark" : "light" }, "*");
    }
  }

  // --- TRANSITION NIGHT MODE EFFET DISPERSION "VENOM" (Canvas 2D ~780ms, pointer-events: none) ---
  let venomAnimActive = false;
  function triggerVenomThemeTransition(originX, originY, nextTheme) {
    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || venomAnimActive) {
      applyTheme(nextTheme);
      return;
    }

    const currentTheme = localStorage.getItem("ares_theme") || "dark";
    if (currentTheme === nextTheme) return;

    venomAnimActive = true;
    const canvas = document.createElement("canvas");
    canvas.className = "ares-venom-overlay";
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const ox = typeof originX === "number" && originX > 0 ? originX : 70;
    const oy = typeof originY === "number" && originY > 0 ? originY : h - 80;
    const maxDist = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) * 1.15;

    const toDark = nextTheme !== "light";
    const coreColor = toDark ? "#080D18" : "#eaf0f8";
    const veinColor = toDark ? "rgba(22, 139, 255, 0.45)" : "rgba(255, 32, 40, 0.28)";

    // Génération de 26 tentacules symbiotiques + particules d'encre organique
    const tendrils = [];
    const tendrilCount = 26;
    for (let i = 0; i < tendrilCount; i++) {
      const baseAngle = (i / tendrilCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
      tendrils.push({
        angle: baseAngle,
        wobbleFreq: 2.2 + Math.random() * 2.5,
        wobbleAmp: 0.14 + Math.random() * 0.22,
        thickness: 14 + Math.random() * 26,
        speedMul: 0.88 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2
      });
    }

    const droplets = [];
    for (let i = 0; i < 48; i++) {
      droplets.push({
        angle: Math.random() * Math.PI * 2,
        distRatio: 0.25 + Math.random() * 0.85,
        radius: 3 + Math.random() * 9,
        drift: (Math.random() - 0.5) * 0.15
      });
    }

    const totalMs = 780;
    const switchAtMs = 360;
    let themeSwitched = false;
    const startTime = performance.now();

    function frame(now) {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / totalMs, 1);
      ctx.clearRect(0, 0, w, h);

      if (elapsed >= switchAtMs && !themeSwitched) {
        themeSwitched = true;
        applyTheme(nextTheme);
      }

      if (elapsed < switchAtMs) {
        // Phase 1 : Propagation symbiotique & filaments depuis le point de clic
        const p = Math.min(elapsed / switchAtMs, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const waveR = eased * maxDist;

        ctx.save();
        ctx.fillStyle = coreColor;
        ctx.beginPath();
        ctx.arc(ox, oy, waveR * 0.82, 0, Math.PI * 2);
        ctx.fill();

        tendrils.forEach(function (tr) {
          const reach = waveR * tr.speedMul * 1.15;
          const midR = reach * 0.52;
          const a1 = tr.angle + Math.sin(p * tr.wobbleFreq + tr.phase) * tr.wobbleAmp;
          const a2 = tr.angle - Math.cos(p * tr.wobbleFreq + tr.phase) * tr.wobbleAmp * 0.8;

          const mx = ox + Math.cos(a1) * midR;
          const my = oy + Math.sin(a1) * midR;
          const tx = ox + Math.cos(a2) * reach;
          const ty = oy + Math.sin(a2) * reach;

          ctx.strokeStyle = coreColor;
          ctx.lineCap = "round";
          ctx.lineWidth = tr.thickness * (1 - p * 0.25);
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.quadraticCurveTo(mx, my, tx, ty);
          ctx.stroke();

          ctx.strokeStyle = veinColor;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.quadraticCurveTo(mx, my, tx, ty);
          ctx.stroke();
        });
        ctx.restore();
      } else {
        // Phase 2 : Dispersion & dissolution organique révélant le nouveau thème
        const p2 = Math.min((elapsed - switchAtMs) / (totalMs - switchAtMs), 1);
        const fade = 1 - Math.pow(p2, 1.8);

        ctx.save();
        ctx.globalAlpha = fade;
        ctx.fillStyle = coreColor;
        const innerHole = Math.pow(p2, 1.35) * maxDist * 1.08;

        ctx.beginPath();
        ctx.rect(0, 0, w, h);
        ctx.arc(ox, oy, innerHole, 0, Math.PI * 2, true);
        ctx.fill("evenodd");

        // Gouttelettes & filaments qui s'éparpillent
        droplets.forEach(function (d) {
          const r = innerHole * (0.9 + d.distRatio * 0.28) + p2 * 45;
          const ang = d.angle + d.drift * p2;
          const dx = ox + Math.cos(ang) * r;
          const dy = oy + Math.sin(ang) * r;
          ctx.fillStyle = coreColor;
          ctx.beginPath();
          ctx.arc(dx, dy, d.radius * (1 - p2 * 0.7), 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = veinColor;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(dx, dy);
          ctx.lineTo(dx - Math.cos(ang) * 18 * (1 - p2), dy - Math.sin(ang) * 18 * (1 - p2));
          ctx.stroke();
        });
        ctx.restore();
      }

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        canvas.remove();
        venomAnimActive = false;
      }
    }

    requestAnimationFrame(frame);
  }

  function updateTopPillIndicator(animate) {
    const nav = document.getElementById("aresTopNav");
    const pill = document.getElementById("aresTopPillBg");
    if (!nav || !pill) return;
    const active = nav.querySelector(".ares-top-link.active");
    if (!active) return;
    if (!animate) pill.style.transition = "none";
    pill.style.width = active.offsetWidth + "px";
    pill.style.transform = "translateX(" + active.offsetLeft + "px)";
    if (!animate) {
      void pill.offsetWidth;
      pill.style.transition = "";
    }
  }

  function buildSearchIndex() {
    const results = [];
    try {
      const cars = JSON.parse(localStorage.getItem("autofleet_voitures") || "[]");
      cars.forEach(function (v) {
        const label = ((v.marque || "") + " " + (v.modele || "") + " • " + (v.immatriculation || "")).trim();
        if (label) results.push({ label: label, tag: "Véhicule", pageId: "voitures" });
      });
    } catch (_) {}
    try {
      const clients = JSON.parse(localStorage.getItem("autofleet_clients") || "[]");
      clients.forEach(function (c) {
        const label = ((c.prenom || "") + " " + (c.nom || "") + (c.ville ? " • " + c.ville : "")).trim();
        if (label) results.push({ label: label, tag: "Client", pageId: "clients" });
      });
    } catch (_) {}
    try {
      const locs = JSON.parse(localStorage.getItem("autofleet_locations") || "[]");
      locs.forEach(function (l) {
        const label = ((l.id || "") + " • " + (l.statut || "") + " (" + (l.dateDebut || "") + ")").trim();
        if (label) results.push({ label: label, tag: "Location", pageId: "locations" });
      });
    } catch (_) {}
    if (!results.length) {
      results.push(
        { label: "Porsche Cayenne • Luxe", tag: "Véhicule", pageId: "voitures" },
        { label: "Volkswagen Touareg R-Line • SUV", tag: "Véhicule", pageId: "voitures" },
        { label: "BYD Seal U PHEV • Hybride", tag: "Véhicule", pageId: "voitures" },
        { label: "Range Rover Sport • Prestige", tag: "Véhicule", pageId: "voitures" }
      );
    }
    return results;
  }

  function initEmbeddedMode(basePrefix) {
    document.body.classList.add("ares-embedded");
    const savedTheme = localStorage.getItem("ares_theme") || "dark";
    if (savedTheme === "dark") {
      document.body.classList.add("ares-dark-canvas");
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.body.classList.add("ares-light-canvas");
      document.documentElement.setAttribute("data-theme", "light");
    }

    document.addEventListener("click", function (e) {
      const link = e.target.closest("a[href]");
      if (!link) return;
      const pageId = resolvePageIdFromHref(link.getAttribute("href"));
      if (pageId) {
        e.preventDefault();
        window.parent.postMessage({ type: "ares:navigate", pageId: pageId }, "*");
      }
    }, true);

    document.addEventListener("click", function (e) {
      const btn = e.target.closest("#logoutBtn, #logoutRailBtn, #locLogoutBtn, #locLogoutRailBtn, #facLogoutBtn, #facLogoutRailBtn, [data-logout]");
      if (btn) {
        e.preventDefault();
        e.stopImmediatePropagation();
        window.parent.postMessage({ type: "ares:logout", redirect: basePrefix + "index.html" }, "*");
      }
    }, true);

    function reportHeight() {
      const h = Math.max(
        document.documentElement.scrollHeight || 0,
        document.body.scrollHeight || 0
      );
      if (h > 0) {
        window.parent.postMessage({ type: "ares:height", height: h }, "*");
      }
    }

    window.addEventListener("message", function (ev) {
      if (!ev.data) return;
      if (ev.data.type === "ares:theme") {
        const isDark = ev.data.theme === "dark";
        document.body.classList.toggle("ares-dark-canvas", isDark);
        document.body.classList.toggle("ares-light-canvas", !isDark);
        document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
      } else if (ev.data.type === "ares:pingResize") {
        window.dispatchEvent(new Event("resize"));
        reportHeight();
      }
    });

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(reportHeight);
      ro.observe(document.body);
    }
    window.addEventListener("load", reportHeight);
    setTimeout(reportHeight, 120);
    setTimeout(reportHeight, 450);
  }

  const ARES_FAVICON_URI =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='bg' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230F294E'/%3E%3Cstop offset='55%25' stop-color='%230B1830'/%3E%3Cstop offset='100%25' stop-color='%23251526'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect x='2' y='2' width='60' height='60' rx='18' fill='url(%23bg)' stroke='%231E5EA8' stroke-width='2'/%3E%3Cpath d='M32 16L14 48h8.8L32 30.8 41.2 48H50L32 16z' fill='%235EA3FF'/%3E%3Cpath d='M25.2 38.2h13.6l-2.6 5.4h-8.4l-2.6-5.4z' fill='%23FFFFFF'/%3E%3C/svg%3E";

  /** Injecte le favicon SVG ARES sur toutes les pages partageant ares-shell.js */
  function injectAresFavicon() {
    let link = document.querySelector('link[rel="icon"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      link.type = "image/svg+xml";
      document.head.appendChild(link);
    }
    link.href = ARES_FAVICON_URI;
  }

  function mountShell() {
    injectAresFavicon();
    const basePrefix = getBasePrefix();
    const isEmbedded = (window.self !== window.top) || new URLSearchParams(window.location.search).has("embed");

    if (isEmbedded) {
      initEmbeddedMode(basePrefix);
      return;
    }

    const initialPageId = detectCurrentPageId();
    const user = getSessionUser();
    const displayName = user.nom || user.name || user.username || "Wail Rayadi";
    const displayRole = user.role || "Administrateur";
    const initials = getInitials(displayName);

    const existingMain =
      document.querySelector("main.ares-dashboard-grid") ||
      document.querySelector("main.module-main") ||
      document.querySelector("main.marwan-main") ||
      document.querySelector("main.saad-main") ||
      document.querySelector("main");

    document.querySelectorAll("header.top-bar, aside.side-rail").forEach(function (el) {
      el.remove();
    });

    const oldFrame = document.querySelector(".fleet-app-frame");
    const contentWrapper = document.createElement("div");
    contentWrapper.className = "ares-initial-view";
    contentWrapper.id = "aresInitialView";

    if (oldFrame) {
      contentWrapper.appendChild(oldFrame);
    } else if (existingMain) {
      contentWrapper.appendChild(existingMain);
    } else {
      while (document.body.firstChild) {
        contentWrapper.appendChild(document.body.firstChild);
      }
    }

    document.body.classList.add("ares-shell-body");

    const sidebarLinksHtml = SIDEBAR_ORDER.map(function (id) {
      const item = NAV_ITEMS.find(function (n) { return n.id === id; });
      const activeCls = item.id === initialPageId ? " active" : "";
      return (
        '<a href="' + basePrefix + item.path + '" class="ares-side-link' + activeCls + '" data-ares-nav="' + item.id + '">' +
        item.icon +
        "<span>" + item.label + "</span>" +
        "</a>"
      );
    }).join("");

    const topLinksHtml = NAV_ITEMS.map(function (item) {
      const activeCls = item.id === initialPageId ? " active" : "";
      return (
        '<a href="' + basePrefix + item.path + '" class="ares-top-link' + activeCls + '" data-ares-nav="' + item.id + '">' +
        item.icon +
        "<span>" + item.label + "</span>" +
        "</a>"
      );
    }).join("");

    const shell = document.createElement("div");
    shell.className = "ares-shell-frame";
    shell.innerHTML =
      '<div class="ares-sidebar-overlay" id="aresSidebarOverlay"></div>' +
      '<aside class="ares-sidebar" id="aresSidebar">' +
      '  <div class="ares-sidebar-top">' +
      '    <a href="' + basePrefix + 'Wail/dashboard.html" class="ares-brand" data-ares-nav="dashboard">' +
      '      <span class="ares-brand-mark">' +
      '        <svg viewBox="0 0 44 36" fill="none">' +
      '          <defs><linearGradient id="aresLogoG" x1="0" y1="0" x2="44" y2="36"><stop offset="0%" stop-color="#60A5FA"/><stop offset="100%" stop-color="#168BFF"/></linearGradient></defs>' +
      '          <path d="M22 2L3 34h8.8L22 16.5 32.2 34H41L22 2z" fill="url(#aresLogoG)"/>' +
      '          <path d="M15.5 24.5h13l-2.8 5h-7.4l-2.8-5z" fill="#FFFFFF"/>' +
      '        </svg>' +
      '      </span>' +
      '      <span class="ares-brand-title">ARES</span>' +
      '      <span class="ares-brand-sub">Drive Further</span>' +
      '    </a>' +
      '    <nav class="ares-side-nav" aria-label="Menu latéral">' +
      sidebarLinksHtml +
      '      <button type="button" class="ares-side-link" id="aresReportsBtn">' +
      '        <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" x2="18" y1="20" y2="10"/><line x1="12" x2="12" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/></svg>' +
      '        <span>Rapports</span>' +
      '      </button>' +
      '      <button type="button" class="ares-side-link" id="aresSettingsBtn">' +
      '        <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>' +
      '        <span>Paramètres</span>' +
      '      </button>' +
      '    </nav>' +
      '  </div>' +
      '  <div class="ares-sidebar-bottom">' +
      '    <div class="ares-theme-switch-row" role="group" aria-label="Mode clair / sombre">' +
      '      <button type="button" class="ares-theme-glyph" id="aresSunGlyph" title="Mode clair" aria-label="Mode clair">' +
      '        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>' +
      '      </button>' +
      '      <button type="button" class="ares-lime-toggle is-dark" id="aresThemeSwitchBtn" role="switch" aria-checked="true" aria-label="Basculer entre le mode clair et le mode sombre">' +
      '        <span class="ares-lime-toggle-knob"></span>' +
      '      </button>' +
      '      <button type="button" class="ares-theme-glyph" id="aresMoonGlyph" title="Mode sombre" aria-label="Mode sombre">' +
      '        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>' +
      '      </button>' +
      '    </div>' +
      '    <button type="button" class="ares-side-logout" id="logoutRailBtn" title="Déconnexion" aria-label="Quitter et se déconnecter">' +
      '      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>' +
      '      <span>Quitter</span>' +
      '    </button>' +
      '  </div>' +
      '</aside>' +
      '<div class="ares-main-column">' +
      '  <div class="ares-topbar-wrap">' +
      '    <header class="ares-topbar">' +
      '      <div class="ares-topbar-left">' +
      '        <button type="button" class="ares-mobile-toggle" id="aresMobileToggle" aria-label="Menu">☰</button>' +
      '        <nav class="ares-top-nav" id="aresTopNav" aria-label="Navigation principale">' +
      '          <div class="ares-top-pill-bg" id="aresTopPillBg"></div>' +
      topLinksHtml +
      '        </nav>' +
      '      </div>' +
      '      <div class="ares-topbar-right">' +
      '        <div class="ares-search-wrap">' +
      '          <div class="ares-search-box">' +
      '            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>' +
      '            <input type="search" id="aresGlobalSearch" placeholder="Rechercher un véhicule, un client..." autocomplete="off">' +
      '            <span class="ares-kbd">⌘K</span>' +
      '          </div>' +
      '          <div class="ares-search-results" id="aresSearchResults"></div>' +
      '        </div>' +
      '        <div class="ares-notif-wrap">' +
      '          <button type="button" class="ares-icon-btn" id="aresNotifBtn" aria-label="Notifications">' +
      '            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>' +
      '            <span class="ares-notif-badge">3</span>' +
      '          </button>' +
      '          <div class="ares-notif-popover" id="aresNotifPopover">' +
      '            <h4>Notifications ARES</h4>' +
      '            <div class="ares-notif-row"><strong>Nouvelle location • Renault Clio 5</strong><span>Casablanca • Il y a 10 min</span></div>' +
      '            <div class="ares-notif-row"><strong>Maintenance planifiée</strong><span>Opel Corsa Electric • Il y a 1 h</span></div>' +
      '            <div class="ares-notif-row"><strong>Facture émise #FAC-2026-1042</strong><span>Peugeot 208 • Il y a 2 h</span></div>' +
      '          </div>' +
      '        </div>' +
      '        <div class="ares-user-wrap">' +
      '          <button type="button" class="ares-user-pill" id="aresUserMenuBtn" aria-expanded="false" aria-label="Menu profil administrateur">' +
      '            <div class="ares-user-avatar" id="userAvatar">' + initials + '</div>' +
      '            <div class="ares-user-meta">' +
      '              <strong id="currentUserName">' + displayName + '</strong>' +
      '              <span id="currentUserRole">' + displayRole + '</span>' +
      '            </div>' +
      '            <span class="ares-user-chevron" aria-hidden="true">' +
      '              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>' +
      '            </span>' +
      '          </button>' +
      '          <div class="ares-user-menu" id="aresUserMenu">' +
      '            <div class="ares-user-menu-head"><strong>' + displayName + '</strong><span>' + displayRole + '</span></div>' +
      '            <button type="button" id="aresUserReportsItem">📊 Rapports</button>' +
      '            <button type="button" id="aresUserSettingsItem">⚙ Paramètres</button>' +
      '            <button type="button" class="danger" id="logoutBtn">⎋ Déconnexion</button>' +
      '          </div>' +
      '        </div>' +
      '      </div>' +
      '    </header>' +
      '  </div>' +
      '  <div class="ares-viewport" id="aresViewport">' +
      '    <div class="ares-spa-frame-wrap ares-view-hidden" id="aresSpaFrameWrap">' +
      '      <iframe class="ares-spa-frame" id="aresSpaFrame" title="Module ARES"></iframe>' +
      '    </div>' +
      '  </div>' +
      '</div>' +
      '<div class="ares-modal-backdrop" id="aresReportsModal">' +
      '  <div class="ares-modal-card">' +
      '    <h3>Rapports Exécutifs ARES</h3>' +
      '    <p>Synthèse consolidée en temps réel de la flotte, des locations et du chiffre d’affaires en DH.</p>' +
      '    <div class="ares-modal-row"><span>Revenus facturés TTC</span><strong id="repRevTotal">—</strong></div>' +
      '    <div class="ares-modal-row"><span>Coûts de maintenance</span><strong id="repMaintTotal">—</strong></div>' +
      '    <div class="ares-modal-row"><span>Bénéfice net estimé</span><strong id="repNetProfit">—</strong></div>' +
      '    <div class="ares-modal-row"><span>Disponibilité flotte</span><strong id="repFleetAvail">—</strong></div>' +
      '    <div class="ares-modal-row"><span>Clients / Chauffeurs actifs</span><strong id="repClientsCnt">—</strong></div>' +
      '    <div class="ares-modal-actions">' +
      '      <button type="button" class="ares-btn-pill ares-btn-pill-dark" id="aresCloseReports">Fermer</button>' +
      '      <button type="button" class="ares-btn-pill ares-btn-pill-lime" id="aresExportSummaryCsv">Exporter Synthèse CSV</button>' +
      '    </div>' +
      '  </div>' +
      '</div>' +
      '<div class="ares-modal-backdrop" id="aresSettingsModal">' +
      '  <div class="ares-modal-card">' +
      '    <h3>Paramètres ARES Ultimate</h3>' +
      '    <p>Préférences d’affichage et gestion de session.</p>' +
      '    <div class="ares-modal-row">' +
      '      <span>Apparence de l’espace</span>' +
      '      <button type="button" class="ares-btn-pill ares-btn-pill-dark" id="aresModalThemeToggle">Basculer Clair / Sombre</button>' +
      '    </div>' +
      '    <div class="ares-modal-row">' +
      '      <span>Session active</span>' +
      '      <strong>' + displayName + ' (' + displayRole + ')</strong>' +
      '    </div>' +
      '    <div class="ares-modal-actions">' +
      '      <button type="button" class="ares-btn-pill ares-btn-pill-dark" id="aresCloseSettings">Fermer</button>' +
      '      <button type="button" class="ares-btn-pill ares-btn-pill-lime" id="aresSettingsLogout">Déconnexion</button>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    const viewport = shell.querySelector("#aresViewport");
    viewport.insertBefore(contentWrapper, viewport.firstChild);
    document.body.prepend(shell);

    ["locUserName", "facUserName"].forEach(function (id) {
      if (!document.getElementById(id)) {
        const s = document.createElement("span");
        s.id = id;
        s.hidden = true;
        s.textContent = displayName;
        shell.appendChild(s);
      }
    });

    applyTheme(localStorage.getItem("ares_theme") || "dark");

    updateTopPillIndicator(false);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { updateTopPillIndicator(false); });
    }
    window.addEventListener("resize", function () { updateTopPillIndicator(false); });

    let activePageId = initialPageId;
    let isTransitioning = false;
    const initialView = document.getElementById("aresInitialView");
    const frameWrap = document.getElementById("aresSpaFrameWrap");
    const spaFrame = document.getElementById("aresSpaFrame");

    function setActiveNavVisuals(pageId) {
      document.querySelectorAll("[data-ares-nav]").forEach(function (el) {
        if (el.classList.contains("ares-brand")) return;
        el.classList.toggle("active", el.getAttribute("data-ares-nav") === pageId);
      });
      updateTopPillIndicator(true);
    }

    function navigateTo(pageId) {
      const target = NAV_ITEMS.find(function (n) { return n.id === pageId; });
      if (!target || pageId === activePageId || isTransitioning) return;

      isTransitioning = true;
      activePageId = pageId;
      setActiveNavVisuals(pageId);
      document.title = "ARES — " + target.label;

      document.getElementById("aresSidebar").classList.remove("open");
      document.getElementById("aresSidebarOverlay").classList.remove("open");

      const currentLayer = !initialView.classList.contains("ares-view-hidden") ? initialView : frameWrap;
      currentLayer.classList.add("ares-view-leaving");

      const targetSrc = basePrefix + target.path + "?embed=1";

      const showFrame = function () {
        initialView.classList.add("ares-view-hidden");
        initialView.classList.remove("ares-view-leaving");
        frameWrap.classList.remove("ares-view-hidden", "ares-view-preloading");
        frameWrap.classList.add("ares-view-leaving");
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            frameWrap.classList.remove("ares-view-leaving");
            if (spaFrame.contentWindow) {
              spaFrame.contentWindow.postMessage({ type: "ares:pingResize" }, "*");
            }
            window.scrollTo({ top: 0, behavior: "smooth" });
            isTransitioning = false;
          });
        });
      };

      setTimeout(function () {
        let done = false;
        const finish = function () {
          if (done) return;
          done = true;
          showFrame();
        };
        frameWrap.classList.remove("ares-view-hidden");
        frameWrap.classList.add("ares-view-preloading");
        spaFrame.onload = finish;
        setTimeout(finish, 420);
        spaFrame.src = targetSrc;
      }, 150);
    }

    document.querySelectorAll("[data-ares-nav]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        const pageId = el.getAttribute("data-ares-nav");
        if (!pageId) return;
        e.preventDefault();
        navigateTo(pageId);
      });
    });

    initialView.addEventListener("click", function (e) {
      const link = e.target.closest("a[href]");
      if (!link) return;
      const pageId = resolvePageIdFromHref(link.getAttribute("href"));
      if (pageId) {
        e.preventDefault();
        navigateTo(pageId);
      }
    });

    window.addEventListener("message", function (ev) {
      if (!ev.data) return;
      if (ev.data.type === "ares:navigate" && ev.data.pageId) {
        navigateTo(ev.data.pageId);
      } else if (ev.data.type === "ares:height" && ev.data.height) {
        const minH = Math.max(window.innerHeight - 90, Number(ev.data.height) + 16);
        spaFrame.style.height = minH + "px";
      } else if (ev.data.type === "ares:logout") {
        if (global.AutoFleetAuth) {
          global.AutoFleetAuth.logout(basePrefix + "index.html");
        } else {
          window.location.href = basePrefix + "index.html";
        }
      }
    });

    // Recherche globale ⌘K
    const searchInput = document.getElementById("aresGlobalSearch");
    const searchResults = document.getElementById("aresSearchResults");
    if (searchInput && searchResults) {
      searchInput.addEventListener("input", function () {
        const q = searchInput.value.trim().toLowerCase();
        if (!q) {
          searchResults.classList.remove("open");
          searchResults.innerHTML = "";
          return;
        }
        const matches = buildSearchIndex().filter(function (item) {
          return item.label.toLowerCase().indexOf(q) !== -1 || item.tag.toLowerCase().indexOf(q) !== -1;
        }).slice(0, 6);

        if (!matches.length) {
          searchResults.innerHTML = '<div style="padding:10px;font-size:0.76rem;color:#A5AAA5;">Aucun résultat pour « ' + q + ' »</div>';
        } else {
          searchResults.innerHTML = matches.map(function (m) {
            return '<button type="button" class="ares-search-item" data-jump-page="' + m.pageId + '"><span>' + m.label + '</span><span class="ares-search-tag">' + m.tag + '</span></button>';
          }).join("");
        }
        searchResults.classList.add("open");
      });

      searchResults.addEventListener("click", function (e) {
        const item = e.target.closest("[data-jump-page]");
        if (!item) return;
        const pageId = item.getAttribute("data-jump-page");
        searchResults.classList.remove("open");
        searchInput.value = "";
        navigateTo(pageId);
      });

      document.addEventListener("keydown", function (e) {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          searchInput.focus();
        }
      });

      document.addEventListener("click", function (e) {
        if (!e.target.closest(".ares-search-wrap")) {
          searchResults.classList.remove("open");
        }
      });
    }

    // Notifications
    const notifBtn = document.getElementById("aresNotifBtn");
    const notifPop = document.getElementById("aresNotifPopover");
    if (notifBtn && notifPop) {
      notifBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        notifPop.classList.toggle("open");
      });
      document.addEventListener("click", function (e) {
        if (!e.target.closest(".ares-notif-wrap")) notifPop.classList.remove("open");
      });
    }

    // Toggle Thème Clair / Sombre avec effet dispersion "Venom" au point de clic
    const getClickCoords = function (e) {
      if (e && typeof e.clientX === "number" && e.clientX > 0) {
        return { x: e.clientX, y: e.clientY };
      }
      const btn = e?.currentTarget;
      if (btn && typeof btn.getBoundingClientRect === "function") {
        const rect = btn.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      }
      return { x: 70, y: window.innerHeight - 80 };
    };
    const toggleTheme = function (e) {
      const next = (localStorage.getItem("ares_theme") || "dark") === "dark" ? "light" : "dark";
      const pos = getClickCoords(e);
      triggerVenomThemeTransition(pos.x, pos.y, next);
    };
    document.getElementById("aresThemeSwitchBtn")?.addEventListener("click", toggleTheme);
    document.getElementById("aresSunGlyph")?.addEventListener("click", function (e) {
      const pos = getClickCoords(e);
      triggerVenomThemeTransition(pos.x, pos.y, "light");
    });
    document.getElementById("aresMoonGlyph")?.addEventListener("click", function (e) {
      const pos = getClickCoords(e);
      triggerVenomThemeTransition(pos.x, pos.y, "dark");
    });

    // Menu utilisateur
    const userMenuBtn = document.getElementById("aresUserMenuBtn");
    const userMenu = document.getElementById("aresUserMenu");
    if (userMenuBtn && userMenu) {
      userMenuBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        userMenu.classList.toggle("open");
      });
      document.addEventListener("click", function (e) {
        if (!e.target.closest(".ares-user-wrap")) userMenu.classList.remove("open");
      });
    }

    // Modale Rapports (données réelles localStorage)
    const reportsModal = document.getElementById("aresReportsModal");
    const getCol = function (k) {
      try {
        if (global.Stockage && typeof global.Stockage.getAll === "function") return global.Stockage.getAll(k) || [];
        const raw = localStorage.getItem("autofleet_" + k);
        return raw ? JSON.parse(raw) : [];
      } catch (_) { return []; }
    };
    const computeReportStats = function () {
      const cars = getCol("voitures");
      const facs = getCol("factures");
      const mnts = getCol("maintenances");
      const clis = getCol("clients");
      const chfs = getCol("chauffeurs");
      const rev = facs.reduce(function (a, f) { return a + Number(f.montantTTC || 0); }, 0);
      const maint = mnts.reduce(function (a, m) { return a + Number(m.cout || 0); }, 0);
      const dispo = cars.filter(function (v) { return v.statut === "Disponible"; }).length;
      const pct = cars.length ? ((dispo / cars.length) * 100).toFixed(1) : "0.0";
      return { rev: rev, maint: maint, net: rev - maint, cars: cars.length, dispo: dispo, pct: pct, clis: clis.length, chfs: chfs.length };
    };
    const openReports = function () {
      userMenu?.classList.remove("open");
      const st = computeReportStats();
      const fmt = function (n) { return Number(n || 0).toLocaleString("fr-FR") + " DH"; };
      const setR = function (id, t) { const el = document.getElementById(id); if (el) el.textContent = t; };
      setR("repRevTotal", fmt(st.rev));
      setR("repMaintTotal", fmt(st.maint));
      setR("repNetProfit", fmt(st.net));
      setR("repFleetAvail", st.pct + "% (" + st.dispo + "/" + st.cars + " disponibles)");
      setR("repClientsCnt", st.clis + " clients • " + st.chfs + " chauffeurs");
      reportsModal.classList.add("open");
    };
    document.getElementById("aresReportsBtn")?.addEventListener("click", openReports);
    document.getElementById("aresUserReportsItem")?.addEventListener("click", openReports);
    document.getElementById("aresCloseReports")?.addEventListener("click", function () {
      reportsModal.classList.remove("open");
    });
    reportsModal?.addEventListener("click", function (e) {
      if (e.target === reportsModal) reportsModal.classList.remove("open");
    });
    document.getElementById("aresExportSummaryCsv")?.addEventListener("click", function () {
      const st = computeReportStats();
      const csv = "\uFEFFIndicateur;Valeur\nRevenus factures TTC;" + st.rev + " DH\nCouts maintenance;" + st.maint + " DH\nBenefice net;" + st.net + " DH\nFlotte totale;" + st.cars + " vehicules\nVehicules disponibles;" + st.dispo + " (" + st.pct + "%)\nClients actifs;" + st.clis + "\nChauffeurs;" + st.chfs + "\n";
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "ares-rapport-synthese.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });

    // Modale Paramètres
    const settingsModal = document.getElementById("aresSettingsModal");
    const openSettings = function () {
      userMenu?.classList.remove("open");
      settingsModal.classList.add("open");
    };
    document.getElementById("aresSettingsBtn")?.addEventListener("click", openSettings);
    document.getElementById("aresUserSettingsItem")?.addEventListener("click", openSettings);
    document.getElementById("aresCloseSettings")?.addEventListener("click", function () {
      settingsModal.classList.remove("open");
    });
    settingsModal?.addEventListener("click", function (e) {
      if (e.target === settingsModal) settingsModal.classList.remove("open");
    });
    document.getElementById("aresModalThemeToggle")?.addEventListener("click", toggleTheme);
    // Déconnexion
    const doLogout = function (e) {
      if (e) e.preventDefault();
      if (global.AutoFleetAuth && typeof global.AutoFleetAuth.logout === "function") {
        global.AutoFleetAuth.logout(basePrefix + "index.html");
      } else {
        localStorage.removeItem("autofleet_session");
        sessionStorage.removeItem("autofleet_temp_session");
        window.location.href = basePrefix + "index.html";
      }
    };
    document.getElementById("aresSettingsLogout")?.addEventListener("click", doLogout);
    document.getElementById("logoutBtn")?.addEventListener("click", doLogout);
    document.getElementById("logoutRailBtn")?.addEventListener("click", doLogout);

    // Menu mobile
    const sidebar = document.getElementById("aresSidebar");
    const overlay = document.getElementById("aresSidebarOverlay");
    const toggleDrawer = function () {
      sidebar.classList.toggle("open");
      overlay.classList.toggle("open");
    };
    document.getElementById("aresMobileToggle")?.addEventListener("click", toggleDrawer);
    overlay?.addEventListener("click", toggleDrawer);

    global.AresShell = {
      navigateTo: navigateTo,
      applyTheme: applyTheme
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountShell);
  } else {
    mountShell();
  }
})(window);
