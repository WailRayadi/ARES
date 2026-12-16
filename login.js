document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const usernameInput = document.getElementById('usernameInput');
  const passwordInput = document.getElementById('passwordInput');
  const errorBox = document.getElementById('loginError');
  const rememberMe = document.getElementById('rememberMe');
  const togglePassBtn = document.getElementById('togglePassBtn');
  const aboutDialog = document.getElementById('aboutDialog');
  const carPanel = document.getElementById('car3dPanel');

  // --- THROUGH-DEPTH AUTOMATIQUE (SANS INTERACTION SOURIS) ---
  if (carPanel) {
    let phase = 0;
    setInterval(() => {
      phase += 0.04;
      const mx = Math.sin(phase) * 0.25;
      const my = Math.cos(phase * 0.8) * 0.15;
      carPanel.style.setProperty('--mx', mx.toFixed(3));
      carPanel.style.setProperty('--my', my.toFixed(3));
    }, 45);
  }

  // --- MOT DE PASSE & MODALE À PROPOS ---
  if (togglePassBtn && passwordInput) {
    togglePassBtn.addEventListener('click', () => {
      const isPass = passwordInput.type === 'password';
      passwordInput.type = isPass ? 'text' : 'password';
      togglePassBtn.textContent = isPass ? '🙈' : '👁️';
    });
  }

  document.getElementById('aboutModalBtn')?.addEventListener('click', () => aboutDialog?.showModal());
  document.getElementById('closeAboutBtn')?.addEventListener('click', () => aboutDialog?.close());
  aboutDialog?.addEventListener('click', (e) => {
    if (e.target === aboutDialog) aboutDialog.close();
  });

  document.getElementById('forgotPassLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    showError('Comptes démo : admin@app.com / admin123 ou user@app.com / user123.');
  });

  // --- CONNEXION SANS BOUCLE DE REDIRECTION ---
  if (sessionStorage.getItem('autofleet_logged_out') === '1') {
    sessionStorage.removeItem('autofleet_logged_out');
  }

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

  document.querySelectorAll('.demo-fill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (usernameInput) usernameInput.value = (btn.dataset.user || '').trim();
      if (passwordInput) passwordInput.value = (btn.dataset.pass || '123').trim();
      hideError();
    });
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    hideError();

    const rawUser = (usernameInput?.value || '').trim().toLowerCase();
    const passVal = (passwordInput?.value || '').trim();

    if (!rawUser || !passVal) {
      showError('Veuillez saisir votre identifiant et votre mot de passe.');
      return;
    }

    const matched = accounts[rawUser] || accounts[rawUser.includes('@') ? rawUser.split('@')[0] : ''];

    if (!matched || passVal !== matched.password) {
      showError('Email / identifiant ou mot de passe incorrect.');
      return;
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