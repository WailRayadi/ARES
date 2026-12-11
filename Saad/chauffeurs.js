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

  const searchInput = document.getElementById("searchChauffeurInput");
  const statusFilter = document.getElementById("filterChauffeurStatus");
  const form = document.getElementById("chauffeurForm");

  function render() {
    const chauffeurs = window.Stockage.getAll("chauffeurs");
    const locations = window.Stockage.getAll("locations");
    const q = searchInput.value.trim().toLowerCase();
    const st = statusFilter.value;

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
      if (!q) return true;
      return [ch.nom, ch.prenom, ch.ville, ch.permis, ch.telephone].join(" ").toLowerCase().indexOf(q) !== -1;
    });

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

  document.getElementById("addChauffeurBtn").addEventListener("click", function () {
    form.reset();
    document.getElementById("chauffeurId").value = "";
    document.getElementById("chauffeurModalTitle").textContent = "Ajouter un chauffeur";
    window.Crud.openModal("chauffeurModal");
  });

  document.getElementById("chauffeursTableBody").addEventListener("click", function (e) {
    const editId = e.target.getAttribute("data-edit");
    const delId = e.target.getAttribute("data-delete");
    if (editId) {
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

    const duplicatePhone = window.Stockage.getAll("chauffeurs").some(function (c) {
      return c.id !== id && String(c.telephone || "").trim() === payload.telephone;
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
  window.addEventListener("resize", function () {
    if (window.GraphiquesSaad) window.GraphiquesSaad.renderChauffeursCharts(window.Stockage.getAll("chauffeurs"));
  });

  render();
});
