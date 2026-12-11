/* ==========================================================================
   layout.js — Barre latérale, barre supérieure, notifications toast
   Auteur : Wail
   ========================================================================== */
(function (global) {
  function getNavItems(basePrefix) {
    return [
      { section: "Pilotage (Wail)" },
      { id: "dashboard", label: "Tableau de bord", icon: "📊", href: basePrefix + "Wail/dashboard.html" },
      { id: "locations", label: "Locations", icon: "🔑", href: basePrefix + "Wail/locations.html" },
      { id: "factures", label: "Factures", icon: "🧾", href: basePrefix + "Wail/factures.html" },
      { section: "Flotte (Marwan)" },
      { id: "voitures", label: "Voitures", icon: "🚗", href: basePrefix + "Marwan/voitures.html" },
      { id: "maintenances", label: "Maintenances", icon: "🔧", href: basePrefix + "Marwan/maintenances.html" },
      { section: "Relations (Saad)" },
      { id: "clients", label: "Clients", icon: "👥", href: basePrefix + "Saad/clients.html" },
      { id: "chauffeurs", label: "Chauffeurs", icon: "🪪", href: basePrefix + "Saad/chauffeurs.html" }
    ];
  }

  function getInitials(name) {
    return String(name || "U")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(function (p) { return p[0].toUpperCase(); })
      .join("");
  }

  function showToast(message, type) {
    let container = document.getElementById("toastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "toastContainer";
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = "toast " + (type || "success");
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(function () {
      toast.remove();
    }, 3400);
  }

  function renderLayout(options) {
    const opts = options || {};
    const basePrefix = opts.basePrefix || "../";
    const activePage = opts.activePage || "";
    const pageTitle = opts.pageTitle || "AutoFleet Manager";

    const user = global.Auth.requireAuth(basePrefix + "index.html");
    if (!user) return null;

    const appRoot = document.getElementById("appShell");
    if (!appRoot) return user;

    const pageContent = appRoot.innerHTML;
    const navItems = getNavItems(basePrefix);
    const navHtml = navItems.map(function (item) {
      if (item.section) {
        return '<div class="nav-section-label">' + item.section + "</div>";
      }
      const isActive = item.id === activePage ? " active" : "";
      return (
        '<a class="nav-link' + isActive + '" href="' + item.href + '">' +
        '<span class="nav-icon">' + item.icon + "</span>" +
        "<span>" + item.label + "</span>" +
        "</a>"
      );
    }).join("");

    appRoot.className = "app-shell";
    appRoot.innerHTML =
      '<div class="sidebar-overlay" id="sidebarOverlay"></div>' +
      '<aside class="sidebar" id="appSidebar">' +
      '  <div class="sidebar-brand">' +
      '    <img src="' + basePrefix + 'Wail/assets/logo.svg" alt="AutoFleet Logo">' +
      '    <div class="sidebar-brand-text">' +
      '      <span class="sidebar-brand-title">AutoFleet</span>' +
      '      <span class="sidebar-brand-sub">Gestion Location Auto</span>' +
      "    </div>" +
      "  </div>" +
      '  <nav class="sidebar-nav">' + navHtml + "</nav>" +
      '  <div class="sidebar-footer">' +
      '    <div class="user-chip">' +
      '      <div class="user-avatar">' + getInitials(user.nom) + "</div>" +
      '      <div class="user-meta">' +
      '        <div class="user-name">' + user.nom + "</div>" +
      '        <div class="user-role">' + user.role + "</div>" +
      "      </div>" +
      "    </div>" +
      '    <button type="button" class="btn btn-ghost btn-sm" id="logoutBtn" title="Déconnexion" style="color:#f87171;">⎋</button>' +
      "  </div>" +
      "</aside>" +
      '<div class="main-wrapper">' +
      '  <header class="topbar">' +
      '    <div class="topbar-left">' +
      '      <button type="button" class="mobile-menu-btn" id="mobileMenuBtn" aria-label="Menu">☰</button>' +
      '      <h1 class="page-title">' + pageTitle + "</h1>" +
      "    </div>" +
      '    <div class="topbar-actions">' +
      '      <button type="button" class="btn btn-secondary btn-sm" id="themeToggleBtn">🌙 Mode sombre</button>' +
      "    </div>" +
      "  </header>" +
      '  <main class="page-content">' + pageContent + "</main>" +
      "</div>";

    if (global.ThemeManager) {
      global.ThemeManager.apply(global.ThemeManager.get());
    }

    const themeBtn = document.getElementById("themeToggleBtn");
    if (themeBtn && global.ThemeManager) {
      themeBtn.addEventListener("click", global.ThemeManager.toggle);
    }

    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        global.Auth.logout(basePrefix + "index.html");
      });
    }

    const sidebar = document.getElementById("appSidebar");
    const overlay = document.getElementById("sidebarOverlay");
    const menuBtn = document.getElementById("mobileMenuBtn");
    function toggleMobileMenu() {
      sidebar.classList.toggle("open");
      overlay.classList.toggle("open");
    }
    if (menuBtn) menuBtn.addEventListener("click", toggleMobileMenu);
    if (overlay) overlay.addEventListener("click", toggleMobileMenu);

    return user;
  }

  global.Layout = {
    render: renderLayout,
    showToast: showToast
  };
})(window);
