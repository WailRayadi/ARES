/* ==========================================================================
   GRAPHIQUES MARWAN — STYLE FUTURISTE BARRES DÉGRADÉES & HALO LUMINEUX
   ========================================================================== */

/* Prépare le canvas Retina/HiDPI pour des graphiques parfaitement nets */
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

/* Histogramme futuriste à barres arrondies, dégradé vertical et étiquettes au sommet */
function dessinerBarres(canvasId, labels, valeurs, couleurs, suffixe) {
  var canvas = document.getElementById(canvasId);
  var info = preparerCanvas(canvas);
  if (!info) return;

  var ctx = info.ctx;
  var w = info.width;
  var h = info.height;
  ctx.clearRect(0, 0, w, h);

  var maxVal = Math.max.apply(null, valeurs.concat([2]));
  var padTop = 30;
  var padBottom = 38;
  var padLeft = suffixe ? 68 : 40;
  var padRight = 18;
  var plotW = w - padLeft - padRight;
  var plotH = h - padTop - padBottom;

  /* Grille horizontale discrète + graduations */
  ctx.strokeStyle = "rgba(22, 139, 255, 0.14)";
  ctx.lineWidth = 1;
  ctx.fillStyle = "#94A3B8";
  ctx.font = "600 11px Inter, sans-serif";

  for (var i = 0; i <= 4; i++) {
    var y = padTop + (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(w - padRight, y);
    ctx.stroke();

    if (suffixe) {
      ctx.textAlign = "right";
      ctx.fillText(Math.round(maxVal * (1 - i / 4)) + suffixe, padLeft - 10, y + 4);
    }
  }

  if (labels.length === 0) return;

  var slotW = plotW / labels.length;
  var barW = Math.min(48, slotW * 0.56);

  for (var j = 0; j < labels.length; j++) {
    var val = valeurs[j];
    var barH = Math.max(8, (val / maxVal) * plotH);
    var x = padLeft + j * slotW + (slotW - barW) / 2;
    var yBar = padTop + plotH - barH;
    var baseColor = couleurs[j % couleurs.length];

    /* Dégradé futuriste vertical + léger halo néon */
    ctx.save();
    var grad = ctx.createLinearGradient(0, yBar, 0, padTop + plotH);
    grad.addColorStop(0, baseColor);
    grad.addColorStop(1, "rgba(10, 20, 38, 0.85)");
    ctx.shadowColor = baseColor;
    ctx.shadowBlur = 12;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x, yBar, barW, barH, [10, 10, 0, 0]);
    ctx.fill();
    ctx.restore();

    /* Libellé catégorie en bas */
    ctx.fillStyle = "#94A3B8";
    ctx.textAlign = "center";
    var texte = labels[j].length > 13 ? labels[j].slice(0, 12) + "…" : labels[j];
    ctx.font = "600 11px Inter, sans-serif";
    ctx.fillText(texte, x + barW / 2, h - 12);

    /* Valeur exacte affichée en blanc au-dessus de la barre */
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 11.5px Inter, sans-serif";
    ctx.fillText(val + (suffixe || ""), x + barW / 2, Math.max(15, yBar - 8));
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
    total += Number(elements[i].valeur || 0);
  }
  var safeTotal = total > 0 ? total : 1;

  var cx = Math.min(w * 0.36, 136);
  var cy = h / 2;
  var outerR = Math.min(cx - 14, cy - 14, 86);
  var innerR = outerR * 0.54;
  var spikeCount = 68;
  var step = (Math.PI * 2) / spikeCount;

  // Préparer les plages angulaires réelles de chaque tranche
  var ranges = [];
  var cursor = -Math.PI / 2;
  for (var rIdx = 0; rIdx < elements.length; rIdx++) {
    var val = Number(elements[rIdx].valeur || 0);
    if (val <= 0) continue;
    var span = (val / safeTotal) * Math.PI * 2;
    ranges.push({
      label: elements[rIdx].label,
      valeur: val,
      couleur: elements[rIdx].couleur,
      start: cursor,
      end: cursor + span,
      mid: cursor + span / 2
    });
    cursor += span;
  }

  // Dessiner les 68 rayons / pointes radiales disposés à 360°
  for (var s = 0; s < spikeCount; s++) {
    var aCenter = -Math.PI / 2 + s * step;
    var halfOuter = step * 0.34;
    var halfInner = step * 0.05;

    var matched = null;
    var tInSlice = 0.5;
    for (var m = 0; m < ranges.length; m++) {
      if (aCenter >= ranges[m].start && aCenter < ranges[m].end) {
        matched = ranges[m];
        tInSlice = (aCenter - ranges[m].start) / Math.max(0.001, ranges[m].end - ranges[m].start);
        break;
      }
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(aCenter - halfInner) * innerR, cy + Math.sin(aCenter - halfInner) * innerR);
    ctx.lineTo(cx + Math.cos(aCenter - halfOuter) * outerR, cy + Math.sin(aCenter - halfOuter) * outerR);
    ctx.lineTo(cx + Math.cos(aCenter + halfOuter) * outerR, cy + Math.sin(aCenter + halfOuter) * outerR);
    ctx.lineTo(cx + Math.cos(aCenter + halfInner) * innerR, cy + Math.sin(aCenter + halfInner) * innerR);
    ctx.closePath();

    if (matched) {
      ctx.fillStyle = matched.couleur;
      ctx.globalAlpha = 0.42 + 0.58 * (1 - tInSlice * 0.65);
    } else {
      ctx.fillStyle = "#94A3B8";
      ctx.globalAlpha = 0.16;
    }
    ctx.fill();
    ctx.restore();
  }

  // Centre sombre évidé
  ctx.beginPath();
  ctx.arc(cx, cy, innerR * 0.9, 0, Math.PI * 2);
  ctx.fillStyle = "#0b111e";
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "800 18px Inter, sans-serif";
  ctx.fillText(String(totalTexte), cx, cy);

  // Badges flottants sombres semi-transparents (à droite / autour du cercle)
  var badgeX = Math.max(cx + outerR + 18, w * 0.6);
  var badgeW = Math.min(168, Math.max(126, w - badgeX - 10));
  var badgeH = 40;
  var startY = Math.max(12, cy - ((ranges.length * (badgeH + 8)) - 8) / 2);

  for (var k = 0; k < ranges.length; k++) {
    var item = ranges[k];
    var by = startY + k * (badgeH + 8);
    var pct = Math.round((item.valeur / safeTotal) * 100);

    ctx.save();
    ctx.fillStyle = "rgba(10, 15, 26, 0.88)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(badgeX, by, badgeW, badgeH, 10);
    ctx.fill();
    ctx.stroke();

    // Petit carré indicateur de couleur
    ctx.fillStyle = item.couleur;
    ctx.beginPath();
    ctx.roundRect(badgeX + 10, by + 9, 9, 9, 3);
    ctx.fill();

    // Libellé
    ctx.fillStyle = "#F8FAFC";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = "700 11px Inter, sans-serif";
    ctx.fillText(item.label, badgeX + 24, by + 7);

    // Ratio & pourcentage
    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 10.5px Inter, sans-serif";
    ctx.fillText(item.valeur + "/" + total, badgeX + 24, by + 22);

    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "right";
    ctx.font = "700 10.5px Inter, sans-serif";
    ctx.fillText(pct + "%", badgeX + badgeW - 10, by + 22);
    ctx.restore();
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

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 13px Inter, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(elements[j].label, padLeft - 12, cy + 14);

    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.beginPath();
    ctx.roundRect(padLeft, cy, zoneW, 20, 8);
    ctx.fill();

    ctx.fillStyle = elements[j].couleur;
    ctx.beginPath();
    ctx.roundRect(padLeft, cy, Math.max(10, bw), 20, 8);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "left";
    ctx.font = "700 13px Inter, sans-serif";
    ctx.fillText(String(elements[j].valeur), padLeft + zoneW + 10, cy + 15);
  }
}

function afficherGraphiquesVoitures(voitures) {
  var categories = ["Économique", "Citadine", "Berline", "SUV", "Luxe"];
  var countsCat = categories.map(function (cat) {
    return voitures.filter(function (v) { return v.categorie === cat; }).length;
  });
  var couleursCat = ["#168BFF", "#FF1738", "#38bdf8", "#818cf8", "#f97316"];
  dessinerBarres("voituresCategoryChart", categories, countsCat, couleursCat, "");

  var fuels = [
    { label: "Diesel", couleur: "#168BFF" },
    { label: "Essence", couleur: "#FF1738" },
    { label: "Hybride", couleur: "#38bdf8" },
    { label: "Électrique", couleur: "#94a3b8" }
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
  var couleurs = ["#FF1738", "#168BFF", "#38bdf8", "#f97316"];
  dessinerBarres("maintenancesCostChart", labels, valeurs, couleurs, " DH");

  var statuts = [
    { label: "Terminée", couleur: "#168BFF" },
    { label: "En cours", couleur: "#FF1738" },
    { label: "Planifiée", couleur: "#64748b" }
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
