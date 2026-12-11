document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const usernameInput = document.getElementById('usernameInput');
  const passwordInput = document.getElementById('passwordInput');
  const errorBox = document.getElementById('loginError');
  const rememberMe = document.getElementById('rememberMe');
  const togglePassBtn = document.getElementById('togglePassBtn');
  const aboutDialog = document.getElementById('aboutDialog');
  const carPanel = document.getElementById('car3dPanel');
  const carImg = document.getElementById('car3dImg');

  // --- EFFET 3D INTERACTIF SUR LE VÉHICULE ---
  if (carPanel && carImg) {
    carPanel.addEventListener('mousemove', (e) => {
      const rect = carPanel.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      const rotY = (nx * 24).toFixed(2);
      const rotX = (-ny * 14).toFixed(2);
      carImg.style.setProperty('--tilt-x', `${rotX}deg`);
      carImg.style.setProperty('--tilt-y', `${rotY}deg`);
    });

    carPanel.addEventListener('mouseleave', () => {
      carImg.style.setProperty('--tilt-x', '4deg');
      carImg.style.setProperty('--tilt-y', '-6deg');
    });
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
    showError('Astuce démo : le mot de passe pour wail, marwan et saad est 123.');
  });

  // --- CONNEXION SANS BOUCLE DE REDIRECTION ---
  if (sessionStorage.getItem('autofleet_logged_out') === '1') {
    sessionStorage.removeItem('autofleet_logged_out');
  }

  const accounts = {
    wail: { id: 'u-wail', username: 'wail', name: 'Wail Rayadi', role: 'Administrateur' },
    marwan: { id: 'u-marwan', username: 'marwan', name: 'Marwan', role: 'Gestionnaire Flotte' },
    saad: { id: 'u-saad', username: 'saad', name: 'Saad', role: 'Gestionnaire Clients' }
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

    const key = rawUser.includes('@') ? rawUser.split('@')[0] : rawUser;
    const matched = accounts[key];

    if (!matched || passVal !== '123') {
      showError('Identifiant ou mot de passe incorrect (mot de passe démo : 123).');
      return;
    }

    const payload = { ...matched, brand: 'ARES', loginAt: new Date().toISOString() };
    localStorage.setItem('autofleet_session', JSON.stringify(payload));
    localStorage.setItem('currentUser', JSON.stringify(payload));

    if (rememberMe && !rememberMe.checked) {
      sessionStorage.setItem('autofleet_temp_session', JSON.stringify(payload));
    }

    window.location.href = 'Wail/dashboard.html';
  });
});