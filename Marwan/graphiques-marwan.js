function preparerCanvas(canvas) {
  if (!canvas || !canvas.parentElement) return null;
  var width = Math.max(200, Math.floor(canvas.parentElement.clientWidth));
  var height = Math.max(200, Math.floor(canvas.parentElement.clientHeight));
  var dpr = window.devicePixelRatio || 1;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  var ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx: ctx, width: width, height: height };
}

function dessinerBarres(canvasId, labels, valeurs, couleurs, suffixe) {
  var canvas = document.getElementById(canvasId);
  var info = preparerCanvas(canvas);
  if (!info) return;

  var ctx = info.ctx;
  var w = info.width;
  var h = info.height;
  ctx.clearRect(0, 0, w, h);

  var maxVal = Math.max.apply(null, valeurs.concat([2]));
  var padTop = 24;
  var padBottom = 38;
  var padLeft = suffixe ? 64 : 36;
  var padRight = 16;
  var plotW = w - padLeft - padRight;
  var plotH = h - padTop - padBottom;

  ctx.strokeStyle = "rgba(17, 19, 21, 0.08)";
  ctx.fillStyle = "#6c737b";
  ctx.font = "11px Plus Jakarta Sans, sans-serif";

  for (var i = 0; i <= 4; i++) {
    var y = padTop + (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(w - padRight, y);
    ctx.stroke();

    if (suffixe) {
      ctx.textAlign = "right";
      ctx.fillText(Math.round(maxVal * (1 - i / 4)) + suffixe, padLeft - 8, y + 4);
    }
  }

  if (labels.length === 0) return;

  var slotW = plotW / labels.length;
  var barW = Math.min(48, slotW * 0.56);

  for (var j = 0; j < labels.length; j++) {
    var val = valeurs[j];
    var barH = (val / maxVal) * plotH;
    var x = padLeft + j * slotW + (slotW - barW) / 2;
    var yBar = padTop + plotH - barH;

    ctx.fillStyle = couleurs[j % couleurs.length];
    ctx.beginPath();
    ctx.roundRect(x, yBar, barW, barH, [8, 8, 0, 0]);
    ctx.fill();

    ctx.fillStyle = "#111315";
    ctx.textAlign = "center";
    var texte = labels[j].length > 12 ? labels[j].slice(0, 11) + "…" : labels[j];
    ctx.font = "600 11px Plus Jakarta Sans, sans-serif";
    ctx.fillText(texte, x + barW / 2, h - 12);

    ctx.font = "700 11px Plus Jakarta Sans, sans-serif";
    ctx.fillText(val + (suffixe || ""), x + barW / 2, Math.max(14, yBar - 6));
  }
}

function dessinerDonut(canvasId, elements, totalTexte) {
  var canvas = document.getElementById(canvasId);
  var info = preparerCanvas(canvas);
  if (!info) return;

  var ctx = info.ctx;
  var w = info.width;
  var h = info.height;
  ctx.clearRect(0, 0, w, h);

  var total = 0;
  for (var i = 0; i < elements.length; i++) {
    total += elements[i].valeur;
  }
  if (total === 0) total = 1;

  var cx = Math.min(w * 0.34, 128);
  var cy = h / 2;
  var radius = Math.min(cx - 16, cy - 16, 84);
  var angleDebut = -Math.PI / 2;

  for (var j = 0; j < elements.length; j++) {
    var part = (elements[j].valeur / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angleDebut, angleDebut + part);
    ctx.closePath();
    ctx.fillStyle = elements[j].couleur;
    ctx.fill();
    angleDebut += part;
  }

  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.56, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  ctx.fillStyle = "#111315";
  ctx.textAlign = "center";
  ctx.font = "800 18px Plus Jakarta Sans, sans-serif";
  ctx.fillText(String(totalTexte), cx, cy + 6);

  var legendX = cx + radius + 24;
  for (var k = 0; k < elements.length; k++) {
    var ly = cy - 42 + k * 28;
    ctx.fillStyle = elements[k].couleur;
    ctx.beginPath();
    ctx.roundRect(legendX, ly - 10, 14, 14, 4);
    ctx.fill();

    ctx.fillStyle = "#111315";
    ctx.textAlign = "left";
    ctx.font = "600 13px Plus Jakarta Sans, sans-serif";
    ctx.fillText(elements[k].label + " (" + elements[k].valeur + ")", legendX + 22, ly + 2);
  }
}

function dessinerBarresHorizontales(canvasId, elements) {
  var canvas = document.getElementById(canvasId);
  var info = preparerCanvas(canvas);
  if (!info) return;

  var ctx = info.ctx;
  var w = info.width;
  var h = info.height;
  ctx.clearRect(0, 0, w, h);

  var maxVal = 1;
  for (var i = 0; i < elements.length; i++) {
    if (elements[i].valeur > maxVal) maxVal = elements[i].valeur;
  }

  var padLeft = 100;
  var padRight = 40;
  var zoneW = w - padLeft - padRight;
  var rowH = (h - 40) / elements.length;

  for (var j = 0; j < elements.length; j++) {
    var cy = 26 + j * rowH + rowH / 2 - 10;
    var bw = (elements[j].valeur / maxVal) * zoneW;

    ctx.fillStyle = "#111315";
    ctx.font = "600 13px Plus Jakarta Sans, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(elements[j].label, padLeft - 12, cy + 14);

    ctx.fillStyle = "#eceeef";
    ctx.beginPath();
    ctx.roundRect(padLeft, cy, zoneW, 20, 8);
    ctx.fill();

    ctx.fillStyle = elements[j].couleur;
    ctx.beginPath();
    ctx.roundRect(padLeft, cy, Math.max(10, bw), 20, 8);
    ctx.fill();

    ctx.fillStyle = "#111315";
    ctx.textAlign = "left";
    ctx.font = "700 13px Plus Jakarta Sans, sans-serif";
    ctx.fillText(String(elements[j].valeur), padLeft + zoneW + 10, cy + 15);
  }
}

function afficherGraphiquesVoitures(voitures) {
  var categories = ["Économique", "Citadine", "Berline", "SUV", "Luxe"];
  var countsCat = categories.map(function (cat) {
    return voitures.filter(function (v) { return v.categorie === cat; }).length;
  });
  var couleursCat = ["#c7f432", "#111315", "#6c737b", "#9ca3af", "#b6e61e"];
  dessinerBarres("voituresCategoryChart", categories, countsCat, couleursCat, "");

  var fuels = [
    { label: "Diesel", couleur: "#111315" },
    { label: "Essence", couleur: "#c7f432" },
    { label: "Hybride", couleur: "#6c737b" },
    { label: "Électrique", couleur: "#dfe3e6" }
  ];
  var elementsFuel = fuels.map(function (f) {
    var nb = voitures.filter(function (v) { return v.carburant === f.label; }).length;
    return { label: f.label, valeur: nb, couleur: f.couleur };
  });
  dessinerDonut("voituresFuelChart", elementsFuel, voitures.length);
}

function afficherGraphiquesMaintenances(maintenances) {
  var parType = {};
  for (var i = 0; i < maintenances.length; i++) {
    var m = maintenances[i];
    parType[m.type] = (parType[m.type] || 0) + Number(m.cout || 0);
  }
  var labels = Object.keys(parType);
  var valeurs = labels.map(function (k) { return parType[k]; });
  var couleurs = ["#111315", "#c7f432", "#6c737b", "#9ca3af"];
  dessinerBarres("maintenancesCostChart", labels, valeurs, couleurs, " DH");

  var statuts = [
    { label: "Terminée", couleur: "#c7f432" },
    { label: "En cours", couleur: "#111315" },
    { label: "Planifiée", couleur: "#9ca3af" }
  ];
  var elementsStatut = statuts.map(function (s) {
    var nb = maintenances.filter(function (m) { return m.statut === s.label; }).length;
    return { label: s.label, valeur: nb, couleur: s.couleur };
  });
  dessinerBarresHorizontales("maintenancesStatusChart", elementsStatut);
}

window.GraphiquesMarwan = {
  renderVoituresCharts: afficherGraphiquesVoitures,
  renderMaintenancesCharts: afficherGraphiquesMaintenances
};
