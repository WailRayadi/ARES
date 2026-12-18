/* ==========================================================================
   dashboard.js — ARES Motorsport Telemetry Cockpit (Données Réelles Stockage)
   ========================================================================== */
(() => {
  const PORSCHE_FALLBACK_SVG =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 32'%3E%3Ctext x='60' y='22' text-anchor='middle' fill='%23F5F7FA' font-family='Arial,sans-serif' font-size='14' font-weight='700' letter-spacing='2'%3EPORSCHE%3C/text%3E%3C/svg%3E";
  const BLUE_ELECTRIC = "#168BFF";
  const RED_RACING = "#FF1738";
  const formatMAD = (v) => `${Number(v || 0).toLocaleString("fr-FR")} DH`;
  const prefersReducedMotion = () =>
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function motionAnimate(el, keyframes, opts) {
    if (!el || prefersReducedMotion()) return null;
    if (window.Motion && typeof window.Motion.animate === "function") {
      try {
        return window.Motion.animate(el, keyframes, opts);
      } catch (_) { }
    }
    const waapiFrames = {};
    Object.keys(keyframes).forEach((k) => {
      if (k === "y") {
        const vals = Array.isArray(keyframes.y) ? keyframes.y : [keyframes.y];
        waapiFrames.transform = vals.map((v) => `translateY(${v}px)`);
      } else if (k === "scale") {
        const vals = Array.isArray(keyframes.scale) ? keyframes.scale : [keyframes.scale];
        waapiFrames.transform = vals.map((v) => `scale(${v})`);
      } else {
        waapiFrames[k] = keyframes[k];
      }
    });
    return el.animate(waapiFrames, {
      duration: Math.round((opts?.duration || 0.42) * 1000),
      delay: Math.round((opts?.delay || 0) * 1000),
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "both"
    });
  }

  function animateCounter(el, target, duration, formatter) {
    if (!el) return;
    if (prefersReducedMotion()) {
      el.textContent = formatter ? formatter(target) : String(target);
      return;
    }
    const startTime = performance.now();
    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatter ? formatter(target * eased) : String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function readEntities() {
    const get = (key) => {
      try {
        if (window.Stockage && typeof window.Stockage.getAll === "function") {
          return window.Stockage.getAll(key) || [];
        }
        const raw = localStorage.getItem("autofleet_" + key);
        return raw ? JSON.parse(raw) : [];
      } catch (_) {
        return [];
      }
    };
    if (window.Donnees && typeof window.Donnees.seedIfNeeded === "function") {
      window.Donnees.seedIfNeeded(false);
    }
    return {
      voitures: get("voitures"),
      clients: get("clients"),
      chauffeurs: get("chauffeurs"),
      locations: get("locations"),
      factures: get("factures"),
      maintenances: get("maintenances")
    };
  }

  function pickVehicleImage(marque, modele) {
    const label = `${marque || ""} ${modele || ""}`.toLowerCase();
    if (label.includes("porsche") || label.includes("cayenne")) return "assets/images/car-cstatic.png";
    if (label.includes("byd") || label.includes("seal")) return "assets/images/byd-seal-u.webp";
    if (label.includes("touareg")) return "assets/images/vw-touareg.png";
    if (label.includes("range rover")) return "assets/images/supplied-8-rangerover.png";
    if (label.includes("bigster") || label.includes("dacia")) return "assets/images/supplied-1-bigster.png";
    if (label.includes("tucson") || label.includes("hyundai")) return "assets/images/supplied-5-tucson.png";
    if (label.includes("golf")) return "assets/images/supplied-7-golf.webp";
    if (label.includes("corsa") || label.includes("opel")) return "assets/images/supplied-6-corsa.png";
    if (label.includes("bmw")) return "assets/images/bmw-3.jpg";
    if (label.includes("mercedes")) return "assets/images/mercedes-c.jpg";
    return "assets/images/supplied-3-clio5.webp";
  }

  // --- COMPTEUR MOTORSPORT SEMI-CIRCULAIRE (ROUGE -> BLEU + REPLAY AU HOVER) ---
  function createMotorsportGaugeCard(cfg) {
    const card = document.createElement("article");
    card.className = "telemetry-card";

    const pctClamped = Math.max(0, Math.min(100, Number(cfg.percent) || 0));
    const cx = 105;
    const cy = 98;
    const r = 74;
    const startDeg = -110;
    const sweepDeg = 220;
    const targetDeg = startDeg + (pctClamped / 100) * sweepDeg;
    const arcLen = Math.PI * r * (sweepDeg / 180);
    const dashOffset = arcLen * (1 - pctClamped / 100);

    const polar = (radDist, deg) => {
      const rad = ((deg - 90) * Math.PI) / 180;
      return [cx + radDist * Math.cos(rad), cy + radDist * Math.sin(rad)];
    };
    const arcPath = (radDist, a1, a2) => {
      const [x1, y1] = polar(radDist, a1);
      const [x2, y2] = polar(radDist, a2);
      const large = a2 - a1 > 180 ? 1 : 0;
      return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${radDist} ${radDist} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    };

    let ticks = "";
    for (let i = 0; i <= 20; i++) {
      const deg = startDeg + (i / 20) * sweepDeg;
      const major = i % 5 === 0;
      const [x1, y1] = polar(r - 12, deg);
      const [x2, y2] = polar(major ? r - 20 : r - 16, deg);
      ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(148,163,184,0.45)" stroke-width="${major ? 1.8 : 1}" stroke-linecap="round"/>`;
    }

    const statsHtml = cfg.customRightHtml
      ? cfg.customRightHtml
      : `<ul class="tele-stats-list">${(cfg.stats || [])
        .map((s) => `<li><span><i style="background:${s.color};"></i>${s.label}</span><strong>${s.value}</strong></li>`)
        .join("")}</ul>`;

    card.innerHTML =
      `<div class="tele-card-head">` +
      `  <div class="tele-head-left">` +
      `    <span class="tele-icon ${cfg.iconTone || "red"}">${cfg.icon}</span>` +
      `    <div><h3>${cfg.title}</h3><small>${cfg.subtitle}</small></div>` +
      `  </div>` +
      `  <span class="tele-link-pill" style="cursor:default;">${cfg.badge}</span>` +
      `</div>` +
      `<div class="tele-gauge-body">` +
      `  <div class="tele-speedo-wrap" title="${cfg.tooltip || ""}">` +
      `    <svg class="tele-speedo-svg" viewBox="0 0 210 128" aria-label="${cfg.title}">` +
      `      <defs>` +
      `        <linearGradient id="msGrad_${cfg.id}" x1="0%" y1="0%" x2="100%" y2="0%">` +
      `          <stop offset="0%" stop-color="#FF1738"/>` +
      `          <stop offset="62%" stop-color="#FF1738"/>` +
      `          <stop offset="100%" stop-color="#168BFF"/>` +
      `        </linearGradient>` +
      `      </defs>` +
      `      <path d="${arcPath(r, startDeg, startDeg + sweepDeg)}" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="14" stroke-linecap="round"/>` +
      `      <path class="ms-arc-fill" d="${arcPath(r, startDeg, startDeg + sweepDeg)}" fill="none" stroke="url(#msGrad_${cfg.id})" stroke-width="14" stroke-linecap="round" stroke-dasharray="${arcLen.toFixed(1)}" stroke-dashoffset="${arcLen.toFixed(1)}" style="filter:drop-shadow(0 0 10px rgba(255,23,56,0.48));"/>` +
      ticks +
      `    </svg>` +
      `    <div class="tele-speedo-center">` +
      `      <strong id="val_${cfg.id}">${cfg.displayValue}</strong>` +
      `      <span class="${cfg.deltaPositive ? "up" : ""}">${cfg.deltaText}</span>` +
      `    </div>` +
      `  </div>` +
      `  ${statsHtml}` +
      `</div>`;

    const arcEl = card.querySelector(".ms-arc-fill");
    const needleEl = card.querySelector(".ms-needle");
    const valEl = card.querySelector(`#val_${cfg.id}`);
    let needleAnim = null;

    function playAnim() {
      if (valEl) animateCounter(valEl, cfg.rawNum, 750, cfg.formatVal);
      if (prefersReducedMotion()) {
        if (arcEl) arcEl.style.strokeDashoffset = String(dashOffset);
        if (needleEl) needleEl.style.transform = `rotate(${targetDeg}deg)`;
        return;
      }
      if (needleAnim && typeof needleAnim.cancel === "function") {
        try { needleAnim.cancel(); } catch (_) { }
      }
      if (arcEl) {
        arcEl.style.transition = "none";
        arcEl.style.strokeDashoffset = String(arcLen);
      }
      if (needleEl) {
        needleEl.style.transition = "none";
        needleEl.style.transform = `rotate(${startDeg}deg)`;
      }
      setTimeout(() => {
        if (arcEl) {
          arcEl.style.transition = "stroke-dashoffset 0.9s cubic-bezier(0.22, 1, 0.36, 1)";
          arcEl.style.strokeDashoffset = String(dashOffset);
        }
        if (needleEl) {
          if (window.Motion && typeof window.Motion.animate === "function") {
            try {
              needleAnim = window.Motion.animate(
                needleEl,
                { transform: [`rotate(${startDeg}deg)`, `rotate(${targetDeg}deg)`] },
                { duration: 0.9, easing: [0.22, 1, 0.36, 1] }
              );
              return;
            } catch (_) { }
          }
          needleEl.style.transition = "transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)";
          needleEl.style.transform = `rotate(${targetDeg}deg)`;
        }
      }, 30);
    }

    playAnim();
    card.addEventListener("mouseenter", () => {
      motionAnimate(card, { y: -4 }, { duration: 0.2 });
      playAnim();
    });
    card.addEventListener("mouseleave", () => motionAnimate(card, { y: 0 }, { duration: 0.24 }));
    return card;
  }

  function readPeriodState() {
    const now = new Date();
    const savedMonth = localStorage.getItem("ares_period_month");
    const savedYear = parseInt(localStorage.getItem("ares_period_year") || String(now.getFullYear()), 10);
    return {
      month: savedMonth !== null ? savedMonth : String(now.getMonth()),
      year: Number.isFinite(savedYear) ? savedYear : now.getFullYear()
    };
  }

  function savePeriodState(month, year) {
    localStorage.setItem("ares_period_month", String(month));
    localStorage.setItem("ares_period_year", String(year));
  }

  function matchesMonthYear(isoDate, monthVal, yearVal) {
    if (!isoDate || isoDate.length < 7) return false;
    const y = parseInt(isoDate.slice(0, 4), 10);
    const m = parseInt(isoDate.slice(5, 7), 10) - 1;
    if (monthVal === "all") return y === yearVal;
    return y === yearVal && m === parseInt(monthVal, 10);
  }

  function locOverlapsMonth(loc, monthVal, yearVal) {
    const start = (loc.dateDebut || "").slice(0, 10);
    const end = (loc.dateFin || start).slice(0, 10);
    if (!start) return false;
    if (monthVal === "all") {
      return start.startsWith(String(yearVal)) || end.startsWith(String(yearVal));
    }
    const mm = String(parseInt(monthVal, 10) + 1).padStart(2, "0");
    const lastDay = new Date(yearVal, parseInt(monthVal, 10) + 1, 0).getDate();
    const pStart = `${yearVal}-${mm}-01`;
    const pEnd = `${yearVal}-${mm}-${String(lastDay).padStart(2, "0")}`;
    return start <= pEnd && end >= pStart;
  }

  function renderRecentActivity(data, allData, periodLabel) {
    const list = document.getElementById("recentActivityList");
    if (!list) return;
    const clientMap = Object.fromEntries(allData.clients.map((c) => [c.id, `${c.prenom || ""} ${c.nom || ""}`.trim()]));
    const carMap = Object.fromEntries(allData.voitures.map((v) => [v.id, v]));

    const lastLoc = data.locations[0];
    const lastMaint = data.maintenances[0];
    const lastFac = data.factures[0];
    const lastClient = data.clients[0];

    const rows = [];
    if (lastLoc) {
      const car = carMap[lastLoc.voitureId] || {};
      rows.push(
        `<a href="locations.html" class="activity-row">` +
        `  <span class="act-icon green"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#168BFF" stroke-width="2.2"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L17 10l-2.3-2.6a2 2 0 0 0-1.5-.7H6.8a2 2 0 0 0-1.6.8L3 10.5 2 13v3a1 1 0 0 0 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg></span>` +
        `  <div class="act-text"><strong>Location ${lastLoc.id} <em class="act-status ok">${lastLoc.statut}</em></strong><small>${car.marque || ""} ${car.modele || ""} • ${clientMap[lastLoc.clientId] || "Client"}</small></div>` +
        `  <span class="act-time">${formatMAD(lastLoc.montantTotal)}</span>` +
        `</a>`
      );
    }
    if (lastMaint) {
      const car = carMap[lastMaint.voitureId] || {};
      rows.push(
        `<a href="../Marwan/maintenances.html" class="activity-row">` +
        `  <span class="act-icon purple"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FF2028" stroke-width="2.2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg></span>` +
        `  <div class="act-text"><strong>${lastMaint.type} <em class="act-status warn">${lastMaint.statut}</em></strong><small>${car.marque || ""} ${car.modele || ""} • ${lastMaint.garage}</small></div>` +
        `  <span class="act-time">${formatMAD(lastMaint.cout)}</span>` +
        `</a>`
      );
    }
    if (lastFac) {
      const cls = lastFac.statut === "Payée" ? "ok" : "warn";
      rows.push(
        `<a href="factures.html" class="activity-row">` +
        `  <span class="act-icon blue"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></span>` +
        `  <div class="act-text"><strong>Facture ${lastFac.numero} <em class="act-status ${cls}">${lastFac.statut}</em></strong><small>${clientMap[lastFac.clientId] || lastFac.clientId} • ${lastFac.dateEmission}</small></div>` +
        `  <span class="act-time">${formatMAD(lastFac.montantTTC)}</span>` +
        `</a>`
      );
    }
    if (!rows.length) {
      rows.push(
        `<div class="activity-row" style="justify-content:center;color:#94A3B8;font-size:0.78rem;">Aucune opération enregistrée pour ${periodLabel}.</div>`
      );
    } else if (lastClient) {
      rows.push(
        `<a href="../Saad/clients.html" class="activity-row">` +
        `  <span class="act-icon lime"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="2.2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg></span>` +
        `  <div class="act-text"><strong>Client ${lastClient.prenom} ${lastClient.nom} <em class="act-status lime">${lastClient.statut}</em></strong><small>${lastClient.ville} • ${lastClient.telephone}</small></div>` +
        `  <span class="act-time">${lastClient.id}</span>` +
        `</a>`
      );
    }
    list.innerHTML = rows.join("");
  }

  function renderTopVehicles(filteredLocations, allVoitures) {
    const grid = document.getElementById("topVehiclesGrid");
    if (!grid || !allVoitures.length) return;
    const counts = {};
    filteredLocations.forEach((loc) => { counts[loc.voitureId] = (counts[loc.voitureId] || 0) + 1; });

    const ranked = allVoitures
      .map((v) => ({ v, cnt: counts[v.id] || 0 }))
      .sort((a, b) => b.cnt - a.cnt || b.v.prixJour - a.v.prixJour)
      .slice(0, 3);

    const medals = ["gold", "silver", "bronze"];
    grid.innerHTML = ranked
      .map((item, idx) => {
        const name = `${item.v.marque} ${item.v.modele}`;
        const label = item.cnt === 1 ? "1 location" : `${item.cnt} locations`;
        return (
          `<a href="../Marwan/voitures.html" class="topcar-item">` +
          `  <div class="topcar-stage">` +
          `    <span class="rank-medal ${medals[idx] || "bronze"}">${idx + 1}</span>` +
          `    <img src="${pickVehicleImage(item.v.marque, item.v.modele)}" alt="${name}">` +
          `  </div>` +
          `  <strong>${name}</strong>` +
          `  <small>${label} • ${formatMAD(item.v.prixJour)}/j</small>` +
          `</a>`
        );
      })
      .join("");
  }

  function initDashboard() {
    const allData = readEntities();
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

    const monthsFR = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
    const monthsShortFR = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];

    const period = readPeriodState();
    const filterSelect = document.getElementById("cockpitFilterSelect");
    const yearSelect = document.getElementById("cockpitYearSelect");

    // Ajouter dynamiquement les années présentes dans les données si absentes
    if (yearSelect) {
      const yearsSet = new Set(["2025", "2026", "2027", String(period.year)]);
      allData.locations.forEach((l) => l.dateDebut && yearsSet.add(l.dateDebut.slice(0, 4)));
      allData.factures.forEach((f) => f.dateEmission && yearsSet.add(f.dateEmission.slice(0, 4)));
      const sortedYears = Array.from(yearsSet).filter((y) => /^\d{4}$/.test(y)).sort();
      yearSelect.innerHTML = sortedYears.map((y) => `<option value="${y}">${y}</option>`).join("");
      yearSelect.value = String(period.year);
    }
    if (filterSelect) {
      filterSelect.value = period.month;
    }

    const periodLabel =
      period.month === "all"
        ? `Année ${period.year}`
        : period.month === "active"
          ? `Actifs • ${period.year}`
          : `${monthsFR[parseInt(period.month, 10)]} ${period.year}`;
    const shortBadge =
      period.month === "all"
        ? `Tous (${period.year})`
        : period.month === "active"
          ? "Actifs"
          : `${monthsShortFR[parseInt(period.month, 10)]} ${period.year}`;

    // Filtrage temporel réel sur les entités Stockage
    const filteredLocations = allData.locations.filter((l) =>
      period.month === "active"
        ? l.statut === "En cours" || l.statut === "Réservée"
        : locOverlapsMonth(l, period.month, period.year)
    );
    const filteredFactures = allData.factures.filter((f) =>
      period.month === "active"
        ? f.statut !== "Payée" || filteredLocations.some((l) => l.id === f.locationId)
        : matchesMonthYear(f.dateEmission, period.month, period.year)
    );
    const filteredMaintenances = allData.maintenances.filter((m) =>
      period.month === "active"
        ? m.statut !== "Terminée"
        : matchesMonthYear(m.date, period.month, period.year)
    );

    const totalCars = allData.voitures.length;
    const periodRentedIds = new Set(filteredLocations.filter((l) => l.statut !== "Annulée").map((l) => l.voitureId));
    const periodMaintIds = new Set(filteredMaintenances.filter((m) => m.statut !== "Terminée").map((m) => m.voitureId));

    const isDefaultCurrentMonth =
      period.month === String(new Date().getMonth()) && period.year === new Date().getFullYear();

    const rentedCars =
      period.month === "active" || isDefaultCurrentMonth
        ? allData.voitures.filter((v) => v.statut === "Louée").length
        : periodRentedIds.size;
    const maintCars =
      period.month === "active" || isDefaultCurrentMonth
        ? allData.voitures.filter((v) => v.statut === "En maintenance").length
        : periodMaintIds.size;
    const outCars = allData.voitures.filter((v) => v.statut === "Hors service").length;
    const dispoCars = Math.max(0, totalCars - rentedCars - maintCars - outCars);

    const availPct = totalCars > 0 ? (dispoCars / totalCars) * 100 : 0;
    const usagePct = totalCars > 0 ? (rentedCars / totalCars) * 100 : 0;

    const totalBilledTTC = filteredFactures.reduce((acc, f) => acc + Number(f.montantTTC || 0), 0);
    const totalMaintCost = filteredMaintenances.reduce((acc, m) => acc + Number(m.cout || 0), 0);
    const unbilledLocRev = filteredLocations
      .filter((l) => l.statut !== "Annulée" && !filteredFactures.some((f) => f.locationId === l.id))
      .reduce((acc, l) => acc + Number(l.montantTotal || 0), 0);
    const periodRevenue = totalBilledTTC + unbilledLocRev;
    const monthlyTarget = period.month === "all" ? 12500 * 12 : 12500;
    const goalPct = monthlyTarget > 0 ? Math.min(100, Math.round((periodRevenue / monthlyTarget) * 100)) : 0;
    const maintRatioPct = periodRevenue > 0 ? Math.min(100, (totalMaintCost / periodRevenue) * 100) : (totalMaintCost > 0 ? 100 : 0);

    const totalDrivers = allData.chauffeurs.length;
    const assignedDriverIds = new Set(filteredLocations.filter((l) => l.statut !== "Annulée" && l.chauffeurId).map((l) => l.chauffeurId));
    const missionDrivers =
      period.month === "active" || isDefaultCurrentMonth
        ? allData.chauffeurs.filter((c) => c.statut === "En mission").length
        : assignedDriverIds.size;
    const unavailDrivers = allData.chauffeurs.filter((c) => c.statut === "Indisponible").length;
    const dispoDrivers = Math.max(0, totalDrivers - missionDrivers - unavailDrivers);
    const driversPct = totalDrivers > 0 ? (dispoDrivers / totalDrivers) * 100 : 0;

    let displayName = "Wail";
    try {
      const s = window.AutoFleetAuth?.getSession();
      if (s) displayName = (s.nom || s.name || s.username || "Wail").split(/\s+/)[0];
    } catch (_) { }
    const netProfit = periodRevenue - totalMaintCost;
    setTxt("heroFirstName", displayName);
    setTxt("hudRealCars", String(totalCars));
    setTxt("hudNetProfit", formatMAD(netProfit));

    document.querySelectorAll(".ares-anim-section").forEach((sec, idx) => {
      motionAnimate(sec, { opacity: [0, 1], y: [14, 0] }, { duration: 0.45, delay: idx * 0.04 });
    });

    // Monter les 5 compteurs Motorsport (3 à gauche, 2 à droite)
    const leftCol = document.getElementById("telemetryLeftCol");
    const rightGauges = document.getElementById("telemetryRightGauges");

    const carIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L17 10l-2.3-2.6a2 2 0 0 0-1.5-.7H6.8a2 2 0 0 0-1.6.8L3 10.5 2 13v3a1 1 0 0 0 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>';
    const wheelIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3v6.5M3.5 14l6-2M20.5 14l-6-2"/></svg>';
    const chartIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>';
    const usersIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg>';
    const wrenchIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>';

    if (leftCol) {
      leftCol.innerHTML = "";
      leftCol.appendChild(createMotorsportGaugeCard({
        id: "ms_avail",
        icon: carIcon,
        iconTone: "red",
        title: "Disponibilité de la flotte",
        subtitle: "Véhicules prêts à la location",
        badge: shortBadge,
        percent: availPct,
        rawNum: availPct,
        formatVal: (n) => `${n.toFixed(1)}%`,
        displayValue: `${availPct.toFixed(1)}%`,
        deltaText: `${dispoCars} prêts`,
        deltaPositive: true,
        tooltip: `${dispoCars} disponibles / ${totalCars} véhicules`,
        stats: [
          { label: "Disponibles", value: String(dispoCars), color: RED_RACING },
          { label: "Immobilisés", value: String(rentedCars + maintCars + outCars), color: "#64748b" },
          { label: "Total parc", value: String(totalCars), color: BLUE_ELECTRIC }
        ]
      }));

      leftCol.appendChild(createMotorsportGaugeCard({
        id: "ms_usage",
        icon: wheelIcon,
        iconTone: "blue",
        title: "Taux d'utilisation véhicules",
        subtitle: "Part du parc en location",
        badge: shortBadge,
        percent: usagePct,
        rawNum: usagePct,
        formatVal: (n) => `${n.toFixed(1)}%`,
        displayValue: `${usagePct.toFixed(1)}%`,
        deltaText: `${rentedCars} louées`,
        deltaPositive: true,
        tooltip: `${rentedCars} louées / ${totalCars} véhicules`,
        stats: [
          { label: "En location", value: String(rentedCars), color: RED_RACING },
          { label: "Disponibles", value: String(dispoCars), color: BLUE_ELECTRIC },
          { label: "Maintenance", value: String(maintCars), color: "#64748b" }
        ]
      }));

      leftCol.appendChild(createMotorsportGaugeCard({
        id: "ms_goal",
        icon: chartIcon,
        iconTone: "red",
        title: "Objectif de chiffre d'affaires",
        subtitle: period.month === "all" ? `Progression ${period.year}` : `Progression • ${shortBadge}`,
        badge: shortBadge,
        percent: goalPct,
        rawNum: goalPct,
        formatVal: (n) => `${Math.round(n)}%`,
        displayValue: `${goalPct}%`,
        deltaText: `${formatMAD(periodRevenue)}`,
        deltaPositive: true,
        tooltip: `${formatMAD(periodRevenue)} / ${formatMAD(monthlyTarget)}`,
        stats: [
          { label: "Réalisé", value: formatMAD(periodRevenue), color: RED_RACING },
          { label: "Objectif", value: formatMAD(monthlyTarget), color: BLUE_ELECTRIC }
        ]
      }));
    }

    if (rightGauges) {
      rightGauges.innerHTML = "";
      rightGauges.appendChild(createMotorsportGaugeCard({
        id: "ms_drivers",
        icon: usersIcon,
        iconTone: "red",
        title: "Disponibilité des chauffeurs",
        subtitle: "Chauffeurs opérationnels",
        badge: shortBadge,
        percent: driversPct,
        rawNum: driversPct,
        formatVal: (n) => `${n.toFixed(1)}%`,
        displayValue: `${driversPct.toFixed(1)}%`,
        deltaText: `${dispoDrivers} dispo`,
        deltaPositive: true,
        tooltip: `${dispoDrivers} disponibles / ${totalDrivers} chauffeurs`,
        stats: [
          { label: "Disponibles", value: String(dispoDrivers), color: RED_RACING },
          { label: "En mission", value: String(missionDrivers), color: BLUE_ELECTRIC },
          { label: "Indisponibles", value: String(unavailDrivers), color: "#64748b" }
        ]
      }));

      rightGauges.appendChild(createMotorsportGaugeCard({
        id: "ms_maint",
        icon: wrenchIcon,
        iconTone: "red",
        title: "Coûts de maintenance",
        subtitle: period.month === "all" ? `Dépenses ${period.year}` : `Dépenses • ${shortBadge}`,
        badge: shortBadge,
        percent: maintRatioPct,
        rawNum: maintRatioPct,
        formatVal: (n) => `${n.toFixed(1)}%`,
        displayValue: `${maintRatioPct.toFixed(1)}%`,
        deltaText: "↓ du CA TTC",
        deltaPositive: false,
        tooltip: `Coût total ${formatMAD(totalMaintCost)} / ${formatMAD(periodRevenue)}`,
        customRightHtml:
          `<div class="tele-maint-right">` +
          `  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>` +
          `  <div><strong>${formatMAD(totalMaintCost)}</strong><small>Coûts totaux</small></div>` +
          `</div>`
      }));
    }

    // Revenus & Performance (Courbe rouge racing néon connectée au filtre temporel)
    function buildRealRevenueSeries(mode) {
      const monthBuckets = Array(12).fill(0);
      const addEntry = (isoDate, amount) => {
        if (!isoDate || isoDate.length < 7) return;
        const y = parseInt(isoDate.slice(0, 4), 10);
        const m = parseInt(isoDate.slice(5, 7), 10) - 1;
        if (y === period.year && m >= 0 && m < 12) {
          monthBuckets[m] += Number(amount || 0);
        }
      };
      const sourceFactures = period.month === "active" ? filteredFactures : allData.factures;
      const sourceLocations = period.month === "active" ? filteredLocations : allData.locations;

      if (mode === "factures") {
        sourceFactures.forEach((f) => addEntry(f.dateEmission, f.montantTTC));
      } else if (mode === "locations") {
        sourceLocations.filter((l) => l.statut !== "Annulée").forEach((l) => addEntry(l.dateDebut, l.montantTotal));
      } else {
        const billedLocIds = new Set(sourceFactures.map((f) => f.locationId));
        sourceFactures.forEach((f) => addEntry(f.dateEmission, f.montantTTC));
        sourceLocations.filter((l) => l.statut !== "Annulée" && !billedLocIds.has(l.id)).forEach((l) => addEntry(l.dateDebut, l.montantTotal));
      }

      const labels = monthsShortFR.slice();
      const rev = monthBuckets.map((v) => Math.round(v));
      const selectedIdx = period.month !== "all" && period.month !== "active" ? parseInt(period.month, 10) : -1;
      const total = selectedIdx >= 0 ? rev[selectedIdx] : rev.reduce((a, b) => a + b, 0);

      let growthPct = null;
      if (selectedIdx > 0 && rev[selectedIdx - 1] > 0) {
        growthPct = ((rev[selectedIdx] - rev[selectedIdx - 1]) / rev[selectedIdx - 1]) * 100;
      } else if (selectedIdx < 0) {
        const nonZero = rev.filter((v) => v > 0);
        if (nonZero.length >= 2) {
          growthPct = ((nonZero[nonZero.length - 1] - nonZero[nonZero.length - 2]) / nonZero[nonZero.length - 2]) * 100;
        }
      }
      return { labels, rev, total, growthPct, selectedIdx };
    }

    let perfChart = null;
    const revCanvas = document.getElementById("revenuePerfChart");
    const floatBadge = document.getElementById("chartFloatBadge");
    const perfGrowthBadge = document.getElementById("perfGrowthBadge");

    function updatePerfHeader(series) {
      animateCounter(document.getElementById("perfTotalAmount"), series.total, 650, (n) => formatMAD(Math.round(n)));
      if (perfGrowthBadge) {
        if (series.growthPct === null) {
          perfGrowthBadge.textContent = shortBadge;
        } else {
          const sign = series.growthPct >= 0 ? "+" : "";
          perfGrowthBadge.textContent = `${series.growthPct >= 0 ? "↑" : "↓"} ${sign}${series.growthPct.toFixed(1)}%`;
        }
      }
      if (floatBadge && series.labels.length) {
        const i = series.selectedIdx >= 0 ? series.selectedIdx : series.labels.length - 1;
        floatBadge.textContent = `${series.labels[i]} ${period.year} • ${formatMAD(series.rev[i])}`;
      }
    }

    const initialSeries = buildRealRevenueSeries("all");
    updatePerfHeader(initialSeries);

    if (revCanvas && typeof Chart !== "undefined") {
      const ctx = revCanvas.getContext("2d");
      const grad = ctx.createLinearGradient(0, 0, 0, 128);
      grad.addColorStop(0, "rgba(255, 32, 40, 0.35)");
      grad.addColorStop(1, "rgba(255, 32, 40, 0.0)");

      perfChart = new Chart(ctx, {
        type: "line",
        data: {
          labels: initialSeries.labels,
          datasets: [{
            label: "Chiffre d'affaires réel",
            data: initialSeries.rev,
            borderColor: RED_RACING,
            backgroundColor: grad,
            borderWidth: 2.6,
            tension: 0.35,
            fill: true,
            pointRadius: (c) => (c.dataIndex === initialSeries.selectedIdx ? 6.5 : 3.5),
            pointHoverRadius: 7,
            pointBackgroundColor: (c) => (c.dataIndex === initialSeries.selectedIdx ? BLUE_ELECTRIC : "#FFFFFF"),
            pointBorderColor: (c) => (c.dataIndex === initialSeries.selectedIdx ? "#FFFFFF" : RED_RACING),
            pointBorderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          onHover: (_, elements) => {
            if (elements.length && floatBadge) {
              const i = elements[0].index;
              floatBadge.textContent = `${perfChart.data.labels[i]} ${period.year} • ${formatMAD(perfChart.data.datasets[0].data[i])}`;
            }
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: "#080D18",
              borderColor: "rgba(22, 139, 255, 0.5)",
              borderWidth: 1,
              callbacks: { label: (c) => `${formatMAD(c.parsed.y)}` }
            }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: "#94A3B8", font: { size: 9.5 } } },
            y: { beginAtZero: true, border: { display: false }, grid: { color: "rgba(255,255,255,0.06)" }, ticks: { color: "#94A3B8", font: { size: 9.5 }, callback: (v) => `${Math.round(v / 1000)}k` } }
          }
        }
      });

      const rangeSel = document.getElementById("perfRangeSelect");
      if (rangeSel) {
        rangeSel.onchange = function () {
          const s = buildRealRevenueSeries(this.value);
          updatePerfHeader(s);
          perfChart.data.labels = s.labels;
          perfChart.data.datasets[0].data = s.rev;
          perfChart.update();
        };
      }
    }

    renderRecentActivity({ locations: filteredLocations, maintenances: filteredMaintenances, factures: filteredFactures, clients: allData.clients }, allData, periodLabel);
    renderTopVehicles(filteredLocations, allData.voitures);

    // Toujours partir de la date système actuelle à l'ouverture (avec détection auto du changement de jour)
    const monthsShortCalFR = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
    let todayRef = new Date();
    let calYear = todayRef.getFullYear();
    let calMonth = todayRef.getMonth();
    let selectedDay = todayRef.getDate();

    const syncTodayChip = () => {
      setTxt("calTodayChip", `Aujourd'hui • ${todayRef.getDate()} ${monthsShortCalFR[todayRef.getMonth()]} ${todayRef.getFullYear()}`);
    };
    syncTodayChip();

    function renderCalendar() {
      const grid = document.getElementById("calDaysGrid");
      const titleEl = document.getElementById("calMonthTitle");
      if (!grid || !titleEl) return;
      titleEl.textContent = `${monthsFR[calMonth]} ${calYear}`;
      grid.innerHTML = "";

      const mm = String(calMonth + 1).padStart(2, "0");
      const prefix = `${calYear}-${mm}-`;
      const events = {};
      allData.locations.forEach((l) => {
        if (l.dateDebut && l.dateDebut.startsWith(prefix)) events[Number(l.dateDebut.slice(8, 10))] = { title: `Location ${l.id}`, time: `${l.dateDebut} → ${l.dateFin}` };
      });
      allData.maintenances.forEach((m) => {
        if (m.date && m.date.startsWith(prefix)) {
          const d = Number(m.date.slice(8, 10));
          if (!events[d]) events[d] = { title: m.type, time: `${m.garage} • ${formatMAD(m.cout)}` };
        }
      });

      const firstDay = new Date(calYear, calMonth, 1).getDay();
      const offset = (firstDay + 6) % 7;
      const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
      const prevDays = new Date(calYear, calMonth, 0).getDate();
      if (selectedDay > daysInMonth) selectedDay = daysInMonth;

      for (let i = offset - 1; i >= 0; i--) {
        const prevDateNum = prevDays - i;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "cal-day-btn muted";
        b.textContent = String(prevDateNum);
        b.addEventListener("click", () => {
          calMonth--;
          if (calMonth < 0) { calMonth = 11; calYear--; }
          selectedDay = prevDateNum;
          renderCalendar();
        });
        grid.appendChild(b);
      }
      for (let d = 1; d <= daysInMonth; d++) {
        const b = document.createElement("button");
        b.type = "button";
        const isToday = calYear === todayRef.getFullYear() && calMonth === todayRef.getMonth() && d === todayRef.getDate();
        b.className = "cal-day-btn" + (d === selectedDay ? " selected" : "") + (isToday ? " today-mark" : "") + (events[d] ? " has-event" : "");
        b.textContent = String(d);
        b.addEventListener("click", () => { selectedDay = d; renderCalendar(); });
        grid.appendChild(b);
      }
      const totalCells = offset + daysInMonth;
      const trailing = (7 - (totalCells % 7)) % 7;
      for (let t = 1; t <= trailing; t++) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "cal-day-btn muted";
        b.textContent = String(t);
        b.addEventListener("click", () => {
          calMonth++;
          if (calMonth > 11) { calMonth = 0; calYear++; }
          selectedDay = t;
          renderCalendar();
        });
        grid.appendChild(b);
      }
      const ev = events[selectedDay] || { title: `Planning du ${selectedDay} ${monthsShortCalFR[calMonth]}`, time: "Aucune échéance enregistrée" };
      setTxt("calEventTitle", ev.title);
      setTxt("calEventTime", ev.time);
    }

    const stepMonth = (delta) => {
      let curM = period.month !== "all" && period.month !== "active" ? parseInt(period.month, 10) : todayRef.getMonth();
      let curY = period.year;
      curM += delta;
      if (curM < 0) { curM = 11; curY--; }
      if (curM > 11) { curM = 0; curY++; }
      savePeriodState(curM, curY);
      refreshDashboardSafely();
    };

    const stepCalendarOnly = (delta) => {
      const grid = document.getElementById("calDaysGrid");
      if (grid) grid.style.opacity = "0.35";
      calMonth += delta;
      if (calMonth < 0) { calMonth = 11; calYear--; }
      if (calMonth > 11) { calMonth = 0; calYear++; }
      const maxD = new Date(calYear, calMonth + 1, 0).getDate();
      if (selectedDay > maxD) selectedDay = maxD;
      setTimeout(() => {
        renderCalendar();
        if (grid) grid.style.opacity = "1";
      }, 90);
    };

    if (filterSelect) {
      filterSelect.onchange = function () {
        savePeriodState(this.value, yearSelect ? parseInt(yearSelect.value, 10) : period.year);
        refreshDashboardSafely();
      };
    }
    if (yearSelect) {
      yearSelect.onchange = function () {
        savePeriodState(filterSelect ? filterSelect.value : period.month, parseInt(this.value, 10));
        refreshDashboardSafely();
      };
    }
    const prevBtn = document.getElementById("cockpitPrevMonth");
    const nextBtn = document.getElementById("cockpitNextMonth");
    if (prevBtn) prevBtn.onclick = () => stepMonth(-1);
    if (nextBtn) nextBtn.onclick = () => stepMonth(1);

    const calPrev = document.getElementById("calPrevMonth");
    const calNext = document.getElementById("calNextMonth");
    if (calPrev) calPrev.onclick = () => stepCalendarOnly(-1);
    if (calNext) calNext.onclick = () => stepCalendarOnly(1);
    renderCalendar();

    // Vérification automatique du changement de jour système (sans rechargement manuel)
    if (!window.__aresDayWatcher) {
      window.__aresDayWatcher = setInterval(() => {
        const now = new Date();
        if (
          now.getDate() !== todayRef.getDate() ||
          now.getMonth() !== todayRef.getMonth() ||
          now.getFullYear() !== todayRef.getFullYear()
        ) {
          todayRef = now;
          calYear = now.getFullYear();
          calMonth = now.getMonth();
          selectedDay = now.getDate();
          syncTodayChip();
          renderCalendar();
        }
      }, 60000);
    }

    initMoroccoTelemetryMap(allData);
    renderLuxShowcaseAndChevrons(allData);
  }

  /* ==========================================================================
     FLOTTE ARES SÉLECTIONNÉE & RÉPARTITION DE FLOTTE LUX (CHEVRONS HORIZONTAUX)
     ========================================================================== */
  const LUX_MODELS = [
    {
      key: "porsche",
      name: "Porsche Cayenne",
      category: "SUV Prestige",
      carClass: "car-porsche",
      carUrl: "https://a.storyblok.com/f/329189/1000x392/8a9b5ece7e/westwoodnew-cayenne01.png",
      logoUrl: "https://1000logos.net/wp-content/uploads/2018/02/Porsche-Logo.png",
      logoInvert: false,
      defaultCity: "Casablanca"
    },
    {
      key: "range rover",
      name: "Range Rover Sport",
      category: "Luxe Hybride",
      carClass: "car-rangerover",
      carUrl: "https://img.sm360.ca/images/newcar/ca/2025/land-rover/range-rover-sport-phev/dynamic-se/suv/main/2025_Land-Rover_Ranger-Rover-Sport_Mphev_1-SE_EXT_001_main.png",
      logoUrl: "https://pngimg.com/uploads/land_rover/land_rover_PNG79.png",
      logoInvert: true,
      defaultCity: "Rabat"
    },
    {
      key: "audi",
      name: "Audi RS Q8",
      category: "Sport Performance",
      carClass: "car-audi",
      carUrl: "https://cdn-xy.drivek.com/eyJidWNrZXQiOiJkYXRhay1jZG4teHkiLCJlZGl0cyI6e30sImtleSI6ImNvbmZpZ3VyYXRvci1pbWdzL2NhcnMva203N19mci84MDAvQVVESS9ROC81MTI3M19TVVYtVlAtNS1QT1JURVMvbm9pci1teXRoaWMtbWV0YWxsaXNlLnBuZyJ9",
      logoUrl: "https://upload.wikimedia.org/wikipedia/commons/9/92/Audi-Logo_2016.svg",
      logoInvert: true,
      defaultCity: "Marrakech"
    }
  ];

  let selectedLuxKey = "porsche";

  function renderLuxShowcaseAndChevrons(allData) {
    const stripEl = document.getElementById("aresFleetStrip");
    const luxHost = document.getElementById("aresCategoryPills");
    const voitures = allData.voitures || [];
    const locations = allData.locations || [];
    const clients = allData.clients || [];
    const clientMap = Object.fromEntries(clients.map((c) => [c.id, c]));
    const totalFleet = Math.max(1, voitures.length);

    const enriched = LUX_MODELS.map((m) => {
      const matchedCars = voitures.filter((v) =>
        `${v.marque || ""} ${v.modele || ""}`.toLowerCase().includes(m.key)
      );
      const matchedLocs = locations.filter((l) =>
        matchedCars.some((c) => c.id === l.voitureId)
      );
      const primaryCar = matchedCars[0] || null;
      const activeLoc = matchedLocs.find((l) => l.statut === "En cours" || l.statut === "Réservée");
      const cli = activeLoc ? clientMap[activeLoc.clientId] : null;
      const status = primaryCar ? primaryCar.statut : "Disponible";
      const city = (cli && cli.ville) ? cli.ville : m.defaultCity;
      const count = matchedCars.length;
      const sharePct = Math.round((count / totalFleet) * 100);
      return { ...m, matchedCars, matchedLocs, primaryCar, status, city, count, sharePct };
    });

    if (stripEl) {
      stripEl.innerHTML = enriched.map((v) => {
        const isSelected = v.key === selectedLuxKey;
        const stCls = v.status === "Disponible" ? "ok" : v.status === "Louée" ? "rented" : "maint";
        const priceTxt = v.primaryCar ? formatMAD(v.primaryCar.prixJour) + "/j" : "Sur demande";
        return `
          <article class="ares-fleet-card ${isSelected ? "is-selected" : ""}" data-lux-key="${v.key}" tabindex="0" role="button" aria-pressed="${isSelected}">
            <div class="ares-fleet-head">
              <div>
                <strong>${v.name}</strong>
                <small class="ares-fleet-sub">${v.category} • ${priceTxt}</small>
              </div>
              <div class="ares-fleet-logo-badge">
                <img src="${v.logoUrl}" alt="${v.name} logo" class="ares-fleet-logo ${v.logoInvert ? "invert-logo" : ""}" onerror="this.style.display='none'">
              </div>
            </div>
            <div class="ares-fleet-car-stage">
              <img src="${v.carUrl}" alt="${v.name}" class="ares-fleet-car ${v.carClass}" onerror="this.style.opacity='0.25'">
            </div>
            <div class="ares-fleet-foot">
              <span class="ares-fleet-loc">${v.city} • ${v.matchedLocs.length} loc.</span>
              <span class="ares-fleet-status-pill ${stCls}">${v.status}</span>
            </div>
          </article>
        `;
      }).join("");

      stripEl.querySelectorAll("[data-lux-key]").forEach((card) => {
        const selectCard = () => {
          selectedLuxKey = card.getAttribute("data-lux-key");
          renderLuxShowcaseAndChevrons(allData);
        };
        card.addEventListener("click", selectCard);
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectCard(); }
        });
      });
    }

    if (luxHost) {
      const makeChevronChain = (active) => {
        const shapes = [false, true, false, true, false];
        return `<div class="ares-lux-chevrons ${active ? "is-active" : ""}" aria-hidden="true">` +
          shapes.map((filled, idx) =>
            `<svg class="lux-chev ${filled ? "filled" : "outlined"}" style="--chev-i:${idx};" viewBox="0 0 28 42" fill="none">
              <path d="M4 4 L17 21 L4 38 H14 L26 21 L14 4 Z" />
            </svg>`
          ).join("") +
          `</div>`;
      };

      luxHost.className = "ares-lux-flow-wrap";
      luxHost.innerHTML = enriched.map((v, idx) => {
        const isSelected = v.key === selectedLuxKey;
        const cardHtml = `
          <article class="ares-lux-vehicle-card ${isSelected ? "is-selected" : ""}" data-lux-key="${v.key}" tabindex="0" role="button">
            <div class="ares-lux-card-head">
              <div class="ares-lux-brand-wrap">
                <span class="ares-lux-logo-chip">
                  <img src="${v.logoUrl}" alt="${v.name} logo" class="ares-lux-logo ${v.logoInvert ? "invert-logo" : ""}" onerror="this.parentElement.style.display='none'">
                </span>
                <strong>${v.name}</strong>
              </div>
              <span class="ares-lux-share">${v.count} véh. (${v.sharePct}%)</span>
            </div>
            <div class="ares-lux-car-stage">
              <img src="${v.carUrl}" alt="${v.name}" class="ares-lux-car-img ${v.carClass}" onerror="this.style.opacity='0.25'">
            </div>
            <div class="ares-lux-card-foot">
              <span>${v.matchedLocs.length} location(s)</span>
              <span>${v.city}</span>
            </div>
          </article>
        `;
        return idx < enriched.length - 1 ? cardHtml + makeChevronChain(isSelected || enriched[idx + 1].key === selectedLuxKey) : cardHtml;
      }).join("");

      luxHost.querySelectorAll("[data-lux-key]").forEach((card) => {
        card.addEventListener("click", () => {
          selectedLuxKey = card.getAttribute("data-lux-key");
          renderLuxShowcaseAndChevrons(allData);
        });
      });
    }
  }

  /* ==========================================================================
     CARTE TÉLÉMÉTRIE MAROC — POSITIONS RÉELLES, STATUTS COULEUR & FILTRES
     ========================================================================== */
  let aresLeafletMap = null;
  function initMoroccoTelemetryMap(allData) {
    const mapEl = document.getElementById("aresMoroccoMap");
    const chipsEl = document.getElementById("moroccoCityChips");
    if (!mapEl) return;

    const CITY_COORDS = {
      "Casablanca": { lat: 33.5731, lng: -7.5898 },
      "Rabat": { lat: 34.0209, lng: -6.8416 },
      "Marrakech": { lat: 31.6295, lng: -7.9811 },
      "Tanger": { lat: 35.7595, lng: -5.8340 },
      "Agadir": { lat: 30.4278, lng: -9.5981 },
      "Fès": { lat: 34.0181, lng: -5.0078 }
    };
    const cityNames = Object.keys(CITY_COORDS);
    const clientMap = Object.fromEntries((allData.clients || []).map((c) => [c.id, c]));
    const activeLocByCar = {};
    (allData.locations || []).forEach((l) => {
      if (l.statut === "En cours" || l.statut === "Réservée") activeLocByCar[l.voitureId] = l;
    });

    const markersData = (allData.voitures || []).map((v, idx) => {
      const loc = activeLocByCar[v.id];
      const cli = loc ? clientMap[loc.clientId] : null;
      const hasRealGps = Number.isFinite(Number(v.gpsLat)) && Number.isFinite(Number(v.gpsLng));
      const city = (cli && CITY_COORDS[cli.ville]) ? cli.ville : cityNames[idx % cityNames.length];
      const base = CITY_COORDS[city];

      const rawStatus = v.statut || "Disponible";
      const statusBucket =
        rawStatus === "Disponible"
          ? "available"
          : (rawStatus === "En maintenance" || rawStatus === "Hors service")
            ? "maintenance"
            : "rented";

      const angle = (idx * 137.5 * Math.PI) / 180;
      const spread = 0.045 + (idx % 3) * 0.025;
      const lat = hasRealGps ? Number(v.gpsLat) : base.lat + Math.sin(angle) * spread;
      const lng = hasRealGps ? Number(v.gpsLng) : base.lng + Math.cos(angle) * spread;

      return {
        id: v.id,
        plate: v.immatriculation || v.id || `ARES-${100 + idx}`,
        model: `${v.marque || ""} ${v.modele || ""}`.trim(),
        status: rawStatus,
        statusBucket,
        client: cli ? `${cli.prenom || ""} ${cli.nom || ""}`.trim() : "Parc ARES (Agence)",
        city,
        sourceLabel: hasRealGps ? "GPS temps réel" : "Dernière position enregistrée",
        hasRealGps,
        lat,
        lng,
        locRef: loc ? loc.id : null
      };
    });

    const setPreview = (m) => {
      if (!m) return;
      const t = document.getElementById("moroccoPreviewTitle");
      const meta = document.getElementById("moroccoPreviewMeta");
      const eta = document.getElementById("moroccoPreviewEta");
      const badge = document.querySelector(".morocco-live-pill");
      if (t) t.textContent = `${m.model} • ${m.plate}`;
      if (meta) {
        meta.textContent = `${m.city} (${m.lat.toFixed(3)}, ${m.lng.toFixed(3)}) — ${m.client} • Statut : ${m.status}` +
          (m.locRef ? ` • Contrat ${m.locRef}` : "");
      }
      if (eta) eta.textContent = m.status;
      if (badge) {
        badge.innerHTML = `<i aria-hidden="true"></i> ${m.sourceLabel.toUpperCase()}`;
      }
    };
    if (markersData.length) setPreview(markersData[0]);

    if (chipsEl) {
      chipsEl.innerHTML =
        `<button type="button" class="morocco-city-chip active" data-city="all"><strong>Toutes les villes</strong><small>${markersData.length} véhicule(s) suivis</small></button>` +
        cityNames.map((city) => {
          const cnt = markersData.filter((m) => m.city === city).length;
          return `<button type="button" class="morocco-city-chip" data-city="${city}"><strong>${city}</strong><small>${cnt} véhicule(s)</small></button>`;
        }).join("");
    }

    if (typeof window.L === "undefined") {
      mapEl.innerHTML = '<div style="height:100%;display:grid;place-items:center;color:#94A3B8;font-size:0.82rem;">Carte hors-ligne • ' + markersData.length + ' véhicules localisés au Maroc</div>';
      return;
    }

    if (aresLeafletMap) {
      try { aresLeafletMap.remove(); } catch (_) { }
      aresLeafletMap = null;
    }

    aresLeafletMap = window.L.map(mapEl, {
      center: [32.4, -6.9],
      zoom: 5.7,
      zoomControl: true,
      attributionControl: true
    });

    window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap"
    }).addTo(aresLeafletMap);

    const routesGroup = window.L.layerGroup().addTo(aresLeafletMap);
    const markersGroup = window.L.layerGroup().addTo(aresLeafletMap);

    const primaryCorridor = [
      [CITY_COORDS["Tanger"].lat, CITY_COORDS["Tanger"].lng],
      [CITY_COORDS["Rabat"].lat, CITY_COORDS["Rabat"].lng],
      [CITY_COORDS["Casablanca"].lat, CITY_COORDS["Casablanca"].lng],
      [CITY_COORDS["Marrakech"].lat, CITY_COORDS["Marrakech"].lng],
      [CITY_COORDS["Agadir"].lat, CITY_COORDS["Agadir"].lng]
    ];
    const altCorridor = [
      [CITY_COORDS["Rabat"].lat, CITY_COORDS["Rabat"].lng],
      [CITY_COORDS["Fès"].lat, CITY_COORDS["Fès"].lng],
      [CITY_COORDS["Marrakech"].lat, CITY_COORDS["Marrakech"].lng]
    ];

    window.L.polyline(primaryCorridor, { color: "#168BFF", weight: 3.2, opacity: 0.82 }).addTo(routesGroup);
    window.L.polyline(altCorridor, { color: "#38bdf8", weight: 2, opacity: 0.45, dashArray: "6 6" }).addTo(routesGroup);

    const drawMarkers = (cityFilter) => {
      markersGroup.clearLayers();
      const visible = cityFilter === "all" ? markersData : markersData.filter((m) => m.city === cityFilter);
      visible.forEach((m) => {
        const icon = window.L.divIcon({
          className: "ares-map-pin-wrap",
          html: `<div class="ares-map-pin ${m.statusBucket}"><span class="ares-pin-plate">${m.plate}</span></div>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11]
        });
        const marker = window.L.marker([m.lat, m.lng], { icon }).addTo(markersGroup);
        marker.bindTooltip(
          `<strong>${m.plate}</strong> • ${m.model}<br>${m.city} — ${m.status} (${m.sourceLabel})`,
          { direction: "top", offset: [0, -12], className: "ares-leaflet-tt" }
        );
        marker.on("click", () => {
          setPreview(m);
          aresLeafletMap.flyTo([m.lat, m.lng], 8, { duration: 0.6 });
        });
      });
    };
    drawMarkers("all");

    if (chipsEl) {
      chipsEl.querySelectorAll(".morocco-city-chip").forEach((btn) => {
        btn.onclick = () => {
          chipsEl.querySelectorAll(".morocco-city-chip").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          const city = btn.getAttribute("data-city");
          drawMarkers(city);
          if (city === "all") {
            if (markersData[0]) setPreview(markersData[0]);
            aresLeafletMap.flyTo([32.4, -6.9], 5.7, { duration: 0.6 });
          } else {
            const firstInCity = markersData.find((m) => m.city === city);
            if (firstInCity) setPreview(firstInCity);
            const c = CITY_COORDS[city];
            if (c) aresLeafletMap.flyTo([c.lat, c.lng], 8, { duration: 0.6 });
          }
        };
      });
    }

    let routesVisible = true;
    const toggleBtn = document.getElementById("moroccoToggleRoutes");
    if (toggleBtn) {
      toggleBtn.onclick = () => {
        routesVisible = !routesVisible;
        if (routesVisible) { routesGroup.addTo(aresLeafletMap); } else { routesGroup.remove(); }
        toggleBtn.classList.toggle("active", routesVisible);
        toggleBtn.textContent = routesVisible ? "Itinéraires ON" : "Itinéraires OFF";
      };
    }
    const resetBtn = document.getElementById("moroccoResetZoom");
    if (resetBtn) {
      resetBtn.onclick = () => {
        drawMarkers("all");
        chipsEl?.querySelectorAll(".morocco-city-chip").forEach((b) => b.classList.toggle("active", b.getAttribute("data-city") === "all"));
        aresLeafletMap.flyTo([32.4, -6.9], 5.7, { duration: 0.6 });
      };
    }
    setTimeout(() => aresLeafletMap?.invalidateSize(), 220);
  }

  function refreshDashboardSafely() {
    if (typeof Chart !== "undefined" && typeof Chart.getChart === "function") {
      document.querySelectorAll("canvas").forEach((c) => { const inst = Chart.getChart(c); if (inst) inst.destroy(); });
    }
    initDashboard();
  }

  window.addEventListener("storage", (e) => { if (e.key && e.key.startsWith("autofleet_")) refreshDashboardSafely(); });
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDashboard);
  } else {
    initDashboard();
  }
  (() => {
    const charts = {};

    function readEntity(keys, fallback) {
      for (const k of keys) {
        try {
          const raw = localStorage.getItem(k);
          if (!raw) continue;
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length) return parsed;
          if (parsed && Array.isArray(parsed.data) && parsed.data.length) return parsed.data;
        } catch (_) { }
      }
      return fallback;
    }

    function makeStripePattern(color, bg = "#ffffff") {
      const pCanvas = document.createElement("canvas");
      pCanvas.width = 10;
      pCanvas.height = 10;
      const pCtx = pCanvas.getContext("2d");
      pCtx.fillStyle = bg;
      pCtx.fillRect(0, 0, 10, 10);
      pCtx.strokeStyle = color;
      pCtx.lineWidth = 4.2;
      pCtx.beginPath();
      pCtx.moveTo(0, 10);
      pCtx.lineTo(10, 0);
      pCtx.stroke();
      return pCtx.createPattern(pCanvas, "repeat");
    }

    function mountChart(id, config) {
      const canvas = document.getElementById(id);
      if (!canvas || typeof Chart === "undefined") return;
      if (charts[id]) charts[id].destroy();
      charts[id] = new Chart(canvas.getContext("2d"), config);
    }

    function renderAllCrudCharts() {
      // Adaptez ces clés si vos fichiers CRUD utilisent d'autres noms dans localStorage
      const vehicles = readEntity(
        ["ares_vehicles", "vehicles", "ares_vehicules", "vehicules"],
        [
          { fuel: "Diesel", status: "Disponible", city: "Casablanca", km: 18000, price: 950 },
          { fuel: "Diesel", status: "Loué", city: "Rabat", km: 32000, price: 1100 },
          { fuel: "Diesel", status: "Maintenance", city: "Marrakech", km: 54000, price: 890 },
          { fuel: "Essence", status: "Disponible", city: "Casablanca", km: 12000, price: 1250 },
          { fuel: "Essence", status: "Loué", city: "Tanger", km: 27000, price: 1050 },
          { fuel: "Hybride", status: "Disponible", city: "Casablanca", km: 8500, price: 1350 },
          { fuel: "Hybride", status: "Disponible", city: "Rabat", km: 14000, price: 1200 },
          { fuel: "Hybride", status: "Loué", city: "Agadir", km: 21000, price: 1150 },
          { fuel: "Hybride", status: "Disponible", city: "Casablanca", km: 6000, price: 1450 },
          { fuel: "Hybride", status: "Loué", city: "Marrakech", km: 19500, price: 1300 },
          { fuel: "Hybride", status: "Disponible", city: "Tanger", km: 11000, price: 1220 },
          { fuel: "Électrique", status: "Disponible", city: "Casablanca", km: 4200, price: 1600 }
        ]
      );

      const invoices = readEntity(
        ["ares_invoices", "invoices", "ares_factures", "factures"],
        [
          { city: "Casablanca", amount: 6400 },
          { city: "Rabat", amount: 3400 },
          { city: "Marrakech", amount: 2608 },
          { city: "Tanger", amount: 1800 }
        ]
      );

      const rentals = readEntity(
        ["ares_rentals", "rentals", "ares_locations", "locations"],
        [
          { days: 2 }, { days: 3 }, { days: 1 }, { days: 5 }, { days: 6 },
          { days: 4 }, { days: 8 }, { days: 10 }, { days: 14 }, { days: 3 }, { days: 7 }
        ]
      );

      // 1. Donut rayé (Motorisation)
      const fuels = [
        { key: "Diesel", color: "#168BFF" },
        { key: "Essence", color: "#FF1738" },
        { key: "Hybride", color: "#38BDF8" },
        { key: "Électrique", color: "#94A3B8" }
      ];
      const fuelCounts = fuels.map((f) =>
        vehicles.filter((v) => String(v.fuel || v.carburant || "").toLowerCase().includes(f.key.slice(0, 4).toLowerCase())).length
      );
      const totalVehicles = vehicles.length || 1;
      const donutTotalEl = document.getElementById("donutTotalValue");
      if (donutTotalEl) donutTotalEl.textContent = String(vehicles.length);

      const legendHost = document.getElementById("donutLegendCards");
      if (legendHost) {
        legendHost.innerHTML = fuels
          .map((f, i) => {
            const count = fuelCounts[i];
            const pct = Math.round((count / totalVehicles) * 100);
            return `
            <div class="ares-legend-pill">
              <div class="ares-legend-left">
                <span class="ares-legend-dot" style="background:${f.color}"></span>
                <div>
                  <strong>${f.key}</strong>
                  <small>${count}/${vehicles.length}</small>
                </div>
              </div>
              <span class="ares-legend-pct">${pct}%</span>
            </div>
          `;
          })
          .join("");
      }

      mountChart("chartMotorisationDonut", {
        type: "doughnut",
        data: {
          labels: fuels.map((f) => f.key),
          datasets: [
            {
              data: fuelCounts,
              backgroundColor: fuels.map((f) => makeStripePattern(f.color)),
              borderColor: "#ffffff",
              borderWidth: 2,
              hoverOffset: 4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "58%",
          plugins: { legend: { display: false } }
        }
      });

      // 2. Pie chart (Statuts)
      const statusMap = {};
      vehicles.forEach((v) => {
        const s = v.status || v.statut || "Disponible";
        statusMap[s] = (statusMap[s] || 0) + 1;
      });
      mountChart("chartStatutsPie", {
        type: "pie",
        data: {
          labels: Object.keys(statusMap),
          datasets: [
            {
              data: Object.values(statusMap),
              backgroundColor: ["#168BFF", "#FF1738", "#38BDF8", "#64748B"]
            }
          ]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });

      // 3. Bar chart (Revenus par agence)
      const cityTotals = {};
      invoices.forEach((inv) => {
        const c = inv.city || inv.ville || inv.agence || "Casablanca";
        const val = Number(inv.amount ?? inv.total ?? inv.montant ?? 0);
        cityTotals[c] = (cityTotals[c] || 0) + val;
      });
      mountChart("chartRevenusBar", {
        type: "bar",
        data: {
          labels: Object.keys(cityTotals),
          datasets: [
            {
              label: "Revenus (DH)",
              data: Object.values(cityTotals),
              backgroundColor: "#168BFF",
              borderRadius: 8
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } }
        }
      });

      // 4. Histogramme (Durées de location)
      const bins = [0, 0, 0, 0]; // 1-3j, 4-7j, 8-14j, 15j+
      rentals.forEach((r) => {
        const d = Number(r.days ?? r.duree ?? 1);
        if (d <= 3) bins[0]++;
        else if (d <= 7) bins[1]++;
        else if (d <= 14) bins[2]++;
        else bins[3]++;
      });
      mountChart("chartDureesHisto", {
        type: "bar",
        data: {
          labels: ["1–3 j", "4–7 j", "8–14 j", "15+ j"],
          datasets: [
            {
              label: "Locations",
              data: bins,
              backgroundColor: "#38BDF8",
              barPercentage: 1,
              categoryPercentage: 0.96,
              borderColor: "#0F172A",
              borderWidth: 1
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } }
        }
      });

      // 5. Scatter chart (Km vs Tarif / jour)
      const points = vehicles.map((v) => ({
        x: Number(v.km ?? v.kilometrage ?? 15000),
        y: Number(v.price ?? v.prixJour ?? v.tarif ?? 1000)
      }));
      mountChart("chartKmTarifScatter", {
        type: "scatter",
        data: {
          datasets: [
            {
              label: "Véhicules",
              data: points,
              backgroundColor: "#FF1738",
              pointRadius: 5
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: { title: { display: true, text: "Kilométrage (km)" } },
            y: { title: { display: true, text: "Tarif / jour (DH)" } }
          }
        }
      });
    }

    document.addEventListener("DOMContentLoaded", renderAllCrudCharts);
    document.getElementById("aresRefreshChartsBtn")?.addEventListener("click", renderAllCrudCharts);
    window.addEventListener("storage", renderAllCrudCharts);
    window.aresRenderCrudCharts = renderAllCrudCharts;
  })();
  const months = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];
  const revenueSeries = [0, 0, 0, 0, 0, 0, 4200, 9600, 8900, 11800, 5900, 14208];

  mountChart("chartRevenusLine", {
    type: "line",
    data: {
      labels: months,
      datasets: [
        {
          label: "Revenus (DH)",
          data: revenueSeries,
          borderColor: "#FF1738",
          backgroundColor: "rgba(255, 23, 56, 0.12)",
          fill: true,
          tension: 0.35,
          pointRadius: 3.5,
          pointBackgroundColor: "#FF1738"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } }
    }
  });
  function getOrCreateDonutTooltip() {
    let el = document.getElementById("aresDonutTooltip");
    if (!el) {
      el = document.createElement("div");
      el.id = "aresDonutTooltip";
      document.body.appendChild(el);
    }
    return el;
  }

  const donutCenterPlugin = {
    id: "aresDonutCenterPlugin",
    afterDraw(chart) {
      const { ctx, chartArea } = chart;
      if (!chartArea) return;

      const total = chart.data.datasets[0]?.data?.reduce((a, b) => a + b, 0) ?? 0;
      const cx = (chartArea.left + chartArea.right) / 2;
      const cy = (chartArea.top + chartArea.bottom) / 2;
      const radius = Math.min(chartArea.right - chartArea.left, chartArea.bottom - chartArea.top) * 0.29;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = "#0f172a";
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.font = "800 26px Manrope, Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(total), cx, cy - 8);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "600 11px Inter, sans-serif";
      ctx.fillText("Parc", cx, cy + 14);
      ctx.restore();
    }
  };

  const tooltipEl = getOrCreateDonutTooltip();

  mountChart("chartMotorisationDonut", {
    type: "doughnut",
    plugins: [donutCenterPlugin],
    data: {
      labels: fuels.map((f) => f.key),
      datasets: [
        {
          data: fuelCounts,
          backgroundColor: fuels.map((f) => makeStripePattern(f.color)),
          borderColor: "#ffffff",
          borderWidth: 2,
          hoverOffset: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "58%",
      plugins: {
        legend: { display: false },
        tooltip: {
          enabled: false,
          external({ chart, tooltip }) {
            if (tooltip.opacity === 0) {
              tooltipEl.style.opacity = "0";
              return;
            }
            const rect = chart.canvas.getBoundingClientRect();
            const item = tooltip.dataPoints?.[0];
            if (!item) return;

            const color = fuels[item.dataIndex]?.color || "#168BFF";
            tooltipEl.innerHTML = `
            <span style="display:inline-flex;align-items:center;gap:7px;">
              <i style="width:9px;height:9px;border-radius:2px;background:${color};display:inline-block;"></i>
              <span>${item.label}</span>
              <strong style="margin-left:4px;">${item.formattedValue}</strong>
            </span>
          `;
            tooltipEl.style.left = `${rect.left + tooltip.caretX}px`;
            tooltipEl.style.top = `${rect.top + tooltip.caretY - 10}px`;
            tooltipEl.style.opacity = "1";
          }
        }
      }
    }
  });
})();
