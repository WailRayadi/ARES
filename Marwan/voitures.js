/* ==========================================================================
   voitures.js — CRUD Véhicules & Logos Constructeurs (Espace Marwan)
   ========================================================================== */
/* --- 1. AUTHENTIFICATION & PROFIL UTILISATEUR --- */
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

/* --- 2. MAPPING LOGOS CONSTRUCTEURS --- */
var LOGOS_MARQUES = {
  audi: "https://upload.wikimedia.org/wikipedia/commons/9/92/Audi-Logo_2016.svg",
  byd: "https://upload.wikimedia.org/wikipedia/commons/e/e2/BYD_Auto_2022_logo.svg",
  bmw: "logos/bmw.png",
  citroen: "logos/citroen.png",
  "citroën": "logos/citroen.png",
  dacia: "logos/dacia.png",
  fiat: "logos/fiat.png",
  ford: "logos/ford.png",
  hyundai: "logos/hyundai.png",
  kia: "logos/kia.png",
  "land rover": "https://pngimg.com/uploads/land_rover/land_rover_PNG79.png",
  mercedes: "logos/mercedes.png",
  "mercedes-benz": "logos/mercedes.png",
  nissan: "logos/nissan.png",
  opel: "logos/opel.png",
  peugeot: "logos/peugeot.png",
  porsche: "https://1000logos.net/wp-content/uploads/2018/02/Porsche-Logo.png",
  "range rover": "https://pngimg.com/uploads/land_rover/land_rover_PNG79.png",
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

/* --- 3. INDICATEURS KPI & FILTRAGE --- */
function afficherKpis(voitures) {
  var dispo = voitures.filter(function (v) { return v.statut === "Disponible"; }).length;
  var louees = voitures.filter(function (v) { return v.statut === "Louée"; }).length;
  var maint = voitures.filter(function (v) { return v.statut === "En maintenance"; }).length;

  var sommePrix = 0;
  for (var i = 0; i < voitures.length; i++) {
    sommePrix += Number(voitures[i].prixJour || 0);
  }
  var prixMoyen = voitures.length > 0 ? Math.round(sommePrix / voitures.length) : 0;

  document.getElementById("voituresKpis").innerHTML =
    '<div class="ares-kpi-card"><div><div class="ares-kpi-label">Total véhicules</div><div class="ares-kpi-value">' + voitures.length + '</div></div><div class="ares-kpi-icon dark"><img class="kpi-img" src="logos/icon-voiture-gratuit.webp" alt="Voitures"></div></div>' +
    '<div class="ares-kpi-card"><div><div class="ares-kpi-label">Disponibles</div><div class="ares-kpi-value">' + dispo + '</div></div><div class="ares-kpi-icon lime"><img class="kpi-img" src="logos/check-verif.png" alt="Disponibles"></div></div>' +
    '<div class="ares-kpi-card"><div><div class="ares-kpi-label">Location / Maint.</div><div class="ares-kpi-value">' + louees + ' / ' + maint + '</div></div><div class="ares-kpi-icon gray"><img class="kpi-img" src="logos/maintenance-icon-12.png" alt="Maintenance"></div></div>' +
    '<div class="ares-kpi-card"><div><div class="ares-kpi-label">Tarif moyen / jour</div><div class="ares-kpi-value">' + window.Crud.formatMoney(prixMoyen) + '</div></div><div class="ares-kpi-icon lime"><img class="kpi-img" src="logos/7500362.png" alt="Tarif"></div></div>';
}

function filtrerVoitures(voitures) {
  var recherche = document.getElementById("searchVoitureInput").value.trim().toLowerCase();
  var statut = document.getElementById("filterVoitureStatus").value;
  var categorie = document.getElementById("filterVoitureCat").value;

  return voitures.filter(function (v) {
    if (statut && v.statut !== statut) return false;
    if (categorie && v.categorie !== categorie) return false;
    if (!recherche) return true;
    var texte = (v.marque + " " + v.modele + " " + v.immatriculation + " " + v.categorie + " " + v.carburant).toLowerCase();
    return texte.indexOf(recherche) !== -1;
  });
}

var voiCurrentPage = 1;

/* --- 4. AFFICHAGE TABLEAU, PAGINATION & DÉTAILS --- */
function afficherTableauVoitures(voitures) {
  var tbody = document.getElementById("voituresTableBody");
  var pageSizeEl = document.getElementById("voiPageSize");
  var pageSize = Number(pageSizeEl ? pageSizeEl.value : 10) || 10;
  var totalPages = Math.max(1, Math.ceil(voitures.length / pageSize));
  if (voiCurrentPage > totalPages) voiCurrentPage = totalPages;
  if (voiCurrentPage < 1) voiCurrentPage = 1;

  var infoEl = document.getElementById("voiPageInfo");
  if (infoEl) infoEl.textContent = "Page " + voiCurrentPage + " / " + totalPages + " (" + voitures.length + " véhicules)";

  if (voitures.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-state">Aucun véhicule trouvé.</td></tr>';
    return;
  }

  var start = (voiCurrentPage - 1) * pageSize;
  var pageItems = voitures.slice(start, start + pageSize);

  tbody.innerHTML = pageItems.map(function (v) {
    var logo = obtenirLogoMarque(v.marque);
    return (
      "<tr>" +
      '<td><div class="car-cell"><div class="car-logo-box"><img class="car-thumb" src="' + logo + '" alt="' + window.Crud.escapeHtml(v.marque) + '" onerror="this.onerror=null;this.src=\'logos/icon-voiture-gratuit.webp\';"></div><div class="car-meta"><strong>' + window.Crud.escapeHtml(v.marque + " " + v.modele) + "</strong><small>Année " + window.Crud.escapeHtml(v.annee) + "</small></div></div></td>" +
      "<td><code>" + window.Crud.escapeHtml(v.immatriculation) + "</code></td>" +
      "<td>" + window.Crud.escapeHtml(v.categorie) + "</td>" +
      "<td>" + window.Crud.escapeHtml(v.carburant) + "</td>" +
      "<td>" + Number(v.kilometrage || 0).toLocaleString("fr-FR") + " km</td>" +
      "<td><strong>" + window.Crud.formatMoney(v.prixJour) + "</strong></td>" +
      "<td>" + window.Crud.getStatusBadge(v.statut) + "</td>" +
      '<td class="table-actions">' +
      '  <button type="button" class="ares-btn ares-btn-light ares-btn-sm" data-detail="' + v.id + '">Détails</button>' +
      '  <button type="button" class="ares-btn ares-btn-light ares-btn-sm" data-edit="' + v.id + '">Modifier</button>' +
      '  <button type="button" class="ares-btn ares-btn-danger ares-btn-sm" data-delete="' + v.id + '">Suppr.</button>' +
      "</td>" +
      "</tr>"
    );
  }).join("");
}

function ouvrirDetailVoiture(id) {
  var v = window.Stockage.getAll("voitures").find(function (item) { return item.id === id; });
  if (!v) return;
  var logo = obtenirLogoMarque(v.marque);
  document.getElementById("voitureDetailTitle").textContent = v.marque + " " + v.modele + " (" + v.id + ")";
  document.getElementById("voitureDetailBody").innerHTML =
    '<div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;padding:10px 12px;border-radius:12px;background:rgba(22,139,255,0.08);border:1px solid rgba(22,139,255,0.22);">' +
    '  <div class="car-logo-box"><img class="car-thumb" src="' + logo + '" alt="' + window.Crud.escapeHtml(v.marque) + '" onerror="this.onerror=null;this.src=\'logos/icon-voiture-gratuit.webp\';"></div>' +
    '  <div><strong style="display:block;font-size:0.98rem;">' + window.Crud.escapeHtml(v.marque + " " + v.modele) + '</strong><small style="opacity:0.75;">' + window.Crud.escapeHtml(v.categorie) + ' • ' + window.Crud.escapeHtml(v.annee) + '</small></div>' +
    '</div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:0.9rem;">' +
    '<div><strong>Immatriculation :</strong> ' + window.Crud.escapeHtml(v.immatriculation) + '</div>' +
    '<div><strong>Année :</strong> ' + window.Crud.escapeHtml(v.annee) + '</div>' +
    '<div><strong>Catégorie :</strong> ' + window.Crud.escapeHtml(v.categorie) + '</div>' +
    '<div><strong>Carburant :</strong> ' + window.Crud.escapeHtml(v.carburant) + '</div>' +
    '<div><strong>Kilométrage :</strong> ' + Number(v.kilometrage || 0).toLocaleString("fr-FR") + ' km</div>' +
    '<div><strong>Tarif / jour :</strong> ' + window.Crud.formatMoney(v.prixJour) + '</div>' +
    '<div><strong>Statut :</strong> ' + window.Crud.getStatusBadge(v.statut) + '</div>' +
    '</div>';
  window.Crud.openModal("voitureDetailModal");
}

function chargerPageVoitures() {
  var voitures = window.Stockage.getAll("voitures");
  afficherKpis(voitures);
  afficherTableauVoitures(filtrerVoitures(voitures));
  if (window.GraphiquesMarwan) {
    window.GraphiquesMarwan.renderVoituresCharts(voitures);
  }
}

/* --- 5. OPÉRATIONS CRUD (AJOUT, MODIFICATION, SUPPRESSION, CSV) --- */
function ouvrirAjoutVoiture() {
  document.getElementById("voitureForm").reset();
  document.getElementById("voitureId").value = "";
  document.getElementById("voitureModalTitle").textContent = "Ajouter un véhicule";
  document.getElementById("voiAnnee").value = "2026";
  window.Crud.openModal("voitureModal");
}

function ouvrirModifVoiture(id) {
  var voitures = window.Stockage.getAll("voitures");
  var v = voitures.find(function (item) { return item.id === id; });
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
}

function supprimerVoiture(id) {
  if (confirm("Supprimer ce véhicule du parc ?")) {
    window.Crud.deleteRecord("voitures", id);
    chargerPageVoitures();
    afficherMessage("Véhicule supprimé.");
  }
}

function enregistrerVoiture(e) {
  e.preventDefault();
  var id = document.getElementById("voitureId").value;
  var donnees = {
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
    window.Crud.updateRecord("voitures", id, donnees);
    afficherMessage("Véhicule mis à jour.");
  } else {
    window.Crud.createRecord("voitures", "VOI", donnees);
    afficherMessage("Véhicule ajouté au parc.");
  }

  window.Crud.closeModal("voitureModal");
  chargerPageVoitures();
}

function exporterVoituresCsv() {
  var voitures = window.Stockage.getAll("voitures");
  var lignes = voitures.map(function (v) {
    return [v.id, v.marque, v.modele, v.annee, v.immatriculation, v.categorie, v.carburant, v.kilometrage, v.prixJour, v.statut];
  });
  window.Crud.exportCsv("voitures.csv", ["ID", "Marque", "Modele", "Annee", "Immatriculation", "Categorie", "Carburant", "Kilometrage", "PrixJour", "Statut"], lignes);
}

document.addEventListener("DOMContentLoaded", function () {
  var user = verifierConnexion();
  if (!user) return;
  afficherUtilisateur(user);

  window.Crud.bindModalClose("voitureModal");
  window.Crud.bindModalClose("voitureDetailModal");

  document.getElementById("addVoitureBtn").addEventListener("click", ouvrirAjoutVoiture);
  document.getElementById("exportVoituresBtn").addEventListener("click", exporterVoituresCsv);
  document.getElementById("voitureForm").addEventListener("submit", enregistrerVoiture);
  document.getElementById("searchVoitureInput").addEventListener("input", function () { voiCurrentPage = 1; chargerPageVoitures(); });
  document.getElementById("filterVoitureStatus").addEventListener("change", function () { voiCurrentPage = 1; chargerPageVoitures(); });
  document.getElementById("filterVoitureCat").addEventListener("change", function () { voiCurrentPage = 1; chargerPageVoitures(); });
  document.getElementById("voiPageSize")?.addEventListener("change", function () { voiCurrentPage = 1; chargerPageVoitures(); });
  document.getElementById("voiPrevPage")?.addEventListener("click", function () { if (voiCurrentPage > 1) { voiCurrentPage--; chargerPageVoitures(); } });
  document.getElementById("voiNextPage")?.addEventListener("click", function () { voiCurrentPage++; chargerPageVoitures(); });

  document.getElementById("logoutRailBtn").addEventListener("click", function () {
    if (window.AutoFleetAuth) window.AutoFleetAuth.logout("../index.html");
  });

  document.getElementById("voituresTableBody").addEventListener("click", function (e) {
    var detailId = e.target.getAttribute("data-detail");
    var editId = e.target.getAttribute("data-edit");
    var delId = e.target.getAttribute("data-delete");
    if (detailId) ouvrirDetailVoiture(detailId);
    if (editId) ouvrirModifVoiture(editId);
    if (delId) supprimerVoiture(delId);
  });

  window.addEventListener("resize", function () {
    if (window.GraphiquesMarwan) {
      window.GraphiquesMarwan.renderVoituresCharts(window.Stockage.getAll("voitures"));
    }
  });

  chargerPageVoitures();
});
