/* ==========================================================================
   clients.js — Gestion CRUD des clients (Saad — Design ARES)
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

  window.Crud.bindModalClose("clientModal");

  const searchInput = document.getElementById("searchClientInput");
  const statusFilter = document.getElementById("filterClientStatus");
  const form = document.getElementById("clientForm");

  function render() {
    const clients = window.Stockage.getAll("clients");
    const locations = window.Stockage.getAll("locations");
    const q = searchInput.value.trim().toLowerCase();
    const st = statusFilter.value;

    const vipCount = clients.filter(function (c) { return c.statut === "VIP" || c.statut === "Fidèle"; }).length;
    const citiesCount = new Set(clients.map(function (c) { return c.ville; })).size;
    const totalCA = locations
      .filter(function (l) { return l.statut !== "Annulée"; })
      .reduce(function (sum, l) { return sum + Number(l.montantTotal || 0); }, 0);

    document.getElementById("clientsKpis").innerHTML =
      '<div class="kpi-card"><div><div class="kpi-label">Total clients</div><div class="kpi-value">' + clients.length + '</div></div><div class="kpi-icon blue">👥</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">Clients VIP / Fidèles</div><div class="kpi-value">' + vipCount + '</div></div><div class="kpi-icon green">⭐</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">Villes couvertes</div><div class="kpi-value">' + citiesCount + '</div></div><div class="kpi-icon cyan">📍</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">Chiffre d\'affaires</div><div class="kpi-value">' + window.Crud.formatMoney(totalCA) + '</div></div><div class="kpi-icon amber">💵</div></div>';

    const filtered = clients.filter(function (c) {
      if (st && c.statut !== st) return false;
      if (!q) return true;
      return [c.nom, c.prenom, c.cin, c.ville, c.email, c.telephone].join(" ").toLowerCase().indexOf(q) !== -1;
    });

    const tbody = document.getElementById("clientsTableBody");
    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty-state">Aucun client trouvé.</td></tr>';
    } else {
      tbody.innerHTML = filtered.map(function (c) {
        const clientLocs = locations.filter(function (l) { return l.clientId === c.id; });
        const clientCa = clientLocs
          .filter(function (l) { return l.statut !== "Annulée"; })
          .reduce(function (sum, l) { return sum + Number(l.montantTotal || 0); }, 0);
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

  document.getElementById("addClientBtn").addEventListener("click", function () {
    form.reset();
    document.getElementById("clientId").value = "";
    document.getElementById("clientModalTitle").textContent = "Nouveau client";
    window.Crud.openModal("clientModal");
  });

  document.getElementById("clientsTableBody").addEventListener("click", function (e) {
    const editId = e.target.getAttribute("data-edit");
    const delId = e.target.getAttribute("data-delete");
    if (editId) {
      const c = window.Stockage.getAll("clients").find(function (x) { return x.id === editId; });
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
      const hasActiveLocation = window.Stockage.getAll("locations").some(function (l) {
        return l.clientId === delId && (l.statut === "En cours" || l.statut === "Réservée");
      });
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

  form.addEventListener("submit", function (e) {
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

    const duplicateCin = window.Stockage.getAll("clients").some(function (c) {
      return c.id !== id && String(c.cin || "").trim().toLowerCase() === payload.cin.toLowerCase();
    });
    if (duplicateCin) {
      showToast("Un client avec ce CIN existe déjà.", "error");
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

  document.getElementById("exportClientsBtn").addEventListener("click", function () {
    const clients = window.Stockage.getAll("clients");
    const rows = clients.map(function (c) {
      return [c.id, c.prenom, c.nom, c.cin, c.telephone, c.email, c.ville, c.statut];
    });
    window.Crud.exportCsv("clients.csv", ["ID", "Prenom", "Nom", "CIN", "Telephone", "Email", "Ville", "Statut"], rows);
  });

  searchInput.addEventListener("input", render);
  statusFilter.addEventListener("change", render);
  window.addEventListener("resize", function () {
    if (window.GraphiquesSaad) {
      window.GraphiquesSaad.renderClientsCharts(window.Stockage.getAll("clients"), window.Stockage.getAll("locations"));
    }
  });

  render();
});
