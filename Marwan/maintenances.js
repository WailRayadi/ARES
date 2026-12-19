/* ==========================================================================
   maintenances.js — CRUD Maintenances & Suivi Atelier (Espace Marwan)
   ========================================================================== */
/* --- 1. AUTHENTIFICATION & SYNCHRONISATION FLOTTE --- */
function verifierConnexion() {
  if (window.AutoFleetAuth) {
    var session = window.AutoFleetAuth.getSession();
    if (!session) {
      window.location.replace("../index.html");
      return null;
    }
    return session;
  }
  return { name: "Marwan", role: "Administrateur" };
}

function afficherUtilisateur(user) {
  var nom = user.name || user.username || "Marwan";
  var role = user.role || "Administrateur";
  document.getElementById("currentUserName").textContent = nom;
  document.getElementById("currentUserRole").textContent = role;

  var initiales = nom
    .trim()
    .split(/\s+/)
    .map(function (mot) { return mot[0]; })
    .join("")
    .slice(0, 2)
    .toUpperCase();
  document.getElementById("userAvatar").textContent = initiales || "MA";
}

function afficherMessage(texte) {
  var box = document.createElement("div");
  box.textContent = texte;
  box.style.position = "fixed";
  box.style.bottom = "20px";
  box.style.right = "20px";
  box.style.background = "#111315";
  box.style.color = "#168BFF";
  box.style.padding = "10px 18px";
  box.style.borderRadius = "999px";
  box.style.fontWeight = "700";
  box.style.fontSize = "0.82rem";
  box.style.zIndex = "200";
  document.body.appendChild(box);
  setTimeout(function () {
    box.remove();
  }, 2600);
}

function remplirListeVoitures(selectedId) {
  var voitures = window.Stockage.getAll("voitures");
  document.getElementById("mntVoitureId").innerHTML = voitures.map(function (v) {
    return '<option value="' + v.id + '">' + window.Crud.escapeHtml(v.marque + " " + v.modele + " (" + v.immatriculation + ")") + "</option>";
  }).join("");
  if (selectedId) {
    document.getElementById("mntVoitureId").value = selectedId;
  }
}

function mettreAJourStatutVoiture(voitureId, statutMaint) {
  if (statutMaint === "En cours") {
    window.Crud.updateRecord("voitures", voitureId, { statut: "En maintenance" });
  } else if (statutMaint === "Terminée") {
    var voitures = window.Stockage.getAll("voitures");
    var voiture = voitures.find(function (v) { return v.id === voitureId; });
    if (voiture && voiture.statut === "En maintenance") {
      window.Crud.updateRecord("voitures", voitureId, { statut: "Disponible" });
    }
  }
}

var LOGOS_MARQUES = {
  audi: "logos/audi.png",
  bmw: "logos/bmw.png",
  citroen: "logos/citroen.png",
  "citroën": "logos/citroen.png",
  dacia: "logos/dacia.png",
  fiat: "logos/fiat.png",
  ford: "logos/ford.png",
  hyundai: "logos/hyundai.png",
  kia: "logos/kia.png",
  mercedes: "logos/mercedes.png",
  "mercedes-benz": "logos/mercedes.png",
  nissan: "logos/nissan.png",
  opel: "logos/opel.png",
  peugeot: "logos/peugeot.png",
  renault: "logos/renault.png",
  seat: "logos/seat.png",
  skoda: "logos/skoda.png",
  "škoda": "logos/skoda.png",
  toyota: "logos/toyota.png",
  volkswagen: "logos/volkswagen.png",
  vw: "logos/volkswagen.png"
};

function obtenirLogoMarque(marque) {
  var texte = String(marque || "").trim().toLowerCase();
  if (LOGOS_MARQUES[texte]) {
    return LOGOS_MARQUES[texte];
  }
  var cles = Object.keys(LOGOS_MARQUES);
  for (var i = 0; i < cles.length; i++) {
    if (texte.indexOf(cles[i]) !== -1) {
      return LOGOS_MARQUES[cles[i]];
    }
  }
  return "logos/icon-voiture-gratuit.webp";
}

/* --- 2. KPIs ATELIER, FILTRES & TABLEAU DYNAMIQUE --- */
function afficherKpisMaint(maintenances) {
  var coutTotal = 0;
  for (var i = 0; i < maintenances.length; i++) {
    coutTotal += Number(maintenances[i].cout || 0);
  }
  var enCours = maintenances.filter(function (m) { return m.statut === "En cours"; }).length;
  var planifiees = maintenances.filter(function (m) { return m.statut === "Planifiée"; }).length;

  document.getElementById("maintenancesKpis").innerHTML =
    '<div class="ares-kpi-card"><div><div class="ares-kpi-label">Total interventions</div><div class="ares-kpi-value">' + maintenances.length + '</div></div><div class="ares-kpi-icon dark"><img class="kpi-img" src="logos/maintenance-icon-12.png" alt="Interventions"></div></div>' +
    '<div class="ares-kpi-card"><div><div class="ares-kpi-label">En cours / Planifiées</div><div class="ares-kpi-value">' + enCours + ' / ' + planifiees + '</div></div><div class="ares-kpi-icon lime"><img class="kpi-img" src="logos/Google_Calendar_icon_(2020).svg.webp" alt="Planifiées"></div></div>' +
    '<div class="ares-kpi-card"><div><div class="ares-kpi-label">Budget maintenance</div><div class="ares-kpi-value">' + window.Crud.formatMoney(coutTotal) + '</div></div><div class="ares-kpi-icon gray"><img class="kpi-img" src="logos/7500362.png" alt="Budget"></div></div>';
}

function filtrerMaintenances(maintenances, voitures) {
  var recherche = document.getElementById("searchMaintInput").value.trim().toLowerCase();
  var statut = document.getElementById("filterMaintStatus").value;

  return maintenances.filter(function (m) {
    if (statut && m.statut !== statut) return false;
    if (!recherche) return true;
    var voi = voitures.find(function (v) { return v.id === m.voitureId; });
    var nomVoiture = voi ? voi.marque + " " + voi.modele : "";
    var texte = (m.id + " " + m.type + " " + m.garage + " " + (m.description || "") + " " + nomVoiture).toLowerCase();
    return texte.indexOf(recherche) !== -1;
  });
}

var mntCurrentPage = 1;

function afficherTableauMaint(maintenances, voitures) {
  var tbody = document.getElementById("maintenancesTableBody");
  var pageSizeEl = document.getElementById("mntPageSize");
  var pageSize = Number(pageSizeEl ? pageSizeEl.value : 10) || 10;
  var totalPages = Math.max(1, Math.ceil(maintenances.length / pageSize));
  if (mntCurrentPage > totalPages) mntCurrentPage = totalPages;
  if (mntCurrentPage < 1) mntCurrentPage = 1;

  var infoEl = document.getElementById("mntPageInfo");
  if (infoEl) infoEl.textContent = "Page " + mntCurrentPage + " / " + totalPages + " (" + maintenances.length + " interventions)";

  if (maintenances.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-state">Aucune maintenance trouvée.</td></tr>';
    return;
  }

  var start = (mntCurrentPage - 1) * pageSize;
  var pageItems = maintenances.slice(start, start + pageSize);

  tbody.innerHTML = pageItems.map(function (m) {
    var voi = voitures.find(function (v) { return v.id === m.voitureId; });
    var nomVoiture = voi ? voi.marque + " " + voi.modele : m.voitureId;
    var logo = obtenirLogoMarque(voi ? voi.marque : "");
    return (
      "<tr>" +
      "<td><strong>" + window.Crud.escapeHtml(m.id) + "</strong></td>" +
      '<td><div class="car-cell"><div class="car-logo-box"><img class="car-thumb" src="' + logo + '" alt="Marque"></div><span>' + window.Crud.escapeHtml(nomVoiture) + "</span></div></td>" +
      "<td><strong>" + window.Crud.escapeHtml(m.type) + '</strong><span class="maint-desc">' + window.Crud.escapeHtml(m.description || "") + "</span></td>" +
      "<td>" + window.Crud.formatDate(m.date) + "</td>" +
      "<td>" + window.Crud.escapeHtml(m.garage) + "</td>" +
      "<td><strong>" + window.Crud.formatMoney(m.cout) + "</strong></td>" +
      "<td>" + window.Crud.getStatusBadge(m.statut) + "</td>" +
      '<td class="table-actions">' +
      '  <button type="button" class="ares-btn ares-btn-light ares-btn-sm" data-detail="' + m.id + '">Détails</button>' +
      '  <button type="button" class="ares-btn ares-btn-light ares-btn-sm" data-edit="' + m.id + '">Modifier</button>' +
      '  <button type="button" class="ares-btn ares-btn-danger ares-btn-sm" data-delete="' + m.id + '">Suppr.</button>' +
      "</td>" +
      "</tr>"
    );
  }).join("");
}

function ouvrirDetailMaint(id) {
  var m = window.Stockage.getAll("maintenances").find(function (item) { return item.id === id; });
  if (!m) return;
  var voi = window.Stockage.getAll("voitures").find(function (v) { return v.id === m.voitureId; });
  document.getElementById("maintenanceDetailTitle").textContent = "Intervention " + m.id + " • " + m.type;
  document.getElementById("maintenanceDetailBody").innerHTML =
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:0.9rem;">' +
    '<div><strong>Véhicule :</strong> ' + window.Crud.escapeHtml(voi ? voi.marque + " " + voi.modele : m.voitureId) + '</div>' +
    '<div><strong>Date :</strong> ' + window.Crud.formatDate(m.date) + '</div>' +
    '<div><strong>Garage :</strong> ' + window.Crud.escapeHtml(m.garage) + '</div>' +
    '<div><strong>Coût :</strong> ' + window.Crud.formatMoney(m.cout) + '</div>' +
    '<div><strong>Kilométrage :</strong> ' + Number(m.kilometrage || 0).toLocaleString("fr-FR") + ' km</div>' +
    '<div><strong>Statut :</strong> ' + window.Crud.getStatusBadge(m.statut) + '</div>' +
    '<div style="grid-column:1/-1;"><strong>Description :</strong> ' + window.Crud.escapeHtml(m.description || "—") + '</div>' +
    '</div>';
  window.Crud.openModal("maintenanceDetailModal");
}

function chargerPageMaintenances() {
  var maintenances = window.Stockage.getAll("maintenances");
  var voitures = window.Stockage.getAll("voitures");
  afficherKpisMaint(maintenances);
  afficherTableauMaint(filtrerMaintenances(maintenances, voitures), voitures);
  if (window.GraphiquesMarwan) {
    window.GraphiquesMarwan.renderMaintenancesCharts(maintenances);
  }
}

/* --- 3. OPÉRATIONS CRUD (AJOUT, MODIFICATION, SUPPRESSION, CSV) --- */
function ouvrirAjoutMaint() {
  document.getElementById("maintenanceForm").reset();
  document.getElementById("maintenanceId").value = "";
  document.getElementById("maintenanceModalTitle").textContent = "Nouvelle maintenance";
  remplirListeVoitures();
  document.getElementById("mntDate").value = new Date().toISOString().slice(0, 10);
  window.Crud.openModal("maintenanceModal");
}

function ouvrirModifMaint(id) {
  var maintenances = window.Stockage.getAll("maintenances");
  var m = maintenances.find(function (item) { return item.id === id; });
  if (!m) return;

  document.getElementById("maintenanceId").value = m.id;
  document.getElementById("maintenanceModalTitle").textContent = "Modifier " + m.id;
  remplirListeVoitures(m.voitureId);
  document.getElementById("mntType").value = m.type;
  document.getElementById("mntDate").value = m.date;
  document.getElementById("mntGarage").value = m.garage;
  document.getElementById("mntCout").value = m.cout;
  document.getElementById("mntKilometrage").value = m.kilometrage || 0;
  document.getElementById("mntStatut").value = m.statut;
  document.getElementById("mntDescription").value = m.description || "";
  window.Crud.openModal("maintenanceModal");
}

function supprimerMaint(id) {
  if (confirm("Supprimer cette intervention ?")) {
    window.Crud.deleteRecord("maintenances", id);
    chargerPageMaintenances();
    afficherMessage("Maintenance supprimée.");
  }
}

function enregistrerMaint(e) {
  e.preventDefault();
  var id = document.getElementById("maintenanceId").value;
  var donnees = {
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
    window.Crud.updateRecord("maintenances", id, donnees);
    afficherMessage("Maintenance mise à jour.");
  } else {
    window.Crud.createRecord("maintenances", "MNT", donnees);
    afficherMessage("Maintenance enregistrée.");
  }

  mettreAJourStatutVoiture(donnees.voitureId, donnees.statut);
  window.Crud.closeModal("maintenanceModal");
  chargerPageMaintenances();
}

function exporterMaintCsv() {
  var maintenances = window.Stockage.getAll("maintenances");
  var voitures = window.Stockage.getAll("voitures");
  var lignes = maintenances.map(function (m) {
    var voi = voitures.find(function (v) { return v.id === m.voitureId; });
    return [m.id, voi ? voi.marque + " " + voi.modele : m.voitureId, m.type, m.date, m.garage, m.cout, m.statut];
  });
  window.Crud.exportCsv("maintenances.csv", ["ID", "Vehicule", "Type", "Date", "Garage", "Cout_DH", "Statut"], lignes);
}

document.addEventListener("DOMContentLoaded", function () {
  var user = verifierConnexion();
  if (!user) return;
  afficherUtilisateur(user);

  window.Crud.bindModalClose("maintenanceModal");
  window.Crud.bindModalClose("maintenanceDetailModal");

  document.getElementById("addMaintBtn").addEventListener("click", ouvrirAjoutMaint);
  document.getElementById("exportMaintBtn").addEventListener("click", exporterMaintCsv);
  document.getElementById("maintenanceForm").addEventListener("submit", enregistrerMaint);
  document.getElementById("searchMaintInput").addEventListener("input", function () { mntCurrentPage = 1; chargerPageMaintenances(); });
  document.getElementById("filterMaintStatus").addEventListener("change", function () { mntCurrentPage = 1; chargerPageMaintenances(); });
  document.getElementById("mntPageSize")?.addEventListener("change", function () { mntCurrentPage = 1; chargerPageMaintenances(); });
  document.getElementById("mntPrevPage")?.addEventListener("click", function () { if (mntCurrentPage > 1) { mntCurrentPage--; chargerPageMaintenances(); } });
  document.getElementById("mntNextPage")?.addEventListener("click", function () { mntCurrentPage++; chargerPageMaintenances(); });

  document.getElementById("logoutRailBtn").addEventListener("click", function () {
    if (window.AutoFleetAuth) window.AutoFleetAuth.logout("../index.html");
  });

  document.getElementById("maintenancesTableBody").addEventListener("click", function (e) {
    var detailId = e.target.getAttribute("data-detail");
    var editId = e.target.getAttribute("data-edit");
    var delId = e.target.getAttribute("data-delete");
    if (detailId) ouvrirDetailMaint(detailId);
    if (editId) ouvrirModifMaint(editId);
    if (delId) supprimerMaint(delId);
  });

  window.addEventListener("resize", function () {
    if (window.GraphiquesMarwan) {
      window.GraphiquesMarwan.renderMaintenancesCharts(window.Stockage.getAll("maintenances"));
    }
  });

  chargerPageMaintenances();
});
