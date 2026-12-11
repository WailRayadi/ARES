/* ==========================================================================
   chauffeurs.js — Gestion CRUD des chauffeurs (Saad — Design ARES)
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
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
    .map(function (p) { return p[0].toUpperCase(); })
    .join("") || "U";

  const nameEl = document.getElementById("currentUserName");
  const roleEl = document.getElementById("currentUserRole");
  const avatarEl = document.getElementById("userAvatar");
  if (nameEl) nameEl.textContent = displayName;
  if (roleEl) roleEl.textContent = displayRole;
  if (avatarEl) avatarEl.textContent = userInitials;

  const logoutRailBtn = document.getElementById("logoutRailBtn");
  if (logoutRailBtn) {
    logoutRailBtn.addEventListener("click", function () {
      if (window.AutoFleetAuth) window.AutoFleetAuth.logout("../index.html");
    });
  }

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
    setTimeout(function () {
      toast.remove();
    }, 3400);
  }

  window.Crud.bindModalClose("chauffeurModal");
  window.Crud.bindModalClose("chauffeurDetailsModal");

  const searchInput = document.getElementById("searchChauffeurInput");
  const statusFilter = document.getElementById("filterChauffeurStatus");
  const cityFilter = document.getElementById("filterChauffeurCity");
  const form = document.getElementById("chauffeurForm");
  let sortField = "";
  let sortDir = "desc";

  function populateCityFilter(chauffeurs) {
    const previous = cityFilter.value;
    const cities = [];
    chauffeurs.forEach(function (ch) {
      const ville = String(ch.ville || "").trim();
      if (ville && cities.indexOf(ville) === -1) cities.push(ville);
    });
    cities.sort(function (a, b) { return a.localeCompare(b, "fr"); });
    cityFilter.innerHTML =
      '<option value="">Toutes les villes</option>' +
      cities.map(function (v) {
        return '<option value="' + window.Crud.escapeHtml(v) + '">' + window.Crud.escapeHtml(v) + "</option>";
      }).join("");
    cityFilter.value = cities.indexOf(previous) !== -1 ? previous : "";
  }

  function render() {
    const chauffeurs = window.Stockage.getAll("chauffeurs");
    const locations = window.Stockage.getAll("locations");
    populateCityFilter(chauffeurs);

    const q = searchInput.value.trim().toLowerCase();
    const st = statusFilter.value;
    const city = cityFilter.value;

    const dispo = chauffeurs.filter(function (c) { return c.statut === "Disponible"; }).length;
    const mission = chauffeurs.filter(function (c) { return c.statut === "En mission"; }).length;
    const avgRate = chauffeurs.length
      ? Math.round(chauffeurs.reduce(function (s, c) { return s + Number(c.tarifJour || 0); }, 0) / chauffeurs.length)
      : 0;

    document.getElementById("chauffeursKpis").innerHTML =
      '<div class="kpi-card"><div><div class="kpi-label">Total chauffeurs</div><div class="kpi-value">' + chauffeurs.length + '</div></div><div class="kpi-icon blue">🪪</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">Disponibles</div><div class="kpi-value">' + dispo + '</div></div><div class="kpi-icon green">✅</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">En mission</div><div class="kpi-value">' + mission + '</div></div><div class="kpi-icon cyan">🚘</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">Tarif moyen / jour</div><div class="kpi-value">' + window.Crud.formatMoney(avgRate) + '</div></div><div class="kpi-icon amber">💼</div></div>';

    const filtered = chauffeurs.filter(function (ch) {
      if (st && ch.statut !== st) return false;
      if (city && String(ch.ville || "").trim() !== city) return false;
      if (!q) return true;
      return [ch.nom, ch.prenom, ch.ville, ch.permis, ch.telephone].join(" ").toLowerCase().indexOf(q) !== -1;
    });

    if (sortField) {
      filtered.sort(function (a, b) {
        const valA = Number(a[sortField] || 0);
        const valB = Number(b[sortField] || 0);
        return sortDir === "desc" ? valB - valA : valA - valB;
      });
    }

    const tbody = document.getElementById("chauffeursTableBody");
    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty-state">Aucun chauffeur trouvé.</td></tr>';
    } else {
      tbody.innerHTML = filtered.map(function (ch) {
        const initials = ((ch.prenom || "")[0] || "") + ((ch.nom || "")[0] || "");
        const missionsCount = locations.filter(function (l) {
          return l.chauffeurId === ch.id && l.statut !== "Annulée";
        }).length;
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
      window.GraphiquesSaad.renderChauffeursCharts(chauffeurs);
    }
  }

  function openChauffeurDetails(chauffeurId) {
    const ch = window.Stockage.getAll("chauffeurs").find(function (x) { return x.id === chauffeurId; });
    if (!ch) return;

    const locations = window.Stockage.getAll("locations").filter(function (l) { return l.chauffeurId === ch.id; });
    const clients = window.Stockage.getAll("clients");
    const voitures = window.Stockage.getAll("voitures");

    const activeMissions = locations.filter(function (l) { return l.statut !== "Annulée"; });
    const totalRevenu = activeMissions.reduce(function (sum, l) {
      return sum + Number(l.montantTotal || 0);
    }, 0);

    document.getElementById("chauffeurDetailsTitle").textContent = "Détails — " + ch.prenom + " " + ch.nom;

    let missionsHtml = '<p class="empty-state">Aucune mission enregistrée pour ce chauffeur.</p>';
    if (locations.length) {
      const rowsHtml = locations.map(function (l) {
        const cli = clients.find(function (x) { return x.id === l.clientId; });
        const voi = voitures.find(function (x) { return x.id === l.voitureId; });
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

  document.getElementById("addChauffeurBtn").addEventListener("click", function () {
    form.reset();
    document.getElementById("chauffeurId").value = "";
    document.getElementById("chauffeurModalTitle").textContent = "Ajouter un chauffeur";
    window.Crud.openModal("chauffeurModal");
  });

  document.getElementById("chauffeursTableBody").addEventListener("click", function (e) {
    const detailsId = e.target.getAttribute("data-details");
    const editId = e.target.getAttribute("data-edit");
    const delId = e.target.getAttribute("data-delete");
    if (detailsId) {
      openChauffeurDetails(detailsId);
    } else if (editId) {
      const ch = window.Stockage.getAll("chauffeurs").find(function (x) { return x.id === editId; });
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
      const ch = window.Stockage.getAll("chauffeurs").find(function (x) { return x.id === delId; });
      const hasActiveMission = window.Stockage.getAll("locations").some(function (l) {
        return l.chauffeurId === delId && (l.statut === "En cours" || l.statut === "Réservée");
      });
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

  form.addEventListener("submit", function (e) {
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

    const duplicatePhone = window.Stockage.getAll("chauffeurs").some(function (c) {
      return c.id !== id && String(c.telephone || "").replace(/[\s-]/g, "") === cleanTel;
    });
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

  document.getElementById("exportChauffeursBtn").addEventListener("click", function () {
    const chauffeurs = window.Stockage.getAll("chauffeurs");
    const rows = chauffeurs.map(function (c) {
      return [c.id, c.prenom, c.nom, c.telephone, c.permis, c.experience, c.ville, c.tarifJour, c.statut];
    });
    window.Crud.exportCsv("chauffeurs.csv", ["ID", "Prenom", "Nom", "Telephone", "Permis", "Experience", "Ville", "TarifJour", "Statut"], rows);
  });

  searchInput.addEventListener("input", render);
  statusFilter.addEventListener("change", render);
  cityFilter.addEventListener("change", render);
  document.querySelectorAll("th[data-sort]").forEach(function (th) {
    th.addEventListener("click", function () {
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

      document.querySelectorAll("th[data-sort]").forEach(function (header) {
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
  window.addEventListener("resize", function () {
    if (window.GraphiquesSaad) window.GraphiquesSaad.renderChauffeursCharts(window.Stockage.getAll("chauffeurs"));
  });

  render();
});
