/* ==========================================================================
   chauffeurs.js — CRUD Chauffeurs & Disponibilité (Espace Saad)
   ========================================================================== */
// Gestion des chauffeurs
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
    badge: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="14" x="3" y="5" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M14 10h4"/><path d="M14 14h4"/></svg>',
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    car: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>',
    briefcase: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>'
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

  window.Crud.bindModalClose("chauffeurModal");
  window.Crud.bindModalClose("chauffeurDetailsModal");

  const searchInput = document.getElementById("searchChauffeurInput");
  const cityFilter = document.getElementById("filterChauffeurCity");
  const form = document.getElementById("chauffeurForm");
  let selectedStatus = "";
  let sortField = "";
  let sortDir = "desc";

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

  /* --- 1. FILTRES DYNAMIQUES & RENDU TABLEAU --- */
  function populateCityFilter(chauffeurs) {
    const previous = cityFilter.value;
    const cities = [];
    chauffeurs.forEach((ch) => {
      const ville = String(ch.ville || "").trim();
      if (ville && !cities.includes(ville)) cities.push(ville);
    });
    cities.sort((a, b) => a.localeCompare(b, "fr"));

    cityFilter.innerHTML =
      '<option value="">Toutes les villes</option>' +
      cities.map((v) => '<option value="' + window.Crud.escapeHtml(v) + '">' + window.Crud.escapeHtml(v) + "</option>").join("");
    cityFilter.value = cities.includes(previous) ? previous : "";
  }

  function render() {
    const chauffeurs = window.Stockage.getAll("chauffeurs");
    const locations = window.Stockage.getAll("locations");
    populateCityFilter(chauffeurs);

    const q = searchInput.value.trim().toLowerCase();
    const st = selectedStatus;
    const city = cityFilter.value;

    const dispo = chauffeurs.filter((c) => c.statut === "Disponible").length;
    const mission = chauffeurs.filter((c) => c.statut === "En mission").length;
    const avgRate = chauffeurs.length
      ? Math.round(chauffeurs.reduce((sum, c) => sum + Number(c.tarifJour || 0), 0) / chauffeurs.length)
      : 0;

    document.getElementById("chauffeursKpis").innerHTML =
      '<div class="kpi-card"><div><div class="kpi-label">Total chauffeurs</div><div class="kpi-value">' + chauffeurs.length + '</div></div><div class="kpi-icon blue">' + KPI_ICONS.badge + "</div></div>" +
      '<div class="kpi-card"><div><div class="kpi-label">Disponibles</div><div class="kpi-value">' + dispo + '</div></div><div class="kpi-icon green">' + KPI_ICONS.check + "</div></div>" +
      '<div class="kpi-card"><div><div class="kpi-label">En mission</div><div class="kpi-value">' + mission + '</div></div><div class="kpi-icon cyan">' + KPI_ICONS.car + "</div></div>" +
      '<div class="kpi-card"><div><div class="kpi-label">Tarif moyen / jour</div><div class="kpi-value">' + window.Crud.formatMoney(avgRate) + '</div></div><div class="kpi-icon amber">' + KPI_ICONS.briefcase + "</div></div>";

    const filtered = chauffeurs.filter((ch) => {
      if (st && ch.statut !== st) return false;
      if (city && String(ch.ville || "").trim() !== city) return false;
      if (!q) return true;
      return [ch.nom, ch.prenom, ch.ville, ch.permis, ch.telephone].join(" ").toLowerCase().includes(q);
    });

    if (sortField) {
      filtered.sort((a, b) => {
        const valA = Number(a[sortField] || 0);
        const valB = Number(b[sortField] || 0);
        return sortDir === "desc" ? valB - valA : valA - valB;
      });
    }

    const pageSizeEl = document.getElementById("chfPageSize");
    const pageSize = Number(pageSizeEl ? pageSizeEl.value : 10) || 10;
    if (typeof window.__chfPage !== "number") window.__chfPage = 1;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (window.__chfPage > totalPages) window.__chfPage = totalPages;
    if (window.__chfPage < 1) window.__chfPage = 1;

    const infoEl = document.getElementById("chfPageInfo");
    if (infoEl) infoEl.textContent = "Page " + window.__chfPage + " / " + totalPages + " (" + filtered.length + " chauffeurs)";

    const pageItems = filtered.slice((window.__chfPage - 1) * pageSize, window.__chfPage * pageSize);

    const tbody = document.getElementById("chauffeursTableBody");
    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty-state">Aucun chauffeur trouvé.</td></tr>';
    } else {
      tbody.innerHTML = pageItems.map((ch) => {
        const initials = ((ch.prenom || "")[0] || "") + ((ch.nom || "")[0] || "");
        const missionsCount = locations.filter((l) => l.chauffeurId === ch.id && l.statut !== "Annulée").length;
        return (
          "<tr>" +
          '<td><div class="driver-badge"><span class="driver-avatar">' + window.Crud.escapeHtml(initials.toUpperCase()) + '</span><div><strong>' + window.Crud.escapeHtml(ch.prenom + " " + ch.nom) + '</strong><br><small style="color:var(--text-muted);">' + missionsCount + " mission(s)</small></div></div></td>" +
          "<td>" + window.Crud.escapeHtml(ch.telephone) + "</td>" +
          "<td><code>" + window.Crud.escapeHtml(ch.permis) + "</code></td>" +
          "<td>" + window.Crud.escapeHtml(ch.experience) + " ans</td>" +
          "<td>" + window.Crud.escapeHtml(ch.ville) + "</td>" +
          "<td><strong>" + window.Crud.formatMoney(ch.tarifJour) + "</strong></td>" +
          "<td>" + window.Crud.getStatusBadge(ch.statut) + "</td>" +
          '<td class="table-actions">' +
          '  <button type="button" class="btn btn-secondary btn-sm" data-details="' + ch.id + '">Détails</button>' +
          '  <button type="button" class="btn btn-secondary btn-sm" data-edit="' + ch.id + '">Modifier</button>' +
          '  <button type="button" class="btn btn-danger btn-sm" data-delete="' + ch.id + '">Suppr.</button>' +
          "</td>" +
          "</tr>"
        );
      }).join("");
    }

    if (window.GraphiquesSaad) {
      window.GraphiquesSaad.renderChauffeursCharts(chauffeurs, openChauffeurDetails);
    }
  }

  /* --- 2. DÉTAILS CHAUFFEUR & ACTIONS CRUD --- */
  function openChauffeurDetails(chauffeurId) {
    const ch = window.Stockage.getAll("chauffeurs").find((x) => x.id === chauffeurId);
    if (!ch) return;

    const locations = window.Stockage.getAll("locations").filter((l) => l.chauffeurId === ch.id);
    const clients = window.Stockage.getAll("clients");
    const voitures = window.Stockage.getAll("voitures");

    const activeMissions = locations.filter((l) => l.statut !== "Annulée");
    const totalRevenu = activeMissions.reduce((sum, l) => sum + Number(l.montantTotal || 0), 0);

    document.getElementById("chauffeurDetailsTitle").textContent = "Détails — " + ch.prenom + " " + ch.nom;

    let missionsHtml = '<p class="empty-state">Aucune mission enregistrée pour ce chauffeur.</p>';
    if (locations.length) {
      const rowsHtml = locations.map((l) => {
        const cli = clients.find((x) => x.id === l.clientId);
        const voi = voitures.find((x) => x.id === l.voitureId);
        const clientName = cli ? cli.prenom + " " + cli.nom : l.clientId;
        const carName = voi ? voi.marque + " " + voi.modele : l.voitureId;
        return (
          "<tr>" +
          "<td><strong>" + window.Crud.escapeHtml(l.id) + "</strong></td>" +
          "<td>" + window.Crud.escapeHtml(clientName) + "</td>" +
          "<td>" + window.Crud.escapeHtml(carName) + "</td>" +
          "<td>" + window.Crud.formatDate(l.dateDebut) + " → " + window.Crud.formatDate(l.dateFin) + "</td>" +
          "<td>" + window.Crud.getStatusBadge(l.statut) + "</td>" +
          "</tr>"
        );
      }).join("");

      missionsHtml =
        '<div class="table-responsive">' +
        '  <table class="data-table">' +
        "    <thead><tr><th>Réf.</th><th>Client</th><th>Véhicule</th><th>Dates</th><th>Statut</th></tr></thead>" +
        "    <tbody>" + rowsHtml + "</tbody>" +
        "  </table>" +
        "</div>";
    }

    document.getElementById("chauffeurDetailsBody").innerHTML =
      '<div class="details-summary-grid">' +
      '  <div class="details-item"><span class="details-item-label">Nom complet</span><span class="details-item-value">' + window.Crud.escapeHtml(ch.prenom + " " + ch.nom) + "</span></div>" +
      '  <div class="details-item"><span class="details-item-label">Téléphone</span><span class="details-item-value">' + window.Crud.escapeHtml(ch.telephone) + "</span></div>" +
      '  <div class="details-item"><span class="details-item-label">Permis</span><span class="details-item-value">' + window.Crud.escapeHtml(ch.permis) + "</span></div>" +
      '  <div class="details-item"><span class="details-item-label">Expérience</span><span class="details-item-value">' + window.Crud.escapeHtml(ch.experience) + " ans</span></div>" +
      '  <div class="details-item"><span class="details-item-label">Ville</span><span class="details-item-value">' + window.Crud.escapeHtml(ch.ville) + "</span></div>" +
      '  <div class="details-item"><span class="details-item-label">Tarif / jour</span><span class="details-item-value">' + window.Crud.formatMoney(ch.tarifJour) + "</span></div>" +
      '  <div class="details-item"><span class="details-item-label">Statut</span><span class="details-item-value">' + window.Crud.getStatusBadge(ch.statut) + "</span></div>" +
      '  <div class="details-item"><span class="details-item-label">Revenus missions (non annulées)</span><span class="details-item-value">' + window.Crud.formatMoney(totalRevenu) + " (" + activeMissions.length + " mission(s))</span></div>" +
      "</div>" +
      '<h4 class="details-section-title">Historique des missions</h4>' +
      missionsHtml;

    window.Crud.openModal("chauffeurDetailsModal");
  }

  document.getElementById("addChauffeurBtn").addEventListener("click", () => {
    form.reset();
    document.getElementById("chauffeurId").value = "";
    document.getElementById("chauffeurModalTitle").textContent = "Ajouter un chauffeur";
    window.Crud.openModal("chauffeurModal");
  });

  document.getElementById("chauffeursTableBody").addEventListener("click", (e) => {
    const detailsId = e.target.getAttribute("data-details");
    const editId = e.target.getAttribute("data-edit");
    const delId = e.target.getAttribute("data-delete");

    if (detailsId) {
      openChauffeurDetails(detailsId);
    } else if (editId) {
      const ch = window.Stockage.getAll("chauffeurs").find((x) => x.id === editId);
      if (!ch) return;
      document.getElementById("chauffeurId").value = ch.id;
      document.getElementById("chauffeurModalTitle").textContent = "Modifier " + ch.prenom + " " + ch.nom;
      document.getElementById("chfNom").value = ch.nom;
      document.getElementById("chfPrenom").value = ch.prenom;
      document.getElementById("chfTel").value = ch.telephone;
      document.getElementById("chfPermis").value = ch.permis;
      document.getElementById("chfExperience").value = ch.experience;
      document.getElementById("chfTarif").value = ch.tarifJour;
      document.getElementById("chfVille").value = ch.ville;
      document.getElementById("chfStatut").value = ch.statut;
      window.Crud.openModal("chauffeurModal");
    } else if (delId) {
      const ch = window.Stockage.getAll("chauffeurs").find((x) => x.id === delId);
      const hasActiveMission = window.Stockage.getAll("locations").some(
        (l) => l.chauffeurId === delId && (l.statut === "En cours" || l.statut === "Réservée")
      );
      if ((ch && ch.statut === "En mission") || hasActiveMission) {
        showToast("Impossible de supprimer un chauffeur en mission ou lié à une location active.", "error");
        return;
      }
      if (confirm("Supprimer ce chauffeur ?")) {
        window.Crud.deleteRecord("chauffeurs", delId);
        render();
        showToast("Chauffeur supprimé.", "warning");
      }
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("chauffeurId").value;
    const payload = {
      nom: document.getElementById("chfNom").value.trim(),
      prenom: document.getElementById("chfPrenom").value.trim(),
      telephone: document.getElementById("chfTel").value.trim(),
      permis: document.getElementById("chfPermis").value.trim(),
      experience: Number(document.getElementById("chfExperience").value) || 0,
      tarifJour: Number(document.getElementById("chfTarif").value) || 0,
      ville: document.getElementById("chfVille").value.trim(),
      statut: document.getElementById("chfStatut").value
    };

    const cleanTel = payload.telephone.replace(/[\s-]/g, "");
    const phoneRegex = /^0[567][0-9]{8}$/;
    if (!phoneRegex.test(cleanTel)) {
      showToast("Téléphone marocain invalide (10 chiffres commençant par 05, 06 ou 07).", "error");
      return;
    }

    const duplicatePhone = window.Stockage.getAll("chauffeurs").some(
      (c) => c.id !== id && String(c.telephone || "").replace(/[\s-]/g, "") === cleanTel
    );
    if (duplicatePhone) {
      showToast("Un chauffeur avec ce numéro de téléphone existe déjà.", "error");
      return;
    }

    if (id) {
      window.Crud.updateRecord("chauffeurs", id, payload);
      showToast("Chauffeur mis à jour.", "success");
    } else {
      window.Crud.createRecord("chauffeurs", "CHF", payload);
      showToast("Chauffeur ajouté.", "success");
    }
    window.Crud.closeModal("chauffeurModal");
    render();
  });

  document.getElementById("exportChauffeursBtn").addEventListener("click", () => {
    const chauffeurs = window.Stockage.getAll("chauffeurs");
    const rows = chauffeurs.map((c) => [c.id, c.prenom, c.nom, c.telephone, c.permis, c.experience, c.ville, c.tarifJour, c.statut]);
    window.Crud.exportCsv("chauffeurs.csv", ["ID", "Prenom", "Nom", "Telephone", "Permis", "Experience", "Ville", "TarifJour", "Statut"], rows);
  });

  searchInput.addEventListener("input", () => { window.__chfPage = 1; render(); });
  cityFilter.addEventListener("change", () => { window.__chfPage = 1; render(); });
  document.getElementById("chfPageSize")?.addEventListener("change", () => { window.__chfPage = 1; render(); });
  document.getElementById("chfPrevPage")?.addEventListener("click", () => { if ((window.__chfPage || 1) > 1) { window.__chfPage--; render(); } });
  document.getElementById("chfNextPage")?.addEventListener("click", () => { window.__chfPage = (window.__chfPage || 1) + 1; render(); });
  initSegmentedControl("chauffeurStatusSegmented", (value) => {
    selectedStatus = value;
    window.__chfPage = 1;
    render();
  });

  document.querySelectorAll("th[data-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      const field = th.getAttribute("data-sort");
      if (sortField !== field) {
        sortField = field;
        sortDir = "desc";
      } else if (sortDir === "desc") {
        sortDir = "asc";
      } else {
        sortField = "";
        sortDir = "desc";
      }

      document.querySelectorAll("th[data-sort]").forEach((header) => {
        const key = header.getAttribute("data-sort");
        const isActive = sortField === key;
        header.classList.toggle("sort-active", isActive);
        const icon = header.querySelector("[data-sort-icon]");
        if (icon) {
          icon.textContent = isActive ? (sortDir === "desc" ? "▼" : "▲") : "⇅";
        }
      });
      render();
    });
  });

  window.addEventListener("resize", () => {
    if (window.GraphiquesSaad) {
      window.GraphiquesSaad.renderChauffeursCharts(window.Stockage.getAll("chauffeurs"), openChauffeurDetails);
    }
  });

  render();
});
