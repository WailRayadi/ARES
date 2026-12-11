/* ==========================================================================
   voitures.js — Gestion CRUD du parc automobile (Marwan)
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  const user = window.Layout.render({
    basePrefix: "../",
    activePage: "voitures",
    pageTitle: "Gestion des Voitures"
  });
  if (!user) return;

  window.Crud.bindModalClose("voitureModal");

  const searchInput = document.getElementById("searchVoitureInput");
  const statusFilter = document.getElementById("filterVoitureStatus");
  const catFilter = document.getElementById("filterVoitureCat");
  const form = document.getElementById("voitureForm");

  function render() {
    const voitures = window.Stockage.getAll("voitures");
    const q = searchInput.value.trim().toLowerCase();
    const st = statusFilter.value;
    const cat = catFilter.value;

    const dispo = voitures.filter(function (v) { return v.statut === "Disponible"; }).length;
    const louees = voitures.filter(function (v) { return v.statut === "Louée"; }).length;
    const maint = voitures.filter(function (v) { return v.statut === "En maintenance"; }).length;
    const avgPrice = voitures.length
      ? Math.round(voitures.reduce(function (s, v) { return s + Number(v.prixJour || 0); }, 0) / voitures.length)
      : 0;

    document.getElementById("voituresKpis").innerHTML =
      '<div class="kpi-card"><div><div class="kpi-label">Total véhicules</div><div class="kpi-value">' + voitures.length + '</div></div><div class="kpi-icon blue">🚗</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">Disponibles</div><div class="kpi-value">' + dispo + '</div></div><div class="kpi-icon green">✅</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">En location / Maint.</div><div class="kpi-value">' + louees + ' / ' + maint + '</div></div><div class="kpi-icon amber">🔧</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">Tarif moyen / jour</div><div class="kpi-value">' + window.Crud.formatMoney(avgPrice) + '</div></div><div class="kpi-icon cyan">🏷️</div></div>';

    const filtered = voitures.filter(function (v) {
      if (st && v.statut !== st) return false;
      if (cat && v.categorie !== cat) return false;
      if (!q) return true;
      return [v.marque, v.modele, v.immatriculation, v.categorie, v.carburant].join(" ").toLowerCase().indexOf(q) !== -1;
    });

    const tbody = document.getElementById("voituresTableBody");
    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty-state">Aucun véhicule trouvé.</td></tr>';
    } else {
      tbody.innerHTML = filtered.map(function (v) {
        return (
          "<tr>" +
          '<td><div class="car-cell"><img class="car-thumb" src="../Wail/assets/car-placeholder.svg" alt="Voiture"><div class="car-meta"><strong>' + window.Crud.escapeHtml(v.marque + " " + v.modele) + "</strong><small>Année " + window.Crud.escapeHtml(v.annee) + "</small></div></div></td>" +
          "<td><code>" + window.Crud.escapeHtml(v.immatriculation) + "</code></td>" +
          "<td>" + window.Crud.escapeHtml(v.categorie) + "</td>" +
          "<td>" + window.Crud.escapeHtml(v.carburant) + "</td>" +
          "<td>" + Number(v.kilometrage || 0).toLocaleString("fr-FR") + " km</td>" +
          "<td><strong>" + window.Crud.formatMoney(v.prixJour) + "</strong></td>" +
          "<td>" + window.Crud.getStatusBadge(v.statut) + "</td>" +
          '<td class="table-actions">' +
          '  <button type="button" class="btn btn-secondary btn-sm" data-edit="' + v.id + '">Modifier</button>' +
          '  <button type="button" class="btn btn-danger btn-sm" data-delete="' + v.id + '">Suppr.</button>' +
          "</td>" +
          "</tr>"
        );
      }).join("");
    }

    if (window.GraphiquesMarwan) {
      window.GraphiquesMarwan.renderVoituresCharts(voitures);
    }
  }

  document.getElementById("addVoitureBtn").addEventListener("click", function () {
    form.reset();
    document.getElementById("voitureId").value = "";
    document.getElementById("voitureModalTitle").textContent = "Ajouter un véhicule";
    document.getElementById("voiAnnee").value = "2024";
    window.Crud.openModal("voitureModal");
  });

  document.getElementById("voituresTableBody").addEventListener("click", function (e) {
    const editId = e.target.getAttribute("data-edit");
    const delId = e.target.getAttribute("data-delete");
    if (editId) {
      const v = window.Stockage.getAll("voitures").find(function (x) { return x.id === editId; });
      if (!v) return;
      document.getElementById("voitureId").value = v.id;
      document.getElementById("voitureModalTitle").textContent = "Modifier " + v.marque + " " + v.modele;
      document.getElementById("voiMarque").value = v.marque;
      document.getElementById("voiModele").value = v.modele;
      document.getElementById("voiAnnee").value = v.annee;
      document.getElementById("voiMatricule").value = v.immatriculation;
      document.getElementById("voiCategorie").value = v.categorie;
      document.getElementById("voiCarburant").value = v.carburant;
      document.getElementById("voiPrixJour").value = v.prixJour;
      document.getElementById("voiKilometrage").value = v.kilometrage;
      document.getElementById("voiStatut").value = v.statut;
      window.Crud.openModal("voitureModal");
    } else if (delId) {
      if (confirm("Supprimer ce véhicule du parc ?")) {
        window.Crud.deleteRecord("voitures", delId);
        render();
        window.Layout.showToast("Véhicule supprimé.", "warning");
      }
    }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const id = document.getElementById("voitureId").value;
    const payload = {
      marque: document.getElementById("voiMarque").value.trim(),
      modele: document.getElementById("voiModele").value.trim(),
      annee: Number(document.getElementById("voiAnnee").value),
      immatriculation: document.getElementById("voiMatricule").value.trim(),
      categorie: document.getElementById("voiCategorie").value,
      carburant: document.getElementById("voiCarburant").value,
      prixJour: Number(document.getElementById("voiPrixJour").value),
      kilometrage: Number(document.getElementById("voiKilometrage").value),
      statut: document.getElementById("voiStatut").value
    };

    if (id) {
      window.Crud.updateRecord("voitures", id, payload);
      window.Layout.showToast("Véhicule mis à jour.", "success");
    } else {
      window.Crud.createRecord("voitures", "VOI", payload);
      window.Layout.showToast("Véhicule ajouté au parc.", "success");
    }
    window.Crud.closeModal("voitureModal");
    render();
  });

  document.getElementById("exportVoituresBtn").addEventListener("click", function () {
    const voitures = window.Stockage.getAll("voitures");
    const rows = voitures.map(function (v) {
      return [v.id, v.marque, v.modele, v.annee, v.immatriculation, v.categorie, v.carburant, v.kilometrage, v.prixJour, v.statut];
    });
    window.Crud.exportCsv("voitures.csv", ["ID", "Marque", "Modele", "Annee", "Immatriculation", "Categorie", "Carburant", "Kilometrage", "PrixJour", "Statut"], rows);
  });

  searchInput.addEventListener("input", render);
  statusFilter.addEventListener("change", render);
  catFilter.addEventListener("change", render);
  window.addEventListener("resize", function () {
    if (window.GraphiquesMarwan) window.GraphiquesMarwan.renderVoituresCharts(window.Stockage.getAll("voitures"));
  });
  window.addEventListener("autofleet:themechange", function () {
    if (window.GraphiquesMarwan) window.GraphiquesMarwan.renderVoituresCharts(window.Stockage.getAll("voitures"));
  });

  render();
});
