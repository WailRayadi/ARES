/* ==========================================================================
   theme.js — Gestion du thème Clair / Sombre
   Auteur : Wail
   ========================================================================== */
(function (global) {
  const THEME_KEY = "autofleet_theme";

  function applyTheme(theme) {
    const validTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", validTheme);
    localStorage.setItem(THEME_KEY, validTheme);
    const btn = document.getElementById("themeToggleBtn");
    if (btn) {
      btn.textContent = validTheme === "dark" ? "☀️ Mode clair" : "🌙 Mode sombre";
      btn.setAttribute("aria-label", "Changer de thème");
    }
    global.dispatchEvent(new CustomEvent("autofleet:themechange", { detail: { theme: validTheme } }));
  }

  function getTheme() {
    return localStorage.getItem(THEME_KEY) || "light";
  }

  function toggleTheme() {
    applyTheme(getTheme() === "dark" ? "light" : "dark");
  }

  function initTheme() {
    applyTheme(getTheme());
  }

  global.ThemeManager = {
    init: initTheme,
    toggle: toggleTheme,
    get: getTheme,
    apply: applyTheme
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTheme);
  } else {
    initTheme();
  }
})(window);
