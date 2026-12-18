document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const usernameInput = document.getElementById('usernameInput');
  const passwordInput = document.getElementById('passwordInput');
  const errorBox = document.getElementById('loginError');
  const rememberMe = document.getElementById('rememberMe');
  const togglePassBtn = document.getElementById('togglePassBtn');
  const aboutDialog = document.getElementById('aboutDialog');
  const carPanel = document.getElementById('car3dPanel');

  // --- EFFET DE PROFONDEUR SUBTIL SUR LE SHOWCASE ---
  if (carPanel) {
    let phase = 0;
    setInterval(() => {
      phase += 0.04;
      carPanel.style.setProperty('--mx', (Math.sin(phase) * 0.25).toFixed(3));
      carPanel.style.setProperty('--my', (Math.cos(phase * 0.8) * 0.15).toFixed(3));
    }, 45);
  }

  // --- RESTAURATION DE L'EMAIL MÉMORISÉ ("Se souvenir de moi") ---
  const savedEmail = localStorage.getItem('autofleet_remember_email');
  if (savedEmail && usernameInput) {
    usernameInput.value = savedEmail;
  }

  // --- AFFICHER / MASQUER MOT DE PASSE ---
  if (togglePassBtn && passwordInput) {
    togglePassBtn.addEventListener('click', () => {
      const isPass = passwordInput.type === 'password';
      passwordInput.type = isPass ? 'text' : 'password';
      togglePassBtn.setAttribute('aria-label', isPass ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
      togglePassBtn.style.color = isPass ? '#168BFF' : '';
    });
  }

  // --- MODALE À PROPOS & MOT DE PASSE OUBLIÉ ---
  document.getElementById('aboutModalBtn')?.addEventListener('click', () => aboutDialog?.showModal());
  document.getElementById('closeAboutBtn')?.addEventListener('click', () => aboutDialog?.close());
  aboutDialog?.addEventListener('click', (e) => {
    if (e.target === aboutDialog) aboutDialog.close();
  });

  document.getElementById('forgotPassLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    showError('Comptes disponibles : admin@app.com / admin123 ou user@app.com / user123.');
  });

  if (sessionStorage.getItem('autofleet_logged_out') === '1') {
    sessionStorage.removeItem('autofleet_logged_out');
  }

  // --- COMPTES CAHIER DES CHARGES EMSI 3IIR + ÉQUIPE ---
  const accounts = {
    'admin@app.com': { id: 'u-admin', username: 'admin@app.com', name: 'Wail Rayadi', role: 'Admin', password: 'admin123' },
    'user@app.com': { id: 'u-user', username: 'user@app.com', name: 'Utilisateur ARES', role: 'User', password: 'user123' },
    wail: { id: 'u-wail', username: 'wail', name: 'Wail Rayadi', role: 'Administrateur', password: '123' },
    marwan: { id: 'u-marwan', username: 'marwan', name: 'Marwan', role: 'Gestionnaire Flotte', password: '123' },
    saad: { id: 'u-saad', username: 'saad', name: 'Saad', role: 'Gestionnaire Clients', password: '123' }
  };

  function showError(msg) {
    if (!errorBox) return;
    errorBox.textContent = msg;
    errorBox.hidden = false;
  }

  function hideError() {
    if (!errorBox) return;
    errorBox.textContent = '';
    errorBox.hidden = true;
  }

  // --- BOUTONS COMPTE DÉMO & ACCÈS RAPIDE ÉQUIPE ---
  document.querySelectorAll('.demo-fill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (usernameInput) usernameInput.value = (btn.dataset.user || '').trim();
      if (passwordInput) passwordInput.value = (btn.dataset.pass || '').trim();
      hideError();
      if (btn.id === 'demoAccountBtn') {
        form?.requestSubmit();
      }
    });
  });

  // --- VALIDATION & CONNEXION ---
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    hideError();

    const rawUser = (usernameInput?.value || '').trim().toLowerCase();
    const passVal = (passwordInput?.value || '').trim();

    if (!rawUser || !passVal) {
      showError('Veuillez saisir votre email (ou identifiant) et votre mot de passe.');
      return;
    }

    const matched = accounts[rawUser] || accounts[rawUser.includes('@') ? rawUser.split('@')[0] : ''];

    if (!matched || passVal !== matched.password) {
      showError('Email / identifiant ou mot de passe incorrect.');
      return;
    }

    if (rememberMe && rememberMe.checked) {
      localStorage.setItem('autofleet_remember_email', rawUser);
    } else {
      localStorage.removeItem('autofleet_remember_email');
    }

    const { password: _omit, ...safeUser } = matched;
    const payload = { ...safeUser, brand: 'ARES', loginAt: new Date().toISOString() };
    localStorage.setItem('autofleet_session', JSON.stringify(payload));
    localStorage.setItem('currentUser', JSON.stringify(payload));

    if (rememberMe && !rememberMe.checked) {
      sessionStorage.setItem('autofleet_temp_session', JSON.stringify(payload));
    }

    window.location.href = 'Wail/dashboard.html';
  });
});
