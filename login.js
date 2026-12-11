document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const usernameInput = document.getElementById('usernameInput');
  const passwordInput = document.getElementById('passwordInput');
  const errorBox = document.getElementById('loginError');
  const rememberMe = document.getElementById('rememberMe');

  // Si l'utilisateur vient de se déconnecter, on ne redirige jamais automatiquement
  if (sessionStorage.getItem('autofleet_logged_out') === '1') {
    sessionStorage.removeItem('autofleet_logged_out');
  }

  // Comptes autorisés (identifiant ou email + mot de passe "123")
  const accounts = {
    wail: {
      id: 'u-wail',
      username: 'wail',
      email: 'wail@autofleet.ma',
      name: 'Wail Rayadi',
      role: 'Administrateur'
    },
    marwan: {
      id: 'u-marwan',
      username: 'marwan',
      email: 'marwan@autofleet.ma',
      name: 'Marwan',
      role: 'Gestionnaire Flotte'
    },
    saad: {
      id: 'u-saad',
      username: 'saad',
      email: 'saad@autofleet.ma',
      name: 'Saad',
      role: 'Gestionnaire Clients'
    }
  };

  function showError(message) {
    if (!errorBox) {
      alert(message);
      return;
    }
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function hideError() {
    if (errorBox) {
      errorBox.textContent = '';
      errorBox.hidden = true;
    }
  }

  // Remplissage rapide des comptes démo / équipe (sans soumettre ni rediriger seul)
  document.querySelectorAll('.demo-fill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const u = (btn.dataset.user || '').trim();
      const p = (btn.dataset.pass || '123').trim();
      if (usernameInput) usernameInput.value = u;
      if (passwordInput) passwordInput.value = p;
      hideError();
    });
  });

  // Soumission du formulaire de connexion
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    hideError();

    const rawInput = (usernameInput?.value || '').trim().toLowerCase();
    const passVal = (passwordInput?.value || '').trim();

    if (!rawInput || !passVal) {
      showError('Veuillez saisir votre identifiant et votre mot de passe.');
      return;
    }

    // Permet de saisir "wail" ou "wail@autofleet.ma"
    const key = rawInput.includes('@') ? rawInput.split('@')[0] : rawInput;
    const matchedUser = accounts[key];

    if (!matchedUser || passVal !== '123') {
      showError('Identifiant ou mot de passe incorrect (mot de passe démo : 123).');
      return;
    }

    const sessionPayload = {
      ...matchedUser,
      loginAt: new Date().toISOString()
    };

    localStorage.setItem('autofleet_session', JSON.stringify(sessionPayload));
    localStorage.setItem('currentUser', JSON.stringify(sessionPayload));

    if (rememberMe && !rememberMe.checked) {
      sessionStorage.setItem('autofleet_temp_session', JSON.stringify(sessionPayload));
    }

    window.location.href = 'Wail/dashboard.html';
  });
});