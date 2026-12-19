/* ==========================================================================
   auth.js — Gestion de session & déconnexion ARES (localStorage / sessionStorage)
   ========================================================================== */
(() => {
  const SESSION_KEYS = [
    'autofleet_session',
    'autofleet_temp_session',
    'currentUser',
    'autofleet_user',
    'user',
    'authUser',
    'isLoggedIn'
  ];

  /* --- 1. LECTURE DE LA SESSION UTILISATEUR --- */
  function getSession() {
    for (const key of ['autofleet_session', 'autofleet_temp_session', 'currentUser']) {
      const raw = localStorage.getItem(key) || sessionStorage.getItem(key);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (parsed && (parsed.username || parsed.name || parsed.email)) {
            return parsed;
          }
        } catch (_) {
          // ignore JSON invalide
        }
      }
    }
    return null;
  }

  /* --- 2. NETTOYAGE & DÉCONNEXION --- */
  function clearSession() {
    SESSION_KEYS.forEach((k) => {
      localStorage.removeItem(k);
      sessionStorage.removeItem(k);
    });
    sessionStorage.setItem('autofleet_logged_out', '1');
  }

  function logout(redirectUrl) {
    const isSubfolder =
      window.location.pathname.includes('/Wail/') ||
      window.location.pathname.includes('/Marwan/') ||
      window.location.pathname.includes('/Saad/');
    const target = redirectUrl || (isSubfolder ? '../index.html' : 'index.html');
    clearSession();
    window.location.replace(target);
  }

  window.AutoFleetAuth = {
    getSession,
    clearSession,
    logout
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('#logoutBtn, [data-logout]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        logout();
      });
    });
  });
})();