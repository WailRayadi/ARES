/* ==========================================================================
   locations.js — Gestion CRUD des locations (Wail)
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  const user = window.Layout.render({
    basePrefix: "../",
    activePage: "locations",
    pageTitle: "Gestion des Locations"
  });
  if (!user) return;

  window.Crud.bindModalClose("locationModal");

  const searchInput = document.getElementById("searchLocationInput");
  const statusFilter = document.getElementById("filterLocationStatus");
  const form = document.getElementById("locationForm");

  function getRefs() {
    return {
      locations: window.Stockage.getAll("locations"),
      clients: window.Stockage.getAll("clients"),
      voitures: window.Stockage.getAll("voitures"),
      chauffeurs: window.Stockage.getAll("chauffeurs")
    };
  }

  function populateSelects(selectedClient, selectedVoiture, selectedChauffeur) {
    const refs = getRefs();
    document.getElementById("locClientId").innerHTML = refs.clients.map(function (c) {
      return '<option value="' + c.id + '">' + window.Crud.escapeHtml(c.prenom + " " + c.nom + " (" + c.ville + ")") + "</option>";
    }).join("");

    document.getElementById("locVoitureId").innerHTML = refs.voitures.map(function (v) {
      return '<option value="' + v.id + '">' + window.Crud.escapeHtml(v.marque + " " + v.modele + " — " + v.prixJour + " DH/j (" + v.statut + ")") + "</option>";
    }).join("");

    document.getElementById("locChauffeurId").innerHTML =
      '<option value="">Sans chauffeur</option>' +
      refs.chauffeurs.map(function (ch) {
        return '<option value="' + ch.id + '">' + window.Crud.escapeHtml(ch.prenom + " " + ch.nom + " — +" + ch.tarifJour + " DH/j") + "</option>";
      }).join("");

    if (selectedClient) document.getElementById("locClientId").value = selectedClient;
    if (selectedVoiture) document.getElementById("locVoitureId").value = selectedVoiture;
    if (selectedChauffeur !== undefined) document.getElementById("locChauffeurId").value = selectedChauffeur;
  }

  function recalculateTotal() {
    const refs = getRefs();
    const voitureId = document.getElementById("locVoitureId").value;
    const chauffeurId = document.getElementById("locChauffeurId").value;
    const start = document.getElementById("locDateDebut").value;
    const end = document.getElementById("locDateFin").value;

    const days = start && end ? window.Crud.daysBetween(start, end) : 1;
    const voiture = refs.voitures.find(function (v) { return v.id === voitureId; });
    const chauffeur = refs.chauffeurs.find(function (ch) { return ch.id === chauffeurId; });
    const dailyRate = (voiture ? Number(voiture.prixJour) : 0) + (chauffeur ? Number(chauffeur.tarifJour) : 0);
    const total = days * dailyRate;

    document.getElementById("locDaysCount").textContent = String(days);
    document.getElementById("locTotalPreview").textContent = window.Crud.formatMoney(total);
    document.getElementById("locMontantTotal").value = String(total);
  }

  ["locVoitureId", "locChauffeurId", "locDateDebut", "locDateFin"].forEach(function (id) {
    document.getElementById(id).addEventListener("change", recalculateTotal);
  });

  function syncFleetAndDriverStatus(voitureId, chauffeurId, locationStatus) {
    if (locationStatus === "En cours") {
      window.Crud.updateRecord("voitures", voitureId, { statut: "Louée" });
      if (chauffeurId) window.Crud.updateRecord("chauffeurs", chauffeurId, { statut: "En mission" });
    } else if (locationStatus === "Terminée" || locationStatus === "Annulée") {
      window.Crud.updateRecord("voitures", voitureId, { statut: "Disponible" });
      if (chauffeurId) window.Crud.updateRecord("chauffeurs", chauffeurId, { statut: "Disponible" });
    }
  }

  function renderTable() {
    const refs = getRefs();
    const q = searchInput.value.trim().toLowerCase();
    const st = statusFilter.value;

    const totalRevenue = refs.locations
      .filter(function (l) { return l.statut !== "Annulée"; })
      .reduce(function (s, l) { return s + Number(l.montantTotal || 0); }, 0);
    const enCours = refs.locations.filter(function (l) { return l.statut === "En cours"; }).length;
    const reservees = refs.locations.filter(function (l) { return l.statut === "Réservée"; }).length;

    document.getElementById("locationsKpis").innerHTML =
      '<div class="kpi-card"><div><div class="kpi-label">Total locations</div><div class="kpi-value">' + refs.locations.length + '</div></div><div class="kpi-icon blue">🔑</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">En cours</div><div class="kpi-value">' + enCours + '</div></div><div class="kpi-icon cyan">🚘</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">Réservées</div><div class="kpi-value">' + reservees + '</div></div><div class="kpi-icon amber">📅</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">Volume contrats</div><div class="kpi-value">' + window.Crud.formatMoney(totalRevenue) + '</div></div><div class="kpi-icon green">💵</div></div>';

    const filtered = refs.locations.filter(function (loc) {
      if (st && loc.statut !== st) return false;
      if (!q) return true;
      const cli = refs.clients.find(function (c) { return c.id === loc.clientId; });
      const voi = refs.voitures.find(function (v) { return v.id === loc.voitureId; });
      const haystack = [
        loc.id,
        cli ? cli.prenom + " " + cli.nom : "",
        voi ? voi.marque + " " + voi.modele + " " + voi.immatriculation : "",
        loc.statut
      ].join(" ").toLowerCase();
      return haystack.indexOf(q) !== -1;
    });

    const tbody = document.getElementById("locationsTableBody");
    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty-state">Aucune location trouvée.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(function (loc) {
      const cli = refs.clients.find(function (c) { return c.id === loc.clientId; });
      const voi = refs.voitures.find(function (v) { return v.id === loc.voitureId; });
      const chf = refs.chauffeurs.find(function (ch) { return ch.id === loc.chauffeurId; });
      return (
        "<tr>" +
        "<td><strong>" + window.Crud.escapeHtml(loc.id) + "</strong></td>" +
        "<td>" + window.Crud.escapeHtml(cli ? cli.prenom + " " + cli.nom : loc.clientId) + "</td>" +
        "<td>" + window.Crud.escapeHtml(voi ? voi.marque + " " + voi.modele : loc.voitureId) + "</td>" +
        "<td>" + window.Crud.escapeHtml(chf ? chf.prenom + " " + chf.nom : "—") + "</td>" +
        "<td>" + window.Crud.formatDate(loc.dateDebut) + " → " + window.Crud.formatDate(loc.dateFin) + "</td>" +
        "<td><strong>" + window.Crud.formatMoney(loc.montantTotal) + "</strong></td>" +
        "<td>" + window.Crud.getStatusBadge(loc.statut) + "</td>" +
        '<td class="table-actions">' +
        '  <button type="button" class="btn btn-secondary btn-sm" data-edit="' + loc.id + '">Modifier</button>' +
        '  <button type="button" class="btn btn-danger btn-sm" data-delete="' + loc.id + '">Suppr.</button>' +
        "</td>" +
        "</tr>"
      );
    }).join("");
  }

  document.getElementById("addLocationBtn").addEventListener("click", function () {
    form.reset();
    document.getElementById("locationId").value = "";
    document.getElementById("locationModalTitle").textContent = "Nouvelle location";
    document.getElementById("autoInvoiceWrap").style.display = "block";
    populateSelects();
    const today = new Date().toISOString().slice(0, 10);
    const tomorrow = new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10);
    document.getElementById("locDateDebut").value = today;
    document.getElementById("locDateFin").value = tomorrow;
    recalculateTotal();
    window.Crud.openModal("locationModal");
  });

  document.getElementById("locationsTableBody").addEventListener("click", function (e) {
    const editId = e.target.getAttribute("data-edit");
    const delId = e.target.getAttribute("data-delete");
    if (editId) {
      const loc = window.Stockage.getAll("locations").find(function (l) { return l.id === editId; });
      if (!loc) return;
      document.getElementById("locationId").value = loc.id;
      document.getElementById("locationModalTitle").textContent = "Modifier la location " + loc.id;
      document.getElementById("autoInvoiceWrap").style.display = "none";
      populateSelects(loc.clientId, loc.voitureId, loc.chauffeurId || "");
      document.getElementById("locStatut").value = loc.statut;
      document.getElementById("locDateDebut").value = loc.dateDebut;
      document.getElementById("locDateFin").value = loc.dateFin;
      document.getElementById("locNotes").value = loc.notes || "";
      recalculateTotal();
      window.Crud.openModal("locationModal");
    } else if (delId) {
      if (confirm("Supprimer la location " + delId + " ?")) {
        window.Crud.deleteRecord("locations", delId);
        renderTable();
        window.Layout.showToast("Location supprimée.", "warning");
      }
    }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const id = document.getElementById("locationId").value;
    const payload = {
      clientId: document.getElementById("locClientId").value,
      voitureId: document.getElementById("locVoitureId").value,
      chauffeurId: document.getElementById("locChauffeurId").value,
      statut: document.getElementById("locStatut").value,
      dateDebut: document.getElementById("locDateDebut").value,
      dateFin: document.getElementById("locDateFin").value,
      montantTotal: Number(document.getElementById("locMontantTotal").value) || 0,
      notes: document.getElementById("locNotes").value.trim()
    };

    if (payload.dateFin < payload.dateDebut) {
      window.Layout.showToast("La date de fin doit être postérieure à la date de début.", "error");
      return;
    }

    if (id) {
      window.Crud.updateRecord("locations", id, payload);
      syncFleetAndDriverStatus(payload.voitureId, payload.chauffeurId, payload.statut);
      window.Layout.showToast("Location mise à jour.", "success");
    } else {
      const created = window.Crud.createRecord("locations", "LOC", payload);
      syncFleetAndDriverStatus(payload.voitureId, payload.chauffeurId, payload.statut);
      if (document.getElementById("locAutoInvoice").checked && payload.statut !== "Annulée") {
        const ht = payload.montantTotal;
        const tva = Math.round(ht * 0.2 * 100) / 100;
        const facList = window.Stockage.getAll("factures");
        const num = "FAC-2026-" + String(facList.length + 1).padStart(3, "0");
        window.Crud.createRecord("factures", "FAC", {
          numero: num,
          locationId: created.id,
          clientId: payload.clientId,
          dateEmission: new Date().toISOString().slice(0, 10),
          montantHT: ht,
          tva: tva,
          montantTTC: ht + tva,
          statut: "En attente"
        });
      }
      window.Layout.showToast("Location créée avec succès.", "success");
    }

    window.Crud.closeModal("locationModal");
    renderTable();
  });

  document.getElementById("exportLocationsBtn").addEventListener("click", function () {
    const refs = getRefs();
    const rows = refs.locations.map(function (l) {
      const cli = refs.clients.find(function (c) { return c.id === l.clientId; });
      const voi = refs.voitures.find(function (v) { return v.id === l.voitureId; });
      return [
        l.id,
        cli ? cli.prenom + " " + cli.nom : l.clientId,
        voi ? voi.marque + " " + voi.modele : l.voitureId,
        l.dateDebut,
        l.dateFin,
        l.montantTotal,
        l.statut
      ];
    });
    window.Crud.exportCsv("locations.csv", ["Ref", "Client", "Vehicule", "Debut", "Fin", "Montant_DH", "Statut"], rows);
  });

  searchInput.addEventListener("input", renderTable);
  statusFilter.addEventListener("change", renderTable);
  renderTable();
});
