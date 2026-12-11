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

  function clearSession() {
    SESSION_KEYS.forEach((k) => {
      localStorage.removeItem(k);
      sessionStorage.removeItem(k);
    });
    sessionStorage.setItem('autofleet_logged_out', '1');
  }

  function logout(redirectUrl = '../index.html') {
    clearSession();
    window.location.replace(redirectUrl);
  }

  // Expose des helpers globaux utiles pour les autres pages (locations, factures, etc.)
  window.AutoFleetAuth = {
    getSession,
    clearSession,
    logout
  };

  // Attache automatiquement tout bouton ayant [data-logout] ou #logoutBtn
  document.addEventListener('DOMContentLoaded', () => {
    const isInSubfolder = window.location.pathname.includes('/Wail/') ||
      window.location.pathname.includes('/Marwan/') ||
      window.location.pathname.includes('/Saad/');
    const homePath = isInSubfolder ? '../index.html' : 'index.html';

    document.querySelectorAll('#logoutBtn, [data-logout]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        logout(homePath);
      });
    });
  });
})();