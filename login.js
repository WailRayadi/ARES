/* ==========================================================================
   login.js — Authentification, Inscription & Redirection Cockpit ARES
   ========================================================================== */
(() => {
  const DASHBOARD_URL = "Wail/dashboard.html";
  const USERS_STORAGE_KEY = "ares_registered_users";
  const REMEMBER_EMAIL_KEY = "ares_remember_email";

  const VALID_ACCOUNTS = [
    {
      email: "admin@app.com",
      password: "admin123",
      name: "Wail Rayadi",
      username: "admin",
      role: "Administrateur"
    },
    {
      email: "user@app.com",
      password: "user123",
      name: "Utilisateur ARES",
      username: "user",
      role: "Utilisateur"
    }
  ];

  const DEMO_ACCOUNTS = {
    wail: {
      firstName: "Wail",
      lastName: "Rayadi",
      email: "wail.demo@ares.ma",
      password: "DemoWail2026!",
      role: "Administrateur"
    },
    marwan: {
      firstName: "Marwan",
      lastName: "Benali",
      email: "marwan.demo@ares.ma",
      password: "DemoMarwan2026!",
      role: "Opérateur Flotte"
    },
    saad: {
      firstName: "Saad",
      lastName: "El Idrissi",
      email: "saad.demo@ares.ma",
      password: "DemoSaad2026!",
      role: "Analyste Clients"
    }
  };

  const form = document.getElementById("aresAuthForm");
  const statusEl = document.getElementById("aresAuthStatus");
  const chips = [...document.querySelectorAll(".ares-demo-chip")];
  const modeTabs = [...document.querySelectorAll(".ares-mode-tab")];
  const registerNameRow = document.getElementById("registerNameRow");
  const termsRow = document.getElementById("termsRow");
  const submitBtn = document.getElementById("submitBtn");
  const subtitleEl = document.getElementById("authSubtitle");

  const emailInput = document.getElementById("email");
  const pwdInput = document.getElementById("password");
  const firstNameInput = document.getElementById("firstName");
  const lastNameInput = document.getElementById("lastName");
  const rememberCheck = document.getElementById("rememberMe");
  const acceptTermsCheck = document.getElementById("acceptTerms");
  const togglePwd = document.getElementById("togglePwd");
  const eyeOpen = document.getElementById("eyeIconOpen");
  const eyeClosed = document.getElementById("eyeIconClosed");

  let authMode = "login";

  /* --- 1. GESTION DES MESSAGES D'ÉTAT & COMPTES INSCRITS --- */
  function setStatus(msg, type) {
    if (!statusEl) return;
    statusEl.textContent = msg || "";
    statusEl.classList.remove("is-error", "is-success");
    if (type === "error") statusEl.classList.add("is-error");
    if (type === "success") statusEl.classList.add("is-success");
  }

  function getRegisteredUsers() {
    try {
      const raw = localStorage.getItem(USERS_STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (_) {
      return [];
    }
  }

  /* --- 2. PERSISTANCE DE SESSION & REDIRECTION DASHBOARD --- */
  function saveSessionAndRedirect(user) {
    const session = {
      name: user.name,
      nom: user.name,
      username: user.username || user.email.split("@")[0],
      email: user.email,
      role: user.role || "Utilisateur",
      loggedAt: new Date().toISOString()
    };

    const storage = rememberCheck?.checked ? localStorage : sessionStorage;
    storage.setItem(rememberCheck?.checked ? "autofleet_session" : "autofleet_temp_session", JSON.stringify(session));
    localStorage.setItem("currentUser", JSON.stringify(session));
    sessionStorage.removeItem("autofleet_logged_out");

    if (rememberCheck?.checked) {
      localStorage.setItem(REMEMBER_EMAIL_KEY, user.email);
    } else {
      localStorage.removeItem(REMEMBER_EMAIL_KEY);
    }

    setStatus(`Connexion réussie pour ${session.name} — redirection...`, "success");
    setTimeout(() => {
      window.location.href = DASHBOARD_URL;
    }, 450);
  }

  /* --- 3. BASCULE CONNEXION / INSCRIPTION & ACCÈS DÉMO --- */
  function switchMode(mode) {
    authMode = mode;
    modeTabs.forEach((t) => {
      const active = t.dataset.mode === mode;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });

    const isReg = mode === "register";
    if (registerNameRow) registerNameRow.hidden = !isReg;
    if (termsRow) termsRow.hidden = !isReg;
    if (submitBtn) submitBtn.textContent = isReg ? "CRÉER UN COMPTE →" : "SE CONNECTER →";
    if (subtitleEl) {
      subtitleEl.textContent = isReg
        ? "Créez votre accès opérateur ARES en quelques secondes."
        : "Connectez-vous au cockpit télémétrique de votre flotte.";
    }
    setStatus("", "");
  }

  function applyDemo(key) {
    const acc = DEMO_ACCOUNTS[key];
    if (!acc) return;
    switchMode("login");
    firstNameInput.value = acc.firstName;
    lastNameInput.value = acc.lastName;
    emailInput.value = acc.email;
    pwdInput.value = acc.password;
    chips.forEach((btn) => btn.classList.toggle("active", btn.dataset.demo === key));
    setStatus(`Compte démo sélectionné : ${acc.firstName} ${acc.lastName} (${acc.role})`, "");
  }

  modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => switchMode(tab.dataset.mode));
  });

  chips.forEach((btn) => {
    btn.addEventListener("click", () => applyDemo(btn.dataset.demo));
  });

  togglePwd?.addEventListener("click", () => {
    const show = pwdInput.type === "password";
    pwdInput.type = show ? "text" : "password";
    togglePwd.setAttribute("aria-pressed", show ? "true" : "false");
    if (eyeOpen) eyeOpen.hidden = show;
    if (eyeClosed) eyeClosed.hidden = !show;
  });

  /* --- 4. VALIDATION DU FORMULAIRE & ÉVÉNEMENTS --- */
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = emailInput.value.trim().toLowerCase();
    const password = pwdInput.value;

    if (!email || !password) {
      setStatus("Veuillez renseigner votre adresse e-mail et votre mot de passe.", "error");
      return;
    }

    if (authMode === "register") {
      const fn = firstNameInput.value.trim();
      const ln = lastNameInput.value.trim();
      if (!fn || !ln) {
        setStatus("Veuillez saisir votre prénom et votre nom.", "error");
        return;
      }
      if (password.length < 6) {
        setStatus("Le mot de passe doit contenir au moins 6 caractères.", "error");
        return;
      }
      if (!acceptTermsCheck?.checked) {
        setStatus("Veuillez accepter les conditions d’utilisation ARES.", "error");
        return;
      }
      const existing = getRegisteredUsers();
      if (existing.some((u) => u.email.toLowerCase() === email) || VALID_ACCOUNTS.some((u) => u.email === email)) {
        setStatus("Un compte existe déjà avec cette adresse e-mail.", "error");
        return;
      }
      const newUser = {
        email,
        password,
        name: `${fn} ${ln}`,
        username: fn.toLowerCase(),
        role: "Opérateur"
      };
      existing.push(newUser);
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(existing));
      saveSessionAndRedirect(newUser);
      return;
    }

    // Mode Connexion : comptes officiels, comptes inscrits et comptes démo
    const allDemo = Object.values(DEMO_ACCOUNTS).map((d) => ({
      email: d.email.toLowerCase(),
      password: d.password,
      name: `${d.firstName} ${d.lastName}`,
      username: d.firstName.toLowerCase(),
      role: d.role
    }));
    const allAccounts = [...VALID_ACCOUNTS, ...allDemo, ...getRegisteredUsers()];
    const matched = allAccounts.find(
      (u) => String(u.email || "").toLowerCase() === email && u.password === password
    );

    if (!matched) {
      setStatus("Identifiants incorrects. Vérifiez votre e-mail ou mot de passe.", "error");
      return;
    }

    saveSessionAndRedirect(matched);
  });

  document.getElementById("forgotLink")?.addEventListener("click", (e) => {
    e.preventDefault();
    setStatus("Réinitialisation disponible auprès de votre administrateur ARES.", "");
  });

  document.querySelectorAll(".ares-social-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      setStatus(`Connexion ${btn.dataset.provider} non disponible en mode hors-ligne.`, "");
    });
  });

  const aboutModal = document.getElementById("aboutModal");
  document.getElementById("aboutBtn")?.addEventListener("click", () => {
    if (aboutModal) aboutModal.hidden = false;
  });
  document.getElementById("closeAboutBtn")?.addEventListener("click", () => {
    if (aboutModal) aboutModal.hidden = true;
  });
  aboutModal?.addEventListener("click", (e) => {
    if (e.target === aboutModal) aboutModal.hidden = true;
  });

  // Initialisation : restaurer l'email mémorisé ou pré-remplir le compte Wail
  const remembered = localStorage.getItem(REMEMBER_EMAIL_KEY);
  if (remembered) {
    emailInput.value = remembered;
  } else {
    applyDemo("wail");
  }
})();
