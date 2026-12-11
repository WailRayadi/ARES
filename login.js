document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const usernameInput = document.getElementById('usernameInput');
  const passwordInput = document.getElementById('passwordInput');
  const errorBox = document.getElementById('loginError');
  const rememberMe = document.getElementById('rememberMe');
  const themeBtn = document.getElementById('themeToggleBtn');
  const togglePassBtn = document.getElementById('togglePassBtn');
  const aboutDialog = document.getElementById('aboutDialog');

  // Synchronisation du thème sur la page de login
  const savedTheme = localStorage.getItem('autofleet_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  if (themeBtn) {
    themeBtn.textContent = savedTheme === 'dark' ? '☀️ Clair' : '🌙 Sombre';
    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('autofleet_theme', next);
      themeBtn.textContent = next === 'dark' ? '☀️ Clair' : '🌙 Sombre';
    });
  }

  // Affichage / masquage mot de passe
  if (togglePassBtn && passwordInput) {
    togglePassBtn.addEventListener('click', () => {
      const isPass = passwordInput.type === 'password';
      passwordInput.type = isPass ? 'text' : 'password';
      togglePassBtn.textContent = isPass ? '🙈' : '👁️';
    });
  }

  // Modale À propos
  document.getElementById('aboutModalBtn')?.addEventListener('click', () => aboutDialog?.showModal());
  document.getElementById('closeAboutBtn')?.addEventListener('click', () => aboutDialog?.close());
  aboutDialog?.addEventListener('click', (e) => {
    if (e.target === aboutDialog) aboutDialog.close();
  });

  document.getElementById('forgotPassLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    showError('Astuce démo : le mot de passe pour wail, marwan et saad est 123.');
  });

  // Consomme le marqueur de déconnexion sans jamais rediriger automatiquement
  if (sessionStorage.getItem('autofleet_logged_out') === '1') {
    sessionStorage.removeItem('autofleet_logged_out');
  }

  const accounts = {
    wail: {
      id: 'u-wail',
      username: 'wail',
      email: 'wail@ares-fleet.ma',
      name: 'Wail Rayadi',
      role: 'Administrateur'
    },
    marwan: {
      id: 'u-marwan',
      username: 'marwan',
      email: 'marwan@ares-fleet.ma',
      name: 'Marwan',
      role: 'Gestionnaire Flotte'
    },
    saad: {
      id: 'u-saad',
      username: 'saad',
      email: 'saad@ares-fleet.ma',
      name: 'Saad',
      role: 'Gestionnaire Clients'
    }
  };

  function showError(message) {
    if (!errorBox) return;
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function hideError() {
    if (!errorBox) return;
    errorBox.textContent = '';
    errorBox.hidden = true;
  }

  // Boutons rapides équipe / démo : remplissent les champs uniquement
  document.querySelectorAll('.demo-fill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (usernameInput) usernameInput.value = (btn.dataset.user || '').trim();
      if (passwordInput) passwordInput.value = (btn.dataset.pass || '123').trim();
      hideError();
    });
  });

  // Soumission du formulaire uniquement
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    hideError();

    const rawUser = (usernameInput?.value || '').trim().toLowerCase();
    const passVal = (passwordInput?.value || '').trim();

    if (!rawUser || !passVal) {
      showError('Veuillez saisir votre identifiant et votre mot de passe.');
      return;
    }

    const key = rawUser.includes('@') ? rawUser.split('@')[0] : rawUser;
    const matchedUser = accounts[key];

    if (!matchedUser || passVal !== '123') {
      showError('Identifiant ou mot de passe incorrect (mot de passe démo : 123).');
      return;
    }

    const payload = {
      ...matchedUser,
      brand: 'ARES',
      loginAt: new Date().toISOString()
    };

    localStorage.setItem('autofleet_session', JSON.stringify(payload));
    localStorage.setItem('currentUser', JSON.stringify(payload));

    if (rememberMe && !rememberMe.checked) {
      sessionStorage.setItem('autofleet_temp_session', JSON.stringify(payload));
    }

    window.location.href = 'Wail/dashboard.html';
  });
});