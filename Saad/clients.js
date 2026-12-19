/* ==========================================================================
   clients.js — CRUD Clients & Segmentation Ville/Statut (Espace Saad)
   ========================================================================== */
// Gestion des clients
document.addEventListener("DOMContentLoaded", () => {
  const session = window.AutoFleetAuth ? window.AutoFleetAuth.getSession() : null;
  if (!session) {
    window.location.replace("../index.html");
    return;
  }

  const displayName = session.nom || session.name || session.username || "Utilisateur";
  const displayRole = session.role || "Gestionnaire Clients";
  const userInitials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "U";

  const nameEl = document.getElementById("currentUserName");
  const roleEl = document.getElementById("currentUserRole");
  const avatarEl = document.getElementById("userAvatar");
  if (nameEl) nameEl.textContent = displayName;
  if (roleEl) roleEl.textContent = displayRole;
  if (avatarEl) avatarEl.textContent = userInitials;

  const logoutRailBtn = document.getElementById("logoutRailBtn");
  if (logoutRailBtn) {
    logoutRailBtn.addEventListener("click", () => {
      if (window.AutoFleetAuth) window.AutoFleetAuth.logout("../index.html");
    });
  }

  function initSlidingNav(containerSelector, indicatorSelector, itemSelector, vertical) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    const indicator = container.querySelector(indicatorSelector);
    const items = container.querySelectorAll(itemSelector);

    function positionIndicator(item, animate) {
      if (!indicator || !item) return;
      if (!animate) {
        indicator.style.transition = "none";
      } else {
        indicator.style.transition = "";
      }

      if (vertical) {
        indicator.style.height = item.offsetHeight + "px";
        indicator.style.transform = "translateY(" + item.offsetTop + "px)";
      } else {
        indicator.style.width = item.offsetWidth + "px";
        indicator.style.transform = "translateX(" + item.offsetLeft + "px)";
      }

      if (!animate) {
        void indicator.offsetWidth;
        indicator.style.transition = "";
      }
    }

    const activeItem = container.querySelector(itemSelector + ".active") || items[0];
    if (activeItem) {
      positionIndicator(activeItem, false);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        const current = container.querySelector(itemSelector + ".active");
        if (current) positionIndicator(current, false);
      });
    }

    items.forEach((item) => {
      item.addEventListener("click", (e) => {
        if (item.classList.contains("active")) return;
        const targetHref = item.getAttribute("href");
        if (!targetHref) return;

        e.preventDefault();
        items.forEach((el) => el.classList.remove("active"));
        item.classList.add("active");
        positionIndicator(item, true);

        setTimeout(() => {
          window.location.href = item.href;
        }, 220);
      });
    });

    window.addEventListener("resize", () => {
      const current = container.querySelector(itemSelector + ".active");
      if (current) positionIndicator(current, false);
    });
  }

  initSlidingNav(".center-seg-nav", ".nav-pill-indicator", ".seg-link", false);
  initSlidingNav(".side-rail .rail-group", ".rail-pill-indicator", ".rail-btn", true);

  const KPI_ICONS = {
    users: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    star: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    pin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    revenue: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>'
  };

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
    setTimeout(() => toast.remove(), 3400);
  }

  window.Crud.bindModalClose("clientModal");
  window.Crud.bindModalClose("clientDetailsModal");

  const searchInput = document.getElementById("searchClientInput");
  const cityFilter = document.getElementById("filterClientCity");
  const sortCaHeader = document.getElementById("sortClientCaHeader");
  const sortCaIcon = document.getElementById("sortClientCaIcon");
  const form = document.getElementById("clientForm");
  let selectedStatus = "";
  let sortCaDir = "";

  function initSegmentedControl(containerId, onChange) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const indicator = container.querySelector(".segmented-indicator");
    const buttons = container.querySelectorAll(".segmented-btn");

    function moveIndicator(btn) {
      if (!indicator || !btn) return;
      indicator.style.width = btn.offsetWidth + "px";
      indicator.style.transform = "translateX(" + btn.offsetLeft + "px)";
    }

    const activeBtn = container.querySelector(".segmented-btn.active") || buttons[0];
    if (activeBtn) {
      moveIndicator(activeBtn);
      requestAnimationFrame(() => moveIndicator(activeBtn));
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        moveIndicator(btn);
        if (onChange) onChange(btn.dataset.value || "");
      });
    });

    window.addEventListener("resize", () => {
      const current = container.querySelector(".segmented-btn.active");
      if (current) moveIndicator(current);
    });
  }

  /* --- 1. FILTRES DYNAMIQUES & CALCUL CHIFFRE D'AFFAIRES --- */
  function populateCityFilter(clients) {
    const previous = cityFilter.value;
    const cities = [];
    clients.forEach((c) => {
      const ville = String(c.ville || "").trim();
      if (ville && !cities.includes(ville)) cities.push(ville);
    });
    cities.sort((a, b) => a.localeCompare(b, "fr"));

    cityFilter.innerHTML =
      '<option value="">Toutes les villes</option>' +
      cities.map((v) => '<option value="' + window.Crud.escapeHtml(v) + '">' + window.Crud.escapeHtml(v) + "</option>").join("");
    cityFilter.value = cities.includes(previous) ? previous : "";
  }

  function getClientCa(locations, clientId) {
    return locations
      .filter((l) => l.clientId === clientId && l.statut !== "Annulée")
      .reduce((sum, l) => sum + Number(l.montantTotal || 0), 0);
  }

  /* --- 2. RENDU TABLEAU, TRI, PAGINATION & MODALE DÉTAILS --- */
  function render() {
    const clients = window.Stockage.getAll("clients");
    const locations = window.Stockage.getAll("locations");
    populateCityFilter(clients);

    const q = searchInput.value.trim().toLowerCase();
    const st = selectedStatus;
    const city = cityFilter.value;

    const vipCount = clients.filter((c) => c.statut === "VIP" || c.statut === "Fidèle").length;
    const citiesCount = new Set(
      clients.map((c) => String(c.ville || "").trim()).filter(Boolean)
    ).size;
    const totalCA = locations
      .filter((l) => l.statut !== "Annulée")
      .reduce((sum, l) => sum + Number(l.montantTotal || 0), 0);

    document.getElementById("clientsKpis").innerHTML =
      '<div class="kpi-card"><div><div class="kpi-label">Total clients</div><div class="kpi-value">' + clients.length + '</div></div><div class="kpi-icon blue">' + KPI_ICONS.users + "</div></div>" +
      '<div class="kpi-card"><div><div class="kpi-label">Clients VIP / Fidèles</div><div class="kpi-value">' + vipCount + '</div></div><div class="kpi-icon green">' + KPI_ICONS.star + "</div></div>" +
      '<div class="kpi-card"><div><div class="kpi-label">Villes couvertes</div><div class="kpi-value">' + citiesCount + '</div></div><div class="kpi-icon cyan">' + KPI_ICONS.pin + "</div></div>" +
      '<div class="kpi-card"><div><div class="kpi-label">Chiffre d\'affaires</div><div class="kpi-value">' + window.Crud.formatMoney(totalCA) + '</div></div><div class="kpi-icon amber">' + KPI_ICONS.revenue + "</div></div>";

    const filtered = clients.filter((c) => {
      if (st && c.statut !== st) return false;
      if (city && String(c.ville || "").trim() !== city) return false;
      if (!q) return true;
      return [c.nom, c.prenom, c.cin, c.ville, c.email, c.telephone].join(" ").toLowerCase().includes(q);
    });

    if (sortCaDir) {
      filtered.sort((a, b) => {
        const caA = getClientCa(locations, a.id);
        const caB = getClientCa(locations, b.id);
        return sortCaDir === "desc" ? caB - caA : caA - caB;
      });
    }

    const pageSizeEl = document.getElementById("cliPageSize");
    const pageSize = Number(pageSizeEl ? pageSizeEl.value : 10) || 10;
    if (typeof window.__cliPage !== "number") window.__cliPage = 1;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (window.__cliPage > totalPages) window.__cliPage = totalPages;
    if (window.__cliPage < 1) window.__cliPage = 1;

    const infoEl = document.getElementById("cliPageInfo");
    if (infoEl) infoEl.textContent = "Page " + window.__cliPage + " / " + totalPages + " (" + filtered.length + " clients)";

    const pageItems = filtered.slice((window.__cliPage - 1) * pageSize, window.__cliPage * pageSize);

    const tbody = document.getElementById("clientsTableBody");
    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty-state">Aucun client trouvé.</td></tr>';
    } else {
      tbody.innerHTML = pageItems.map((c) => {
        const clientLocs = locations.filter((l) => l.clientId === c.id);
        const clientCa = getClientCa(locations, c.id);
        const initials = ((c.prenom || "")[0] || "") + ((c.nom || "")[0] || "");
        return (
          "<tr>" +
          '<td><div class="client-name-cell"><span class="client-avatar">' + window.Crud.escapeHtml(initials.toUpperCase()) + "</span><strong>" + window.Crud.escapeHtml(c.prenom + " " + c.nom) + "</strong></div></td>" +
          "<td><code>" + window.Crud.escapeHtml(c.cin) + "</code></td>" +
          "<td>" + window.Crud.escapeHtml(c.telephone) + "</td>" +
          "<td>" + window.Crud.escapeHtml(c.email) + "</td>" +
          "<td>" + window.Crud.escapeHtml(c.ville) + "</td>" +
          "<td><strong>" + clientLocs.length + '</strong> contrat(s)<br><small style="color:var(--text-muted);">' + window.Crud.formatMoney(clientCa) + "</small></td>" +
          "<td>" + window.Crud.getStatusBadge(c.statut) + "</td>" +
          '<td class="table-actions">' +
          '  <button type="button" class="btn btn-secondary btn-sm" data-details="' + c.id + '">Détails</button>' +
          '  <button type="button" class="btn btn-secondary btn-sm" data-edit="' + c.id + '">Modifier</button>' +
          '  <button type="button" class="btn btn-danger btn-sm" data-delete="' + c.id + '">Suppr.</button>' +
          "</td>" +
          "</tr>"
        );
      }).join("");
    }

    if (window.GraphiquesSaad) {
      window.GraphiquesSaad.renderClientsCharts(clients, locations);
    }
  }

  function openClientDetails(clientId) {
    const c = window.Stockage.getAll("clients").find((x) => x.id === clientId);
    if (!c) return;

    const locations = window.Stockage.getAll("locations").filter((l) => l.clientId === c.id);
    const voitures = window.Stockage.getAll("voitures");
    const totalCa = getClientCa(locations, c.id);

    document.getElementById("clientDetailsTitle").textContent = "Détails — " + c.prenom + " " + c.nom;

    let historyHtml = '<p class="empty-state">Aucune location enregistrée pour ce client.</p>';
    if (locations.length) {
      const rowsHtml = locations.map((l) => {
        const v = voitures.find((x) => x.id === l.voitureId);
        const carName = v ? v.marque + " " + v.modele : l.voitureId;
        return (
          "<tr>" +
          "<td><strong>" + window.Crud.escapeHtml(l.id) + "</strong></td>" +
          "<td>" + window.Crud.escapeHtml(carName) + "</td>" +
          "<td>" + window.Crud.formatDate(l.dateDebut) + " → " + window.Crud.formatDate(l.dateFin) + "</td>" +
          "<td><strong>" + window.Crud.formatMoney(l.montantTotal) + "</strong></td>" +
          "<td>" + window.Crud.getStatusBadge(l.statut) + "</td>" +
          "</tr>"
        );
      }).join("");

      historyHtml =
        '<div class="table-responsive">' +
        '  <table class="data-table">' +
        "    <thead><tr><th>Réf.</th><th>Véhicule</th><th>Dates</th><th>Montant</th><th>Statut</th></tr></thead>" +
        "    <tbody>" + rowsHtml + "</tbody>" +
        "  </table>" +
        "</div>";
    }

    document.getElementById("clientDetailsBody").innerHTML =
      '<div class="details-summary-grid">' +
      '  <div class="details-item"><span class="details-item-label">Nom complet</span><span class="details-item-value">' + window.Crud.escapeHtml(c.prenom + " " + c.nom) + "</span></div>" +
      '  <div class="details-item"><span class="details-item-label">CIN / Passeport</span><span class="details-item-value">' + window.Crud.escapeHtml(c.cin) + "</span></div>" +
      '  <div class="details-item"><span class="details-item-label">Téléphone</span><span class="details-item-value">' + window.Crud.escapeHtml(c.telephone) + "</span></div>" +
      '  <div class="details-item"><span class="details-item-label">Email</span><span class="details-item-value">' + window.Crud.escapeHtml(c.email) + "</span></div>" +
      '  <div class="details-item"><span class="details-item-label">Ville</span><span class="details-item-value">' + window.Crud.escapeHtml(c.ville) + "</span></div>" +
      '  <div class="details-item"><span class="details-item-label">Statut fidélité</span><span class="details-item-value">' + window.Crud.getStatusBadge(c.statut) + "</span></div>" +
      '  <div class="details-item"><span class="details-item-label">Nombre de locations</span><span class="details-item-value">' + locations.length + " contrat(s)</span></div>" +
      '  <div class="details-item"><span class="details-item-label">CA Total généré</span><span class="details-item-value">' + window.Crud.formatMoney(totalCa) + "</span></div>" +
      "</div>" +
      '<h4 class="details-section-title">Historique des locations</h4>' +
      historyHtml;

    window.Crud.openModal("clientDetailsModal");
  }

  document.getElementById("addClientBtn").addEventListener("click", () => {
    form.reset();
    document.getElementById("clientId").value = "";
    document.getElementById("clientModalTitle").textContent = "Nouveau client";
    window.Crud.openModal("clientModal");
  });

  document.getElementById("recalcLoyaltyBtn").addEventListener("click", () => {
    const clients = window.Stockage.getAll("clients");
    const locations = window.Stockage.getAll("locations");
    let updatedCount = 0;

    clients.forEach((c) => {
      const validLocs = locations.filter((l) => l.clientId === c.id && l.statut !== "Annulée");
      const ca = validLocs.reduce((sum, l) => sum + Number(l.montantTotal || 0), 0);

      let nextStatus = "Actif";
      if (ca >= 6000 || validLocs.length >= 3) {
        nextStatus = "VIP";
      } else if (ca >= 3000 || validLocs.length >= 2) {
        nextStatus = "Fidèle";
      }

      if (c.statut !== nextStatus) {
        c.statut = nextStatus;
        updatedCount += 1;
      }
    });

    window.Stockage.saveAll("clients", clients);
    render();
    showToast(updatedCount + " statut(s) client mis à jour.", "success");
  });

  document.getElementById("clientsTableBody").addEventListener("click", (e) => {
    const detailsId = e.target.getAttribute("data-details");
    const editId = e.target.getAttribute("data-edit");
    const delId = e.target.getAttribute("data-delete");

    if (detailsId) {
      openClientDetails(detailsId);
    } else if (editId) {
      const c = window.Stockage.getAll("clients").find((x) => x.id === editId);
      if (!c) return;
      document.getElementById("clientId").value = c.id;
      document.getElementById("clientModalTitle").textContent = "Modifier " + c.prenom + " " + c.nom;
      document.getElementById("cliNom").value = c.nom;
      document.getElementById("cliPrenom").value = c.prenom;
      document.getElementById("cliCin").value = c.cin;
      document.getElementById("cliTel").value = c.telephone;
      document.getElementById("cliEmail").value = c.email;
      document.getElementById("cliVille").value = c.ville;
      document.getElementById("cliStatut").value = c.statut;
      window.Crud.openModal("clientModal");
    } else if (delId) {
      const hasActiveLocation = window.Stockage.getAll("locations").some(
        (l) => l.clientId === delId && (l.statut === "En cours" || l.statut === "Réservée")
      );
      if (hasActiveLocation) {
        showToast("Impossible de supprimer un client ayant une location en cours ou réservée.", "error");
        return;
      }
      if (confirm("Supprimer ce client ?")) {
        window.Crud.deleteRecord("clients", delId);
        render();
        showToast("Client supprimé.", "warning");
      }
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("clientId").value;
    const payload = {
      nom: document.getElementById("cliNom").value.trim(),
      prenom: document.getElementById("cliPrenom").value.trim(),
      cin: document.getElementById("cliCin").value.trim(),
      telephone: document.getElementById("cliTel").value.trim(),
      email: document.getElementById("cliEmail").value.trim(),
      ville: document.getElementById("cliVille").value.trim(),
      statut: document.getElementById("cliStatut").value
    };

    const cinRegex = /^[A-Za-z]{1,2}[0-9]{4,7}$/;
    if (!cinRegex.test(payload.cin)) {
      showToast("Format CIN invalide (1 à 2 lettres suivies de 4 à 7 chiffres, ex : AB452189).", "error");
      return;
    }

    const cleanTel = payload.telephone.replace(/[\s-]/g, "");
    const phoneRegex = /^0[567][0-9]{8}$/;
    if (!phoneRegex.test(cleanTel)) {
      showToast("Téléphone marocain invalide (10 chiffres commençant par 05, 06 ou 07).", "error");
      return;
    }

    const duplicateCin = window.Stockage.getAll("clients").some(
      (c) => c.id !== id && String(c.cin || "").trim().toLowerCase() === payload.cin.toLowerCase()
    );
    if (duplicateCin) {
      showToast("Un client avec ce CIN existe déjà.", "error");
      return;
    }

    const duplicatePhone = window.Stockage.getAll("clients").some(
      (c) => c.id !== id && String(c.telephone || "").replace(/[\s-]/g, "") === cleanTel
    );
    if (duplicatePhone) {
      showToast("Un client avec ce numéro de téléphone existe déjà.", "error");
      return;
    }

    if (id) {
      window.Crud.updateRecord("clients", id, payload);
      showToast("Client mis à jour.", "success");
    } else {
      window.Crud.createRecord("clients", "CLI", payload);
      showToast("Client ajouté.", "success");
    }
    window.Crud.closeModal("clientModal");
    render();
  });

  document.getElementById("exportClientsBtn").addEventListener("click", () => {
    const clients = window.Stockage.getAll("clients");
    const rows = clients.map((c) => [c.id, c.prenom, c.nom, c.cin, c.telephone, c.email, c.ville, c.statut]);
    window.Crud.exportCsv("clients.csv", ["ID", "Prenom", "Nom", "CIN", "Telephone", "Email", "Ville", "Statut"], rows);
  });

  searchInput.addEventListener("input", () => { window.__cliPage = 1; render(); });
  cityFilter.addEventListener("change", () => { window.__cliPage = 1; render(); });
  document.getElementById("cliPageSize")?.addEventListener("change", () => { window.__cliPage = 1; render(); });
  document.getElementById("cliPrevPage")?.addEventListener("click", () => { if ((window.__cliPage || 1) > 1) { window.__cliPage--; render(); } });
  document.getElementById("cliNextPage")?.addEventListener("click", () => { window.__cliPage = (window.__cliPage || 1) + 1; render(); });
  initSegmentedControl("clientStatusSegmented", (value) => {
    selectedStatus = value;
    window.__cliPage = 1;
    render();
  });

  if (sortCaHeader) {
    sortCaHeader.addEventListener("click", () => {
      if (sortCaDir === "") {
        sortCaDir = "desc";
      } else if (sortCaDir === "desc") {
        sortCaDir = "asc";
      } else {
        sortCaDir = "";
      }

      sortCaHeader.classList.toggle("sort-active", sortCaDir !== "");
      if (sortCaIcon) {
        sortCaIcon.textContent = sortCaDir === "desc" ? "▼" : (sortCaDir === "asc" ? "▲" : "⇅");
      }
      render();
    });
  }

  window.addEventListener("resize", () => {
    if (window.GraphiquesSaad) {
      window.GraphiquesSaad.renderClientsCharts(window.Stockage.getAll("clients"), window.Stockage.getAll("locations"));
    }
  });

  render();
});
