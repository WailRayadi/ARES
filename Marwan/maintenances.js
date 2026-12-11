/* ==========================================================================
   maintenances.js — Gestion CRUD des maintenances (Marwan)
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  const user = window.Layout.render({
    basePrefix: "../",
    activePage: "maintenances",
    pageTitle: "Gestion des Maintenances"
  });
  if (!user) return;

  window.Crud.bindModalClose("maintenanceModal");

  const searchInput = document.getElementById("searchMaintInput");
  const statusFilter = document.getElementById("filterMaintStatus");
  const form = document.getElementById("maintenanceForm");

  function populateVoitures(selectedId) {
    const voitures = window.Stockage.getAll("voitures");
    document.getElementById("mntVoitureId").innerHTML = voitures.map(function (v) {
      return '<option value="' + v.id + '">' + window.Crud.escapeHtml(v.marque + " " + v.modele + " (" + v.immatriculation + ")") + "</option>";
    }).join("");
    if (selectedId) document.getElementById("mntVoitureId").value = selectedId;
  }

  function syncVehicleStatus(voitureId, maintStatus) {
    if (maintStatus === "En cours") {
      window.Crud.updateRecord("voitures", voitureId, { statut: "En maintenance" });
    } else if (maintStatus === "Terminée") {
      const voi = window.Stockage.getAll("voitures").find(function (v) { return v.id === voitureId; });
      if (voi && voi.statut === "En maintenance") {
        window.Crud.updateRecord("voitures", voitureId, { statut: "Disponible" });
      }
    }
  }

  function render() {
    const maintenances = window.Stockage.getAll("maintenances");
    const voitures = window.Stockage.getAll("voitures");
    const q = searchInput.value.trim().toLowerCase();
    const st = statusFilter.value;

    const totalCost = maintenances.reduce(function (s, m) { return s + Number(m.cout || 0); }, 0);
    const enCours = maintenances.filter(function (m) { return m.statut === "En cours"; }).length;
    const planifiees = maintenances.filter(function (m) { return m.statut === "Planifiée"; }).length;

    document.getElementById("maintenancesKpis").innerHTML =
      '<div class="kpi-card"><div><div class="kpi-label">Total interventions</div><div class="kpi-value">' + maintenances.length + '</div></div><div class="kpi-icon blue">🔧</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">En cours / Planifiées</div><div class="kpi-value">' + enCours + ' / ' + planifiees + '</div></div><div class="kpi-icon amber">📅</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">Budget maintenance</div><div class="kpi-value">' + window.Crud.formatMoney(totalCost) + '</div></div><div class="kpi-icon red">💸</div></div>';

    const filtered = maintenances.filter(function (m) {
      if (st && m.statut !== st) return false;
      if (!q) return true;
      const voi = voitures.find(function (v) { return v.id === m.voitureId; });
      const hay = [m.id, m.type, m.garage, m.description, voi ? voi.marque + " " + voi.modele : ""].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    const tbody = document.getElementById("maintenancesTableBody");
    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty-state">Aucune maintenance trouvée.</td></tr>';
    } else {
      tbody.innerHTML = filtered.map(function (m) {
        const voi = voitures.find(function (v) { return v.id === m.voitureId; });
        return (
          "<tr>" +
          "<td><strong>" + window.Crud.escapeHtml(m.id) + "</strong></td>" +
          "<td>" + window.Crud.escapeHtml(voi ? voi.marque + " " + voi.modele : m.voitureId) + "</td>" +
          "<td><strong>" + window.Crud.escapeHtml(m.type) + '</strong><span class="maint-desc">' + window.Crud.escapeHtml(m.description || "") + "</span></td>" +
          "<td>" + window.Crud.formatDate(m.date) + "</td>" +
          "<td>" + window.Crud.escapeHtml(m.garage) + "</td>" +
          "<td><strong>" + window.Crud.formatMoney(m.cout) + "</strong></td>" +
          "<td>" + window.Crud.getStatusBadge(m.statut) + "</td>" +
          '<td class="table-actions">' +
          '  <button type="button" class="btn btn-secondary btn-sm" data-edit="' + m.id + '">Modifier</button>' +
          '  <button type="button" class="btn btn-danger btn-sm" data-delete="' + m.id + '">Suppr.</button>' +
          "</td>" +
          "</tr>"
        );
      }).join("");
    }

    if (window.GraphiquesMarwan) {
      window.GraphiquesMarwan.renderMaintenancesCharts(maintenances, voitures);
    }
  }

  document.getElementById("addMaintBtn").addEventListener("click", function () {
    form.reset();
    document.getElementById("maintenanceId").value = "";
    document.getElementById("maintenanceModalTitle").textContent = "Nouvelle maintenance";
    populateVoitures();
    document.getElementById("mntDate").value = new Date().toISOString().slice(0, 10);
    window.Crud.openModal("maintenanceModal");
  });

  document.getElementById("maintenancesTableBody").addEventListener("click", function (e) {
    const editId = e.target.getAttribute("data-edit");
    const delId = e.target.getAttribute("data-delete");
    if (editId) {
      const m = window.Stockage.getAll("maintenances").find(function (x) { return x.id === editId; });
      if (!m) return;
      document.getElementById("maintenanceId").value = m.id;
      document.getElementById("maintenanceModalTitle").textContent = "Modifier " + m.id;
      populateVoitures(m.voitureId);
      document.getElementById("mntType").value = m.type;
      document.getElementById("mntDate").value = m.date;
      document.getElementById("mntGarage").value = m.garage;
      document.getElementById("mntCout").value = m.cout;
      document.getElementById("mntKilometrage").value = m.kilometrage || 0;
      document.getElementById("mntStatut").value = m.statut;
      document.getElementById("mntDescription").value = m.description || "";
      window.Crud.openModal("maintenanceModal");
    } else if (delId) {
      if (confirm("Supprimer cette intervention ?")) {
        window.Crud.deleteRecord("maintenances", delId);
        render();
        window.Layout.showToast("Maintenance supprimée.", "warning");
      }
    }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const id = document.getElementById("maintenanceId").value;
    const payload = {
      voitureId: document.getElementById("mntVoitureId").value,
      type: document.getElementById("mntType").value,
      date: document.getElementById("mntDate").value,
      garage: document.getElementById("mntGarage").value.trim(),
      cout: Number(document.getElementById("mntCout").value) || 0,
      kilometrage: Number(document.getElementById("mntKilometrage").value) || 0,
      statut: document.getElementById("mntStatut").value,
      description: document.getElementById("mntDescription").value.trim()
    };

    if (id) {
      window.Crud.updateRecord("maintenances", id, payload);
      syncVehicleStatus(payload.voitureId, payload.statut);
      window.Layout.showToast("Maintenance mise à jour.", "success");
    } else {
      window.Crud.createRecord("maintenances", "MNT", payload);
      syncVehicleStatus(payload.voitureId, payload.statut);
      window.Layout.showToast("Maintenance enregistrée.", "success");
    }
    window.Crud.closeModal("maintenanceModal");
    render();
  });

  document.getElementById("exportMaintBtn").addEventListener("click", function () {
    const maintenances = window.Stockage.getAll("maintenances");
    const voitures = window.Stockage.getAll("voitures");
    const rows = maintenances.map(function (m) {
      const voi = voitures.find(function (v) { return v.id === m.voitureId; });
      return [m.id, voi ? voi.marque + " " + voi.modele : m.voitureId, m.type, m.date, m.garage, m.cout, m.statut];
    });
    window.Crud.exportCsv("maintenances.csv", ["ID", "Vehicule", "Type", "Date", "Garage", "Cout_DH", "Statut"], rows);
  });

  searchInput.addEventListener("input", render);
  statusFilter.addEventListener("change", render);
  window.addEventListener("resize", function () {
    if (window.GraphiquesMarwan) {
      window.GraphiquesMarwan.renderMaintenancesCharts(window.Stockage.getAll("maintenances"), window.Stockage.getAll("voitures"));
    }
  });
  window.addEventListener("autofleet:themechange", function () {
    if (window.GraphiquesMarwan) {
      window.GraphiquesMarwan.renderMaintenancesCharts(window.Stockage.getAll("maintenances"), window.Stockage.getAll("voitures"));
    }
  });

  render();
});
