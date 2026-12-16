/* ==========================================================================
   dashboard.js — ARES Ultimate Dashboard 100% Connecté aux Données Réelles (Stockage)
   ========================================================================== */
(() => {
  const NEON_LIME = "#B7FF00";
  const formatMAD = (v) => `${Number(v || 0).toLocaleString("fr-FR")} DH`;
  const prefersReducedMotion = () =>
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- MOTEUR MOTION (Framer Motion / Motion CDN avec ressort spring & repli WAAPI) ---
  function motionAnimate(el, keyframes, opts) {
    if (!el || prefersReducedMotion()) return null;
    if (window.Motion && typeof window.Motion.animate === "function") {
      try {
        const finalOpts = Object.assign({}, opts || {});
        if (finalOpts.spring && typeof window.Motion.spring === "function") {
          finalOpts.type = window.Motion.spring;
          finalOpts.stiffness = finalOpts.stiffness || 320;
          finalOpts.damping = finalOpts.damping || 24;
          delete finalOpts.spring;
        }
        return window.Motion.animate(el, keyframes, finalOpts);
      } catch (_) {}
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
      const current = target * eased;
      el.textContent = formatter ? formatter(current) : String(Math.round(current));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // --- LECTURE SÉCURISÉE DES ENTITÉS RÉELLES ---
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
    if (window.DonneesSeed && typeof window.DonneesSeed.seedIfNeeded === "function") {
      window.DonneesSeed.seedIfNeeded(false);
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

  // --- ICÔNES LUCIDE POUR StatsCard ---
  const LUCIDE_ICONS = {
    DollarSign: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    ShoppingBag: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    Car: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L17 10l-2.3-2.6a2 2 0 0 0-1.5-.7H6.8a2 2 0 0 0-1.6.8L3 10.5 2 13v3a1 1 0 0 0 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>',
    Users: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    ArrowUpRight: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>'
  };

  function StatsCard({
    title,
    value,
    change,
    icon: Icon,
    gradient,
    subtitle,
    visualHtml,
    isMini,
    countTarget,
    formatter,
    iconColor,
    iconBg,
    delay,
    neutralChange
  }) {
    const card = document.createElement("article");
    card.className = "glass-card" + (isMini ? " mini" : "");
    if (gradient) card.style.background = gradient;

    const iconSvg = typeof Icon === "string" ? (LUCIDE_ICONS[Icon] || Icon) : "";
    const changeDisplay = neutralChange ? change : `${LUCIDE_ICONS.ArrowUpRight} ${change}`;

    card.innerHTML =
      '<div class="stats-card-head">' +
      '  <div class="stats-title-wrap">' +
      '    <span class="stats-icon-badge" style="color:' + (iconColor || "#B7FF00") + ";background:" + (iconBg || "rgba(183,255,0,0.14)") + ';">' + iconSvg + "</span>" +
      "    <div>" +
      '      <p class="stats-title">' + title + "</p>" +
      (subtitle ? '<span class="stats-sub">' + subtitle + "</span>" : "") +
      "    </div>" +
      "  </div>" +
      "</div>" +
      '<div class="stats-body">' +
      "  <div>" +
      '    <h2 class="stats-value">' + value + "</h2>" +
      '    <p class="stats-change' + (neutralChange ? " neutral" : "") + '">' + changeDisplay + "</p>" +
      "  </div>" +
      (visualHtml || "") +
      "</div>";

    motionAnimate(card, { opacity: [0, 1], y: [14, 0] }, { duration: 0.46, delay: delay || 0, spring: true });

    card.addEventListener("pointerenter", () => {
      motionAnimate(card, { y: -5 }, { duration: 0.24, spring: true });
    });
    card.addEventListener("pointerleave", () => {
      motionAnimate(card, { y: 0 }, { duration: 0.28, spring: true });
    });

    const valEl = card.querySelector(".stats-value");
    if (typeof countTarget === "number") {
      animateCounter(valEl, countTarget, 700, formatter);
    }

    return card;
  }

  function mountKpiStatsCards(data, metrics) {
    const col = document.getElementById("kpiStatsColumn");
    if (!col) return;
    col.innerHTML = "";

    const sparklineHtml =
      '<svg class="kpi-sparkline" viewBox="0 0 110 38" fill="none">' +
      '  <defs><linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="38" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#B7FF00" stop-opacity="0.34"/><stop offset="100%" stop-color="#B7FF00" stop-opacity="0"/></linearGradient></defs>' +
      '  <path d="M2 30 C 18 28, 28 18, 44 22 C 58 26, 68 12, 82 14 C 94 16, 100 6, 108 4 L 108 38 L 2 38 Z" fill="url(#sparkFill)"/>' +
      '  <path d="M2 30 C 18 28, 28 18, 44 22 C 58 26, 68 12, 82 14 C 94 16, 100 6, 108 4" stroke="#B7FF00" stroke-width="2.2" stroke-linecap="round"/>' +
      "</svg>";

    const miniBarsHtml =
      '<div class="kpi-mini-bars" aria-hidden="true">' +
      '  <span style="height:36%"></span><span style="height:54%"></span><span style="height:46%"></span>' +
      '  <span style="height:70%"></span><span style="height:62%"></span><span style="height:86%"></span><span style="height:100%"></span>' +
      "</div>";

    const paidShare = metrics.totalBilledTTC > 0
      ? Math.round((metrics.paidFacturesTTC / metrics.totalBilledTTC) * 100)
      : 0;

    const card1 = StatsCard({
      title: "Chiffre d'affaires facturé",
      subtitle: `${data.factures.length} factures enregistrées`,
      value: formatMAD(metrics.totalBilledTTC),
      change: `${paidShare}% encaissé`,
      icon: "DollarSign",
      gradient: "radial-gradient(circle at 86% 90%, rgba(183, 255, 0, 0.16), transparent 58%), linear-gradient(160deg, #191E1B 0%, #111512 100%)",
      visualHtml: sparklineHtml,
      countTarget: metrics.totalBilledTTC,
      formatter: (n) => formatMAD(Math.round(n)),
      delay: 0.05
    });

    const card2 = StatsCard({
      title: "Locations enregistrées",
      value: String(data.locations.length),
      change: `${metrics.activeRentals} en cours`,
      icon: "ShoppingBag",
      iconColor: "#fbbf24",
      iconBg: "rgba(245, 158, 11, 0.16)",
      gradient: "radial-gradient(circle at 88% 20%, rgba(245, 158, 11, 0.12), transparent 58%), linear-gradient(160deg, #191E1B 0%, #111512 100%)",
      visualHtml: miniBarsHtml,
      countTarget: data.locations.length,
      formatter: (n) => String(Math.round(n)),
      delay: 0.11
    });

    const splitRow = document.createElement("div");
    splitRow.className = "kpi-split-row";

    const card3 = StatsCard({
      title: "Véhicules en flotte",
      value: String(data.voitures.length),
      change: `${metrics.availPct.toFixed(1)}% dispo`,
      neutralChange: true,
      icon: "Car",
      iconColor: "#FFFFFF",
      iconBg: "rgba(255, 255, 255, 0.09)",
      gradient: "linear-gradient(160deg, #191E1B 0%, #111512 100%)",
      isMini: true,
      countTarget: data.voitures.length,
      formatter: (n) => String(Math.round(n)),
      delay: 0.16
    });
    card3.insertAdjacentHTML("beforeend", `<div class="mini-progress-track"><div class="mini-progress-fill lime" style="width:${Math.min(100, Math.round(metrics.availPct))}%;"></div></div>`);

    const card4 = StatsCard({
      title: "Clients actifs",
      value: String(data.clients.length),
      change: `${data.chauffeurs.length} chauffeurs`,
      icon: "Users",
      iconColor: "#c084fc",
      iconBg: "rgba(168, 85, 247, 0.18)",
      gradient: "radial-gradient(circle at 88% 85%, rgba(168, 85, 247, 0.14), transparent 60%), linear-gradient(160deg, #191E1B 0%, #111512 100%)",
      isMini: true,
      countTarget: data.clients.length,
      formatter: (n) => String(Math.round(n)),
      delay: 0.21
    });
    card4.insertAdjacentHTML("beforeend", '<div class="mini-progress-track"><div class="mini-progress-fill purple" style="width:100%;"></div></div>');

    splitRow.appendChild(card3);
    splitRow.appendChild(card4);

    col.appendChild(card1);
    col.appendChild(card2);
    col.appendChild(splitRow);
  }

  function renderRecentActivity(data) {
    const list = document.getElementById("recentActivityList");
    if (!list) return;

    const clientMap = Object.fromEntries(data.clients.map((c) => [c.id, `${c.prenom || ""} ${c.nom || ""}`.trim()]));
    const carMap = Object.fromEntries(data.voitures.map((v) => [v.id, v]));

    const lastLoc = data.locations[0];
    const lastMaint = data.maintenances[0];
    const lastFac = data.factures[0];
    const lastClient = data.clients[0];

    const rows = [];
    if (lastLoc) {
      const car = carMap[lastLoc.voitureId] || {};
      const cliName = clientMap[lastLoc.clientId] || "Client";
      rows.push(
        `<a href="locations.html" class="activity-row">` +
        `  <span class="act-icon green"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L17 10l-2.3-2.6a2 2 0 0 0-1.5-.7H6.8a2 2 0 0 0-1.6.8L3 10.5 2 13v3a1 1 0 0 0 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg></span>` +
        `  <div class="act-text"><strong>Location ${lastLoc.id} <em class="act-status ok">${lastLoc.statut}</em></strong><small>${car.marque || ""} ${car.modele || ""} • ${cliName}</small></div>` +
        `  <span class="act-time">${formatMAD(lastLoc.montantTotal)}</span>` +
        `</a>`
      );
    }
    if (lastMaint) {
      const car = carMap[lastMaint.voitureId] || {};
      rows.push(
        `<a href="../Marwan/maintenances.html" class="activity-row">` +
        `  <span class="act-icon purple"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#c084fc" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg></span>` +
        `  <div class="act-text"><strong>${lastMaint.type} <em class="act-status warn">${lastMaint.statut}</em></strong><small>${car.marque || ""} ${car.modele || ""} • ${lastMaint.garage}</small></div>` +
        `  <span class="act-time">${formatMAD(lastMaint.cout)}</span>` +
        `</a>`
      );
    }
    if (lastFac) {
      const cls = lastFac.statut === "Payée" ? "ok" : "warn";
      rows.push(
        `<a href="factures.html" class="activity-row">` +
        `  <span class="act-icon blue"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></span>` +
        `  <div class="act-text"><strong>Facture ${lastFac.numero} <em class="act-status ${cls}">${lastFac.statut}</em></strong><small>${clientMap[lastFac.clientId] || lastFac.clientId} • ${lastFac.dateEmission}</small></div>` +
        `  <span class="act-time">${formatMAD(lastFac.montantTTC)}</span>` +
        `</a>`
      );
    }
    if (lastClient) {
      rows.push(
        `<a href="../Saad/clients.html" class="activity-row">` +
        `  <span class="act-icon lime"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#B7FF00" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg></span>` +
        `  <div class="act-text"><strong>Client ${lastClient.prenom} ${lastClient.nom} <em class="act-status lime">${lastClient.statut}</em></strong><small>${lastClient.ville} • ${lastClient.telephone}</small></div>` +
        `  <span class="act-time">${lastClient.id}</span>` +
        `</a>`
      );
    }
    if (rows.length) list.innerHTML = rows.join("");
  }

  function renderTopVehicles(data) {
    const grid = document.getElementById("topVehiclesGrid");
    if (!grid || !data.voitures.length) return;

    const counts = {};
    data.locations.forEach((loc) => {
      counts[loc.voitureId] = (counts[loc.voitureId] || 0) + 1;
    });

    const ranked = data.voitures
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
    const data = readEntities();

    // Calculs réels à partir des entités Stockage
    const totalCars = data.voitures.length;
    const dispoCars = data.voitures.filter((v) => v.statut === "Disponible").length;
    const rentedCars = data.voitures.filter((v) => v.statut === "Louée").length;
    const maintCars = data.voitures.filter((v) => v.statut === "En maintenance").length;
    const outCars = data.voitures.filter((v) => v.statut === "Hors service").length;
    const availPct = totalCars > 0 ? (dispoCars / totalCars) * 100 : 0;

    const totalBilledTTC = data.factures.reduce((acc, f) => acc + Number(f.montantTTC || 0), 0);
    const paidFacturesTTC = data.factures
      .filter((f) => f.statut === "Payée")
      .reduce((acc, f) => acc + Number(f.montantTTC || 0), 0);
    const totalRentalsRevenue = data.locations.reduce((acc, l) => acc + Number(l.montantTotal || 0), 0);
    const totalMaintCost = data.maintenances.reduce((acc, m) => acc + Number(m.cout || 0), 0);
    const netProfit = totalBilledTTC - totalMaintCost;
    const activeRentals = data.locations.filter((l) => l.statut === "En cours").length;

    const metrics = {
      totalCars,
      dispoCars,
      rentedCars,
      maintCars,
      outCars,
      availPct,
      totalBilledTTC,
      paidFacturesTTC,
      totalRentalsRevenue,
      totalMaintCost,
      netProfit,
      activeRentals
    };

    // 1. Prénom utilisateur dans le hero
    let displayName = "Wail";
    try {
      const s = window.AutoFleetAuth?.getSession();
      if (s) displayName = (s.nom || s.name || s.username || "Wail").split(/\s+/)[0];
    } catch (_) {}
    const heroName = document.getElementById("heroFirstName");
    if (heroName) heroName.textContent = displayName;

    // 2. Apparition échelonnée
    document.querySelectorAll(".ares-anim-section").forEach((sec, idx) => {
      if (sec.id === "kpiStatsColumn") return;
      motionAnimate(sec, { opacity: [0, 1], y: [16, 0] }, { duration: 0.48, delay: idx * 0.05 });
    });

    document.querySelectorAll(".ares-tap-btn").forEach((btn) => {
      btn.addEventListener("pointerdown", () => motionAnimate(btn, { scale: 0.96 }, { duration: 0.1 }));
      btn.addEventListener("pointerup", () => motionAnimate(btn, { scale: 1 }, { duration: 0.14 }));
      btn.addEventListener("pointerleave", () => motionAnimate(btn, { scale: 1 }, { duration: 0.14 }));
    });

    // 3. KPIs, État de la flotte, Objectif, Bénéfice net, Activités, Top Véhicules
    mountKpiStatsCards(data, metrics);

    const fleetTitle = document.getElementById("fleetPanelTitle");
    if (fleetTitle) fleetTitle.textContent = `État de la flotte (${totalCars})`;
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setTxt("fleetCntDispo", String(dispoCars));
    setTxt("fleetCntLoc", String(rentedCars));
    setTxt("fleetCntMaint", String(maintCars));
    setTxt("fleetCntOut", String(outCars));

    animateCounter(document.getElementById("perfTotalAmount"), totalRentalsRevenue, 780, (n) => formatMAD(Math.round(n)));
    animateCounter(document.getElementById("fleetAvailPercent"), availPct, 700, (n) => `${n.toFixed(1)}%`);

    const latestFacMonth = data.factures.map((f) => (f.dateEmission || "").slice(0, 7)).filter(Boolean).sort().pop() || "2026-12";
    const currentMonthBilled = data.factures
      .filter((f) => (f.dateEmission || "").startsWith(latestFacMonth))
      .reduce((acc, f) => acc + Number(f.montantTTC || 0), 0);
    const monthlyTarget = 12500;
    const goalPct = Math.min(100, Math.round((currentMonthBilled / monthlyTarget) * 100));
    const goalRem = Math.max(0, monthlyTarget - currentMonthBilled);
    setTxt("goalTargetAmount", formatMAD(monthlyTarget));
    setTxt("goalAchievedAmount", formatMAD(currentMonthBilled));
    setTxt("goalRemainingAmount", formatMAD(goalRem));
    setTxt("goalPercentLabel", `${goalPct}%`);

    setTxt("growthHeadline", `Bénéfice net : ${formatMAD(netProfit)}`);
    setTxt("growthSubtext", `Facturé ${formatMAD(totalBilledTTC)} − Entretien ${formatMAD(totalMaintCost)}`);

    renderRecentActivity(data);
    renderTopVehicles(data);

    // 4. Carrousel Hero (5 véhicules avec photos exactes)
    const slides = [
      {
        photo: "assets/images/car-cstatic.png",
        fallback: "assets/images/supplied-1-bigster.png",
        tag: "Porsche Cayenne • Luxe 2025",
        title: "Flotte Premium<br>Contrôle Total",
        sub: `${totalCars} véhicules suivis en direct (${dispoCars} disponibles) et ${data.locations.length} locations enregistrées.`,
        cta: "Voir les véhicules",
        href: "../Marwan/voitures.html"
      },
      {
        photo: "assets/images/vw-touareg.png",
        fallback: "assets/images/car-cstatic.png",
        tag: "Volkswagen Touareg R-Line • SUV",
        title: "Puissance &<br>Confort Exécutif",
        sub: `${formatMAD(totalBilledTTC)} facturés TTC et ${data.maintenances.length} interventions suivies.`,
        cta: "Voir les véhicules",
        href: "../Marwan/voitures.html"
      },
      {
        photo: "assets/images/byd-seal-u.webp",
        fallback: "assets/images/supplied-5-tucson.png",
        tag: "BYD Seal U PHEV • Hybride",
        title: "Mobilité Hybride<br>Nouvelle Génération",
        sub: `${availPct.toFixed(1)}% de disponibilité opérationnelle (${dispoCars} prêts au départ).`,
        cta: "Voir les véhicules",
        href: "../Marwan/voitures.html"
      },
      {
        photo: "assets/images/supplied-1-bigster.png",
        fallback: "assets/images/supplied-5-tucson.png",
        tag: "Dacia Bigster • SUV Hybride",
        title: "Polyvalence &<br>Rentabilité Flotte",
        sub: `${data.clients.length} clients actifs et ${data.chauffeurs.length} chauffeurs dédiés.`,
        cta: "Voir les véhicules",
        href: "../Marwan/voitures.html"
      },
      {
        photo: "assets/images/supplied-5-tucson.png",
        fallback: "assets/images/supplied-1-bigster.png",
        tag: "Hyundai Tucson • SUV",
        title: "SUV & Confort<br>Haute Demande",
        sub: `${formatMAD(netProfit)} de bénéfice net calculé sur les opérations réelles.`,
        cta: "Voir les véhicules",
        href: "../Marwan/voitures.html"
      }
    ];
    let slideIdx = 0;
    let heroPaused = false;

    function renderSlide(idx) {
      slideIdx = (idx + slides.length) % slides.length;
      const s = slides[slideIdx];
      const photoEl = document.getElementById("heroPhotoImg");
      const tagEl = document.getElementById("heroModelTag");
      const titleEl = document.getElementById("heroSlideTitle");
      const subEl = document.getElementById("heroSlideSub");
      const ctaEl = document.getElementById("heroSlideCta");
      if (photoEl) {
        motionAnimate(photoEl, { opacity: [1, 0.2], scale: [1, 0.97] }, { duration: 0.16 });
        setTimeout(() => {
          photoEl.onerror = () => { photoEl.src = s.fallback; };
          photoEl.src = s.photo;
          photoEl.alt = s.tag;
          motionAnimate(photoEl, { opacity: [0.2, 1], scale: [0.97, 1] }, { duration: 0.34 });
        }, 140);
      }
      if (tagEl) tagEl.textContent = s.tag;
      if (titleEl) titleEl.innerHTML = s.title;
      if (subEl) subEl.textContent = s.sub;
      if (ctaEl) {
        ctaEl.setAttribute("href", s.href);
        ctaEl.querySelector("span").textContent = s.cta;
      }
      document.querySelectorAll("#heroDots .hero-dot").forEach((dot, i) => {
        dot.classList.toggle("active", i === slideIdx);
      });
    }
    if (slides[0].sub) setTxt("heroSlideSub", slides[0].sub);

    document.getElementById("heroPrevBtn")?.addEventListener("click", () => renderSlide(slideIdx - 1));
    document.getElementById("heroNextBtn")?.addEventListener("click", () => renderSlide(slideIdx + 1));
    document.querySelectorAll("#heroDots .hero-dot").forEach((dot) => {
      dot.addEventListener("click", () => renderSlide(Number(dot.dataset.slide || 0)));
    });

    const heroCard = document.querySelector(".hero-ultimate-card");
    if (heroCard) {
      heroCard.addEventListener("mouseenter", () => { heroPaused = true; });
      heroCard.addEventListener("mouseleave", () => { heroPaused = false; });
    }
    setInterval(() => {
      if (!heroPaused && !document.hidden) renderSlide(slideIdx + 1);
    }, 7500);

    // 5. Calendrier relié à la date réelle du jour (s'incrémente automatiquement chaque jour)
    const monthsFR = [
      "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
      "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
    ];
    const monthsShortCalFR = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

    let todayRef = new Date();
    let calYear = todayRef.getFullYear();
    let calMonth = todayRef.getMonth();
    let selectedDay = todayRef.getDate();

    function syncTodayChip() {
      todayRef = new Date();
      const chip = document.getElementById("calTodayChip");
      if (chip) {
        chip.textContent = `Aujourd'hui • ${todayRef.getDate()} ${monthsShortCalFR[todayRef.getMonth()]}`;
      }
    }
    syncTodayChip();

    function buildMonthEvents(year, monthIdx) {
      const map = {};
      const mm = String(monthIdx + 1).padStart(2, "0");
      const prefix = `${year}-${mm}-`;
      data.locations.forEach((loc) => {
        if (loc.dateDebut && loc.dateDebut.startsWith(prefix)) {
          const d = Number(loc.dateDebut.slice(8, 10));
          map[d] = { title: `Location ${loc.id} (${loc.statut})`, time: `${loc.dateDebut} → ${loc.dateFin}` };
        }
      });
      data.maintenances.forEach((m) => {
        if (m.date && m.date.startsWith(prefix)) {
          const d = Number(m.date.slice(8, 10));
          if (!map[d]) map[d] = { title: `${m.type} • ${m.garage}`, time: `Coût : ${formatMAD(m.cout)}` };
        }
      });
      return map;
    }

    function renderCalendar() {
      const grid = document.getElementById("calDaysGrid");
      const titleEl = document.getElementById("calMonthTitle");
      if (!grid || !titleEl) return;

      const monthEvents = buildMonthEvents(calYear, calMonth);
      titleEl.textContent = `${monthsFR[calMonth]} ${calYear}`;
      grid.innerHTML = "";

      const firstDay = new Date(calYear, calMonth, 1).getDay();
      const offset = (firstDay + 6) % 7;
      const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
      const prevMonthDays = new Date(calYear, calMonth, 0).getDate();

      for (let i = offset - 1; i >= 0; i--) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "cal-day-btn muted";
        b.textContent = String(prevMonthDays - i);
        grid.appendChild(b);
      }

      for (let d = 1; d <= daysInMonth; d++) {
        const b = document.createElement("button");
        b.type = "button";
        const isToday = calYear === todayRef.getFullYear() && calMonth === todayRef.getMonth() && d === todayRef.getDate();
        const hasEvent = Boolean(monthEvents[d]);
        b.className =
          "cal-day-btn" +
          (d === selectedDay ? " selected" : "") +
          (isToday ? " today-mark" : "") +
          (hasEvent ? " has-event" : "");
        b.textContent = String(d);
        b.addEventListener("click", () => {
          selectedDay = d;
          renderCalendar();

    // Rafraîchit automatiquement la date si la page reste ouverte au passage à minuit
    setInterval(() => {
      const now = new Date();
      if (now.getDate() !== todayRef.getDate() || now.getMonth() !== todayRef.getMonth() || now.getFullYear() !== todayRef.getFullYear()) {
        const wasOnToday = calYear === todayRef.getFullYear() && calMonth === todayRef.getMonth() && selectedDay === todayRef.getDate();
        syncTodayChip();
        if (wasOnToday) {
          calYear = todayRef.getFullYear();
          calMonth = todayRef.getMonth();
          selectedDay = todayRef.getDate();
        }
        renderCalendar();
      }
    }, 60000);
        });
        grid.appendChild(b);
      }

      const ev = monthEvents[selectedDay] || {
        title: `Planning du ${selectedDay} ${monthsFR[calMonth].slice(0, 3).toLowerCase()}.`,
        time: "Aucune échéance enregistrée"
      };
      setTxt("calEventTitle", ev.title);
      setTxt("calEventTime", ev.time);
    }

    document.getElementById("calPrevMonth")?.addEventListener("click", () => {
      calMonth--;
      if (calMonth < 0) { calMonth = 11; calYear--; }
      selectedDay = 1;
      renderCalendar();

    // Rafraîchit automatiquement la date si la page reste ouverte au passage à minuit
    setInterval(() => {
      const now = new Date();
      if (now.getDate() !== todayRef.getDate() || now.getMonth() !== todayRef.getMonth() || now.getFullYear() !== todayRef.getFullYear()) {
        const wasOnToday = calYear === todayRef.getFullYear() && calMonth === todayRef.getMonth() && selectedDay === todayRef.getDate();
        syncTodayChip();
        if (wasOnToday) {
          calYear = todayRef.getFullYear();
          calMonth = todayRef.getMonth();
          selectedDay = todayRef.getDate();
        }
        renderCalendar();
      }
    }, 60000);
    });
    document.getElementById("calNextMonth")?.addEventListener("click", () => {
      calMonth++;
      if (calMonth > 11) { calMonth = 0; calYear++; }
      selectedDay = 1;
      renderCalendar();

    // Rafraîchit automatiquement la date si la page reste ouverte au passage à minuit
    setInterval(() => {
      const now = new Date();
      if (now.getDate() !== todayRef.getDate() || now.getMonth() !== todayRef.getMonth() || now.getFullYear() !== todayRef.getFullYear()) {
        const wasOnToday = calYear === todayRef.getFullYear() && calMonth === todayRef.getMonth() && selectedDay === todayRef.getDate();
        syncTodayChip();
        if (wasOnToday) {
          calYear = todayRef.getFullYear();
          calMonth = todayRef.getMonth();
          selectedDay = todayRef.getDate();
        }
        renderCalendar();
      }
    }, 60000);
    });
    renderCalendar();

    // Rafraîchit automatiquement la date si la page reste ouverte au passage à minuit
    setInterval(() => {
      const now = new Date();
      if (now.getDate() !== todayRef.getDate() || now.getMonth() !== todayRef.getMonth() || now.getFullYear() !== todayRef.getFullYear()) {
        const wasOnToday = calYear === todayRef.getFullYear() && calMonth === todayRef.getMonth() && selectedDay === todayRef.getDate();
        syncTodayChip();
        if (wasOnToday) {
          calYear = todayRef.getFullYear();
          calMonth = todayRef.getMonth();
          selectedDay = todayRef.getDate();
        }
        renderCalendar();
      }
    }, 60000);

    // 6. GRAPHIQUE 1 (Wail) : Revenus & Performance (uniquement mois réels enregistrés, sans mois artificiels à 0 DH)
    function buildRealRevenueSeries(mode) {
      const monthBuckets = new Map();
      const addEntry = (isoDate, amount) => {
        if (!isoDate || isoDate.length < 7) return;
        const ym = isoDate.slice(0, 7);
        monthBuckets.set(ym, (monthBuckets.get(ym) || 0) + Number(amount || 0));
      };

      if (mode === "factures") {
        data.factures.forEach((f) => addEntry(f.dateEmission, f.montantTTC));
      } else if (mode === "locations") {
        data.locations.filter((l) => l.statut !== "Annulée").forEach((l) => addEntry(l.dateDebut, l.montantTotal));
      } else {
        // Par défaut : paiements/factures enregistrés en priorité, complétés par les locations sans facture
        const billedLocIds = new Set(data.factures.map((f) => f.locationId));
        data.factures.forEach((f) => addEntry(f.dateEmission, f.montantTTC));
        data.locations
          .filter((l) => l.statut !== "Annulée" && !billedLocIds.has(l.id))
          .forEach((l) => addEntry(l.dateDebut, l.montantTotal));
      }

      const monthsShortFR = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];
      const sortedKeys = Array.from(monthBuckets.keys()).sort();
      const labels = sortedKeys.map((ym) => {
        const y = ym.slice(0, 4);
        const m = parseInt(ym.slice(5, 7), 10) - 1;
        return `${monthsShortFR[m] || ym} ${y}`;
      });
      const rev = sortedKeys.map((ym) => Math.round(monthBuckets.get(ym) || 0));
      const obj = sortedKeys.map(() => 10000);
      const total = rev.reduce((a, b) => a + b, 0);

      let growthPct = null;
      if (rev.length >= 2 && rev[rev.length - 2] > 0) {
        growthPct = ((rev[rev.length - 1] - rev[rev.length - 2]) / rev[rev.length - 2]) * 100;
      }

      return { labels, rev, obj, total, growthPct };
    }

    const neonGlowPlugin = {
      id: "aresNeonGlow",
      beforeDatasetDraw(chart, args) {
        if (args.index === 0) {
          const { ctx } = chart;
          ctx.save();
          ctx.shadowColor = "rgba(183, 255, 0, 0.45)";
          ctx.shadowBlur = 10;
          ctx.shadowOffsetY = 3;
        }
      },
      afterDatasetDraw(chart, args) {
        if (args.index === 0) chart.ctx.restore();
      }
    };

    let perfChart = null;
    const revCanvas = document.getElementById("revenuePerfChart");
    const floatBadge = document.getElementById("chartFloatBadge");
    const perfGrowthBadge = document.getElementById("perfGrowthBadge");

    function updatePerfHeader(series, mode) {
      animateCounter(document.getElementById("perfTotalAmount"), series.total, 650, (n) => formatMAD(Math.round(n)));
      if (perfGrowthBadge) {
        if (series.growthPct === null) {
          perfGrowthBadge.textContent = "Période active";
        } else {
          const sign = series.growthPct >= 0 ? "+" : "";
          const arrow = series.growthPct >= 0 ? "↑" : "↓";
          perfGrowthBadge.textContent = `${arrow} ${sign}${series.growthPct.toFixed(1)}%`;
          perfGrowthBadge.style.color = series.growthPct >= 0 ? "#B7FF00" : "#fca5a5";
        }
      }
      setTxt(
        "perfSubCaption",
        mode === "factures"
          ? "Factures TTC enregistrées"
          : mode === "locations"
            ? "Contrats de location hors annulations"
            : "Factures + locations actives (mois réels)"
      );
      if (floatBadge && series.labels.length) {
        const lastIdx = series.labels.length - 1;
        floatBadge.textContent = `${series.labels[lastIdx]} • ${formatMAD(series.rev[lastIdx])}`;
      }
    }

    const initialSeries = buildRealRevenueSeries("all");
    updatePerfHeader(initialSeries, "all");

    if (revCanvas && typeof Chart !== "undefined") {
      const ctx = revCanvas.getContext("2d");
      const grad = ctx.createLinearGradient(0, 0, 0, 155);
      grad.addColorStop(0, "rgba(183, 255, 0, 0.36)");
      grad.addColorStop(1, "rgba(183, 255, 0, 0.0)");

      perfChart = new Chart(ctx, {
        type: "line",
        data: {
          labels: initialSeries.labels,
          datasets: [
            {
              label: "Chiffre d'affaires réel",
              data: initialSeries.rev,
              borderColor: NEON_LIME,
              backgroundColor: grad,
              borderWidth: 2.8,
              tension: 0.36,
              fill: true,
              pointRadius: 5,
              pointHoverRadius: 7,
              pointBackgroundColor: "#FFFFFF",
              pointBorderColor: NEON_LIME,
              pointBorderWidth: 2.5
            },
            {
              label: "Objectif mensuel",
              data: initialSeries.obj,
              borderColor: "rgba(165, 170, 165, 0.65)",
              borderWidth: 1.6,
              borderDash: [5, 4],
              tension: 0.2,
              fill: false,
              pointRadius: 3,
              pointBackgroundColor: "#A5AAA5"
            }
          ]
        },
        plugins: [neonGlowPlugin],
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: prefersReducedMotion() ? 0 : 850 },
          interaction: { mode: "index", intersect: false },
          onHover: (_, elements) => {
            if (elements.length && floatBadge) {
              const i = elements[0].index;
              floatBadge.textContent = `${perfChart.data.labels[i]} • ${formatMAD(perfChart.data.datasets[0].data[i])}`;
            }
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: "#080A09",
              borderColor: "rgba(183, 255, 0, 0.45)",
              borderWidth: 1,
              padding: 11,
              callbacks: {
                label: (c) => `${c.dataset.label} : ${formatMAD(c.parsed.y)}`
              }
            }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: "#A5AAA5", font: { size: 10.5, family: "Inter" } } },
            y: {
              beginAtZero: true,
              suggestedMax: Math.max(12000, ...(initialSeries.rev || [10000])) * 1.15,
              border: { display: false },
              grid: { color: "rgba(255, 255, 255, 0.06)" },
              ticks: { color: "#A5AAA5", font: { size: 10, family: "Inter" }, callback: (v) => `${Math.round(v / 1000)}k` }
            }
          }
        }
      });

      document.getElementById("perfRangeSelect")?.addEventListener("change", function () {
        const s = buildRealRevenueSeries(this.value);
        updatePerfHeader(s, this.value);
        perfChart.data.labels = s.labels;
        perfChart.data.datasets[0].data = s.rev;
        perfChart.data.datasets[1].data = s.obj;
        perfChart.update();
      });
    }

    // 7. GRAPHIQUE 2 (Marwan) : Donut État réel de la flotte + Infobulle flottante synchronisée
    const fleetCanvas = document.getElementById("fleetDonutChart");
    const fleetPanelCard = document.querySelector(".fleet-panel-card");
    const fleetTooltipEl = document.getElementById("fleetFloatTooltip");
    const fleetLegendItems = document.querySelectorAll("#fleetLegendList li[data-status-idx]");

    const fleetStatusMeta = [
      { label: "Disponible", count: dispoCars, color: "#A3E635" },
      { label: "En location", count: rentedCars, color: "#facc15" },
      { label: "En maintenance", count: maintCars, color: "#f97316" },
      { label: "Hors service", count: outCars, color: "#ef4444" }
    ];

    let fleetChartInstance = null;

    function showFleetTooltip(idx, anchorX, anchorY) {
      if (!fleetTooltipEl || idx == null || idx < 0 || idx >= fleetStatusMeta.length) return;
      const item = fleetStatusMeta[idx];
      const pct = totalCars > 0 ? (item.count / totalCars) * 100 : 0;

      const dotEl = document.getElementById("fleetTtDot");
      const lblEl = document.getElementById("fleetTtLabel");
      const pctEl = document.getElementById("fleetTtPct");
      const cntEl = document.getElementById("fleetTtCount");
      const barEl = document.getElementById("fleetTtBar");
      const ctxEl = document.getElementById("fleetTtContext");

      if (dotEl) dotEl.style.background = item.color;
      if (lblEl) lblEl.textContent = item.label;
      if (pctEl) pctEl.textContent = `${pct.toFixed(1)}%`;
      if (cntEl) cntEl.textContent = item.count === 1 ? "1 véhicule" : `${item.count} véhicules`;
      if (barEl) {
        barEl.style.width = `${Math.max(4, Math.min(100, pct))}%`;
        barEl.style.background = item.color;
      }
      if (ctxEl) ctxEl.textContent = `Sur un total de ${totalCars} véhicules`;

      if (fleetPanelCard) {
        const cardW = fleetPanelCard.clientWidth || 440;
        const cardH = fleetPanelCard.clientHeight || 250;
        const ttW = 214;
        const ttH = fleetTooltipEl.offsetHeight || 112;
        const clampedLeft = Math.max(134, Math.min(cardW - ttW - 14, (anchorX || 134)));
        const clampedTop = Math.max(48, Math.min(cardH - ttH - 14, (anchorY || 56)));
        fleetTooltipEl.style.left = `${clampedLeft}px`;
        fleetTooltipEl.style.top = `${clampedTop}px`;
      }

      fleetTooltipEl.classList.add("visible");
      fleetLegendItems.forEach((li) => {
        li.classList.toggle("active-hover", Number(li.dataset.statusIdx) === idx);
      });
    }

    function hideFleetTooltip() {
      if (fleetTooltipEl) fleetTooltipEl.classList.remove("visible");
      fleetLegendItems.forEach((li) => li.classList.remove("active-hover"));
    }

    const fleetHaloPlugin = {
      id: "aresFleetHalo",
      beforeDatasetDraw(chart) {
        const active = chart.getActiveElements();
        chart.$aresDidSave = Boolean(active && active.length);
        if (chart.$aresDidSave) {
          const idx = active[0].index;
          const color = fleetStatusMeta[idx]?.color || "#A3E635";
          chart.ctx.save();
          chart.ctx.shadowColor = color;
          chart.ctx.shadowBlur = 10;
        }
      },
      afterDatasetDraw(chart) {
        if (chart.$aresDidSave) {
          chart.ctx.restore();
          chart.$aresDidSave = false;
        }
      }
    };

    if (fleetCanvas && typeof Chart !== "undefined") {
      fleetChartInstance = new Chart(fleetCanvas.getContext("2d"), {
        type: "doughnut",
        data: {
          labels: fleetStatusMeta.map((s) => s.label),
          datasets: [{
            data: fleetStatusMeta.map((s) => s.count),
            backgroundColor: fleetStatusMeta.map((s) => s.color),
            borderWidth: 0,
            borderRadius: 4,
            spacing: 2,
            hoverOffset: 5
          }]
        },
        plugins: [fleetHaloPlugin],
        options: {
          responsive: true,
          maintainAspectRatio: false,
          layout: { padding: 8 },
          cutout: "76%",
          animation: { duration: prefersReducedMotion() ? 0 : 850 },
          onHover: (event, elements) => {
            if (elements && elements.length) {
              const el = elements[0];
              const rect = fleetCanvas.getBoundingClientRect();
              const cardRect = fleetPanelCard ? fleetPanelCard.getBoundingClientRect() : rect;
              const ax = (rect.left - cardRect.left) + rect.width + 10;
              const ay = (rect.top - cardRect.top) + Math.max(0, (el.element?.y || 48) - 42);
              showFleetTooltip(el.index, ax, ay);
            } else {
              hideFleetTooltip();
            }
          },
          plugins: {
            legend: { display: false },
            tooltip: { enabled: false }
          }
        }
      });

      fleetCanvas.addEventListener("mouseleave", hideFleetTooltip);
    }

    fleetLegendItems.forEach((li) => {
      const idx = Number(li.dataset.statusIdx);
      li.addEventListener("mouseenter", () => {
        if (fleetChartInstance) {
          fleetChartInstance.setActiveElements([{ datasetIndex: 0, index: idx }]);
          fleetChartInstance.update("none");
        }
        const cardRect = fleetPanelCard ? fleetPanelCard.getBoundingClientRect() : { left: 0, top: 0 };
        const donutRect = fleetCanvas ? fleetCanvas.getBoundingClientRect() : li.getBoundingClientRect();
        showFleetTooltip(idx, (donutRect.right - cardRect.left) + 10, (li.getBoundingClientRect().top - cardRect.top) - 24);
      });
      li.addEventListener("mouseleave", () => {
        if (fleetChartInstance) {
          fleetChartInstance.setActiveElements([]);
          fleetChartInstance.update("none");
        }
        hideFleetTooltip();
      });
    });

    // 8. VISUALISATIONS MODERNES STYLE 1 (PILULES EMPILÉES) & STYLE 2 (ANNEAU SEGMENTÉ HACHURÉ)
    function createPillStackWidget(cfg) {
      const card = document.createElement("article");
      card.className = "speedo-card";
      const colsHtml = cfg.columns
        .map((col) => {
          const upCount = Math.max(0, Math.min(5, col.upBlocks));
          const downCount = Math.max(0, Math.min(3, col.downBlocks));
          const upPills = Array.from({ length: upCount }, () => `<span class="viz-pill-block ${col.upTone || "lime"}"></span>`).join("");
          const downPills = Array.from({ length: downCount }, () => `<span class="viz-pill-block slate"></span>`).join("");
          return (
            `<div class="viz-pill-col" title="${col.tooltip}">` +
            `  <div class="viz-stack-up">${upPills}</div>` +
            `  <div class="viz-axis-line"></div>` +
            `  <div class="viz-stack-down">${downPills}</div>` +
            `  <span class="viz-pill-col-label">${col.label}</span>` +
            `</div>`
          );
        })
        .join("");

      card.innerHTML =
        `<div class="speedo-card-head">` +
        `  <div class="speedo-card-title">` +
        `    <span class="kpi-sq-icon lime-sm">${cfg.icon}</span>` +
        `    <div><h3>${cfg.title}</h3><small>${cfg.subtitle}</small></div>` +
        `  </div>` +
        `  <span class="speedo-status-pill ${cfg.tone}">${cfg.badge}</span>` +
        `</div>` +
        `<div class="viz-pill-hero-row">` +
        `  <div>` +
        `    <strong class="viz-big-metric" id="val_${cfg.id}">${cfg.displayValue}</strong>` +
        `    <span class="viz-metric-caption">${cfg.unit}</span>` +
        `  </div>` +
        `  <div class="viz-inline-legend">` +
        `    <span><i class="viz-dot-lime"></i>${cfg.legendPos}</span>` +
        `    <span><i class="viz-dot-slate"></i>${cfg.legendNeg}</span>` +
        `  </div>` +
        `</div>` +
        `<div class="viz-pill-board"><div class="viz-pill-columns">${colsHtml}</div></div>` +
        `<div class="speedo-stats-row">` +
        cfg.stats.map((st) => `<div class="speedo-stat-chip"><span>${st.label}</span><strong>${st.value}</strong></div>`).join("") +
        `</div>`;

      const valEl = card.querySelector(`#val_${cfg.id}`);
      const replayPills = () => {
        if (valEl) animateCounter(valEl, cfg.rawNum, 750, cfg.formatVal);
        if (!prefersReducedMotion()) {
          card.querySelectorAll(".viz-pill-block").forEach((pill, i) => {
            motionAnimate(pill, { opacity: [0.15, 1], scale: [0.85, 1] }, { duration: 0.28, delay: Math.min(i * 0.025, 0.35) });
          });
        }
      };
      replayPills();
      card.addEventListener("mouseenter", () => {
        motionAnimate(card, { y: -5 }, { duration: 0.22, spring: true });
        replayPills();
      });
      card.addEventListener("mouseleave", () => motionAnimate(card, { y: 0 }, { duration: 0.25, spring: true }));
      return card;
    }

    function createSegmentedRingWidget(cfg) {
      const card = document.createElement("article");
      card.className = "speedo-card";
      const totalSegs = 36;
      const pctClamped = Math.max(0, Math.min(100, Number(cfg.percent) || 0));
      const activeSegs = Math.round((pctClamped / 100) * totalSegs);
      const cx = 93;
      const cy = 93;
      const rOuter = 82;
      const rInner = 62;
      const accent = cfg.tone === "red" ? "#ef4444" : (cfg.tone === "amber" ? "#f59e0b" : "#A3E635");

      let segsSvg = "";
      for (let i = 0; i < totalSegs; i++) {
        const deg = (i / totalSegs) * 360 - 90;
        const rad = (deg * Math.PI) / 180;
        const x1 = cx + rInner * Math.cos(rad);
        const y1 = cy + rInner * Math.sin(rad);
        const x2 = cx + rOuter * Math.cos(rad);
        const y2 = cy + rOuter * Math.sin(rad);
        const isActive = i < activeSegs;
        const color = isActive ? accent : "rgba(255, 255, 255, 0.11)";
        segsSvg += `<line class="viz-ring-seg" data-active="${isActive ? 1 : 0}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="5.2" stroke-linecap="round"/>`;
      }

      const breakdownHtml = cfg.breakdown
        .map((row) => {
          const barPct = row.total > 0 ? Math.round((row.count / row.total) * 100) : 0;
          return (
            `<div class="viz-ring-row">` +
            `  <div class="viz-ring-row-top"><span>${row.label}</span><strong>${row.count}</strong></div>` +
            `  <div class="viz-ring-bar-track"><div class="viz-ring-bar-fill" style="width:${barPct}%;background:${row.color};"></div></div>` +
            `</div>`
          );
        })
        .join("");

      card.innerHTML =
        `<div class="speedo-card-head">` +
        `  <div class="speedo-card-title">` +
        `    <span class="kpi-sq-icon lime-sm">${cfg.icon}</span>` +
        `    <div><h3>${cfg.title}</h3><small>${cfg.subtitle}</small></div>` +
        `  </div>` +
        `  <span class="speedo-status-pill ${cfg.tone}">${cfg.badge}</span>` +
        `</div>` +
        `<div class="viz-ring-body">` +
        `  <div class="viz-ring-wrap" title="${cfg.tooltip}">` +
        `    <svg class="viz-ring-svg" viewBox="0 0 186 186" aria-label="${cfg.title}">${segsSvg}</svg>` +
        `    <div class="viz-ring-center">` +
        `      <strong id="val_${cfg.id}">${cfg.displayValue}</strong>` +
        `      <span>${cfg.unit}</span>` +
        `    </div>` +
        `  </div>` +
        `  <div class="viz-ring-legend-list">${breakdownHtml}</div>` +
        `</div>`;

      const valEl = card.querySelector(`#val_${cfg.id}`);
      const replayRing = () => {
        if (valEl) animateCounter(valEl, cfg.rawNum, 750, cfg.formatVal);
        if (!prefersReducedMotion()) {
          card.querySelectorAll('.viz-ring-seg[data-active="1"]').forEach((seg, idx) => {
            motionAnimate(seg, { opacity: [0.15, 1] }, { duration: 0.25, delay: idx * 0.025 });
          });
        }
      };
      replayRing();
      card.addEventListener("mouseenter", () => {
        motionAnimate(card, { y: -5 }, { duration: 0.22, spring: true });
        replayRing();
      });
      card.addEventListener("mouseleave", () => motionAnimate(card, { y: 0 }, { duration: 0.25, spring: true }));
      return card;
    }

    function renderCockpitGauges(filterMode) {
      const grid = document.getElementById("cockpitGaugesGrid");
      if (!grid) return;
      grid.innerHTML = "";

      const immobilisedCars = maintCars + outCars + rentedCars;
      const usagePct = totalCars > 0 ? (rentedCars / totalCars) * 100 : 0;
      const totalDrivers = data.chauffeurs.length;
      const dispoDrivers = data.chauffeurs.filter((c) => c.statut === "Disponible").length;
      const missionDrivers = data.chauffeurs.filter((c) => c.statut === "En mission").length;
      const unavailDrivers = data.chauffeurs.filter((c) => c.statut === "Indisponible").length;
      const driversPct = totalDrivers > 0 ? (dispoDrivers / totalDrivers) * 100 : 0;

      const availTone = availPct >= 65 ? "lime" : (availPct >= 40 ? "amber" : "red");
      const usageTone = usagePct >= 30 ? "lime" : (usagePct >= 15 ? "amber" : "red");
      const goalTone = goalPct >= 75 ? "lime" : (goalPct >= 45 ? "amber" : "red");
      const drvTone = driversPct >= 50 ? "lime" : (driversPct >= 30 ? "amber" : "red");

      // Colonnes réelles par catégorie pour Disponibilité flotte (Style 1)
      const cats = Array.from(new Set(data.voitures.map((v) => v.categorie || "Autre")));
      const fleetCols = cats.map((cat) => {
        const list = data.voitures.filter((v) => (v.categorie || "Autre") === cat);
        const up = list.filter((v) => v.statut === "Disponible").length;
        const down = list.length - up;
        return {
          label: cat.slice(0, 8),
          upBlocks: up,
          downBlocks: down,
          upTone: "lime",
          tooltip: `${cat} : ${up} dispo / ${down} non dispo`
        };
      });

      // Colonnes réelles par mois pour Objectif CA (Style 1)
      const revSeriesAll = buildRealRevenueSeries("all");
      const revCols = revSeriesAll.labels.map((lbl, idx) => {
        const val = revSeriesAll.rev[idx] || 0;
        const target = revSeriesAll.obj[idx] || 10000;
        const up = Math.max(1, Math.min(5, Math.round((val / target) * 4)));
        const down = val < target ? Math.max(1, Math.min(3, Math.ceil(((target - val) / target) * 3))) : 0;
        return {
          label: lbl.split(" ")[0],
          upBlocks: up,
          downBlocks: down,
          upTone: val >= target ? "lime" : "olive",
          tooltip: `${lbl} : ${formatMAD(val)} / cible ${formatMAD(target)}`
        };
      });

      const widgetA = createPillStackWidget({
        id: "g_fleet_avail",
        icon: "A",
        title: "Disponibilité de la flotte",
        subtitle: "Répartition par catégorie de véhicule",
        rawNum: availPct,
        formatVal: (n) => `${n.toFixed(1)}%`,
        displayValue: `${availPct.toFixed(1)}%`,
        unit: "Parc disponible",
        legendPos: "Disponible",
        legendNeg: "Loué / Maint.",
        tone: availTone,
        badge: availPct >= 65 ? "Optimal" : (availPct >= 40 ? "Modéré" : "Critique"),
        columns: fleetCols,
        stats: [
          { label: "Disponibles", value: String(dispoCars) },
          { label: "Immobilisés", value: String(immobilisedCars) },
          { label: "Total parc", value: String(totalCars) }
        ]
      });

      const widgetB = createSegmentedRingWidget({
        id: "g_fleet_usage",
        icon: "B",
        title: "Taux d'utilisation véhicules",
        subtitle: "Part du parc actuellement en location",
        percent: usagePct,
        rawNum: usagePct,
        formatVal: (n) => `${n.toFixed(1)}%`,
        displayValue: `${usagePct.toFixed(1)}%`,
        unit: "En location",
        tooltip: `${rentedCars} louées / ${totalCars} véhicules = ${usagePct.toFixed(1)}%`,
        tone: usageTone,
        badge: `${rentedCars} en cours`,
        breakdown: [
          { label: "Disponibles", count: dispoCars, total: totalCars, color: "#A3E635" },
          { label: "En location", count: rentedCars, total: totalCars, color: "#facc15" },
          { label: "En maintenance", count: maintCars, total: totalCars, color: "#f97316" }
        ]
      });

      const widgetC = createPillStackWidget({
        id: "g_rev_goal",
        icon: "C",
        title: "Objectif du chiffre d'affaires",
        subtitle: `Cible mensuelle : ${formatMAD(monthlyTarget)}`,
        rawNum: goalPct,
        formatVal: (n) => `${Math.round(n)}%`,
        displayValue: `${goalPct}%`,
        unit: `${formatMAD(currentMonthBilled)} réalisés ce mois`,
        legendPos: "Réalisé",
        legendNeg: "Écart cible",
        tone: goalTone,
        badge: goalPct >= 80 ? "Sur cible" : "En progression",
        columns: revCols,
        stats: [
          { label: "Réalisé (mois)", value: formatMAD(currentMonthBilled) },
          { label: "Objectif", value: formatMAD(monthlyTarget) },
          { label: "Restant", value: formatMAD(goalRem) }
        ]
      });

      const widgetD = createSegmentedRingWidget({
        id: "g_drivers_avail",
        icon: "D",
        title: "Disponibilité des chauffeurs",
        subtitle: `${totalDrivers} chauffeurs enregistrés`,
        percent: driversPct,
        rawNum: driversPct,
        formatVal: (n) => `${n.toFixed(1)}%`,
        displayValue: `${driversPct.toFixed(1)}%`,
        unit: "Prêts",
        tooltip: `${dispoDrivers} disponibles / ${totalDrivers} chauffeurs = ${driversPct.toFixed(1)}%`,
        tone: drvTone,
        badge: `${dispoDrivers} dispo`,
        breakdown: [
          { label: "Disponibles", count: dispoDrivers, total: totalDrivers, color: "#A3E635" },
          { label: "En mission", count: missionDrivers, total: totalDrivers, color: "#38bdf8" },
          { label: "Indisponibles", count: unavailDrivers, total: totalDrivers, color: "#ef4444" }
        ]
      });

      const list = filterMode === "active" ? [widgetB, widgetC] : [widgetA, widgetB, widgetC, widgetD];
      list.forEach((el) => grid.appendChild(el));
    }

    renderCockpitGauges("all");
    document.getElementById("cockpitFilterSelect")?.addEventListener("change", function () {
      renderCockpitGauges(this.value);
    });

    // 9. ANALYSES COMPARATIVES 2x2 GRAND FORMAT (Tooltips flottants ARES + Halo sans cadre carré)
    function createAresInteractiveChart(canvas, opts) {
      if (!canvas || typeof Chart === "undefined") return null;
      const card = canvas.closest(".cockpit-chart-card");
      if (!card) return null;

      let tt = card.querySelector(".ares-chart-tooltip");
      if (!tt) {
        tt = document.createElement("div");
        tt.className = "ares-chart-tooltip";
        tt.setAttribute("aria-hidden", "true");
        tt.innerHTML =
          '<div class="fleet-tt-head"><span class="fleet-tt-dot"></span><strong></strong></div>' +
          '<div class="fleet-tt-metrics"><span class="fleet-tt-pct"></span><span class="fleet-tt-sep"></span><span class="fleet-tt-count"></span></div>' +
          '<div class="fleet-tt-bar-track"><div class="fleet-tt-bar-fill" style="width:0%;"></div></div>' +
          '<small class="fleet-tt-context"></small>' +
          '<span class="fleet-tooltip-arrow" aria-hidden="true"></span>';
        card.appendChild(tt);
      }

      const hideTt = () => tt.classList.remove("visible");
      const showTt = (idx, elX, elY) => {
        const info = opts.getItemMeta(idx);
        if (!info) return;
        const pct = Math.max(0, Math.min(100, Number(info.pct) || 0));
        tt.querySelector(".fleet-tt-dot").style.background = info.color;
        tt.querySelector(".fleet-tt-head strong").textContent = info.label;
        tt.querySelector(".fleet-tt-pct").textContent = info.primary;
        tt.querySelector(".fleet-tt-pct").style.color = "#A3E635";
        tt.querySelector(".fleet-tt-count").textContent = info.secondary;
        const bar = tt.querySelector(".fleet-tt-bar-fill");
        bar.style.width = `${Math.max(5, pct)}%`;
        bar.style.background = info.color;
        tt.querySelector(".fleet-tt-context").textContent = info.context;

        const cardW = card.clientWidth || 400;
        const cardH = card.clientHeight || 280;
        const ttW = 224;
        const ttH = tt.offsetHeight || 110;
        const cRect = canvas.getBoundingClientRect();
        const kRect = card.getBoundingClientRect();
        const ax = (cRect.left - kRect.left) + elX;
        const ay = (cRect.top - kRect.top) + elY;
        tt.style.left = `${Math.max(12, Math.min(cardW - ttW - 12, ax - ttW / 2))}px`;
        tt.style.top = `${Math.max(48, Math.min(cardH - ttH - 12, ay - ttH - 14))}px`;
        tt.classList.add("visible");
      };

      const haloPlugin = {
        id: `aresHalo_${canvas.id}`,
        beforeDatasetDraw(chart) {
          const active = chart.getActiveElements();
          chart.$aresDidSave = Boolean(active && active.length);
          if (chart.$aresDidSave) {
            const idx = active[0].index;
            const info = opts.getItemMeta(idx);
            chart.ctx.save();
            chart.ctx.shadowColor = info?.color || "#A3E635";
            chart.ctx.shadowBlur = 12;
          }
        },
        afterDatasetDraw(chart) {
          if (chart.$aresDidSave) {
            chart.ctx.restore();
            chart.$aresDidSave = false;
          }
        }
      };

      const chart = new Chart(canvas.getContext("2d"), {
        type: opts.type,
        data: opts.data,
        plugins: [haloPlugin],
        options: {
          responsive: true,
          maintainAspectRatio: false,
          layout: { padding: 10 },
          cutout: opts.cutout,
          onHover: (_, elements) => {
            if (elements && elements.length) {
              const el = elements[0];
              showTt(el.index, el.element?.x || 120, el.element?.y || 70);
            } else {
              hideTt();
            }
          },
          plugins: {
            legend: opts.legend || { display: false },
            tooltip: { enabled: false }
          },
          scales: opts.scales
        }
      });

      canvas.onmouseleave = hideTt;
      return chart;
    }

    // 1) Histogramme Coûts de maintenance (Marwan)
    const maintCostCanvas = document.getElementById("maintCostChart");
    if (maintCostCanvas) {
      const byType = {};
      data.maintenances.forEach((m) => {
        const k = m.type || "Autre";
        byType[k] = (byType[k] || 0) + Number(m.cout || 0);
      });
      const mLabels = Object.keys(byType);
      const mValues = Object.values(byType);
      const mColors = ["#f97316", "#fb923c", "#A3E635", "#38bdf8", "#facc15"];
      const mTotal = mValues.reduce((a, b) => a + b, 0);

      createAresInteractiveChart(maintCostCanvas, {
        type: "bar",
        data: {
          labels: mLabels,
          datasets: [{
            label: "Coût intervention (DH)",
            data: mValues,
            backgroundColor: mLabels.map((_, i) => mColors[i % mColors.length]),
            borderRadius: 8,
            barThickness: 28
          }]
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: "#A5AAA5", font: { size: 10.5 } } },
          y: { beginAtZero: true, grid: { color: "rgba(255,255,255,0.06)" }, ticks: { color: "#A5AAA5", font: { size: 10.5 }, callback: (v) => `${v} DH` } }
        },
        getItemMeta: (idx) => {
          const val = mValues[idx] || 0;
          const pct = mTotal > 0 ? (val / mTotal) * 100 : 0;
          return {
            label: mLabels[idx] || "Intervention",
            color: mColors[idx % mColors.length],
            primary: formatMAD(val),
            secondary: `${pct.toFixed(1)}%`,
            pct,
            context: `Sur un total de ${formatMAD(mTotal)} (${data.maintenances.length} interventions)`
          };
        }
      });
    }

    // 2) Barres segmentées Locations par statut (Wail)
    const locStatusCanvas = document.getElementById("locationsStatusChart");
    if (locStatusCanvas) {
      const locStatuses = ["En cours", "Terminée", "Réservée", "Annulée"];
      const locColors = ["#A3E635", "#38bdf8", "#facc15", "#ef4444"];
      const locCounts = locStatuses.map((st) => data.locations.filter((l) => l.statut === st).length);
      const locAmounts = locStatuses.map((st) =>
        data.locations.filter((l) => l.statut === st).reduce((s, l) => s + Number(l.montantTotal || 0), 0)
      );
      const locTotal = data.locations.length;

      createAresInteractiveChart(locStatusCanvas, {
        type: "bar",
        data: {
          labels: locStatuses,
          datasets: [{
            label: "Nombre de locations",
            data: locCounts,
            backgroundColor: locColors,
            borderRadius: 8,
            barThickness: 32
          }]
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: "#A5AAA5", font: { size: 11 } } },
          y: { beginAtZero: true, grid: { color: "rgba(255,255,255,0.06)" }, ticks: { stepSize: 1, color: "#A5AAA5", font: { size: 10.5 } } }
        },
        getItemMeta: (idx) => {
          const cnt = locCounts[idx] || 0;
          const pct = locTotal > 0 ? (cnt / locTotal) * 100 : 0;
          return {
            label: locStatuses[idx] || "Statut",
            color: locColors[idx % locColors.length],
            primary: `${pct.toFixed(1)}%`,
            secondary: `${cnt} contrat(s) • ${formatMAD(locAmounts[idx])}`,
            pct,
            context: `Sur un total de ${locTotal} locations enregistrées`
          };
        }
      });
    }

    // 3) Circulaire Clients par ville (Saad)
    const clientsCityCanvas = document.getElementById("clientsCityChart");
    if (clientsCityCanvas) {
      const byCity = {};
      data.clients.forEach((c) => {
        const k = c.ville || "Autre";
        byCity[k] = (byCity[k] || 0) + 1;
      });
      const cLabels = Object.keys(byCity);
      const cValues = Object.values(byCity);
      const cColors = ["#A3E635", "#38bdf8", "#c084fc", "#facc15", "#4ade80"];
      const cTotal = data.clients.length;

      createAresInteractiveChart(clientsCityCanvas, {
        type: "doughnut",
        cutout: "58%",
        data: {
          labels: cLabels,
          datasets: [{
            data: cValues,
            backgroundColor: cLabels.map((_, i) => cColors[i % cColors.length]),
            borderWidth: 0,
            hoverOffset: 6
          }]
        },
        legend: { position: "right", labels: { color: "#d4d8d4", boxWidth: 12, padding: 14, font: { size: 11 } } },
        getItemMeta: (idx) => {
          const cnt = cValues[idx] || 0;
          const pct = cTotal > 0 ? (cnt / cTotal) * 100 : 0;
          return {
            label: cLabels[idx] || "Ville",
            color: cColors[idx % cColors.length],
            primary: `${pct.toFixed(1)}%`,
            secondary: cnt === 1 ? "1 client" : `${cnt} clients`,
            pct,
            context: `Sur un total de ${cTotal} clients actifs`
          };
        }
      });
    }

    // 4) Factures : Payées vs En attente vs En retard (Trésorerie)
    const facturesStatusCanvas = document.getElementById("facturesStatusChart");
    if (facturesStatusCanvas) {
      const facStatuses = ["Payée", "En attente", "En retard"];
      const facColors = ["#A3E635", "#facc15", "#ef4444"];
      const facSums = facStatuses.map((st) =>
        data.factures.filter((f) => f.statut === st).reduce((s, f) => s + Number(f.montantTTC || 0), 0)
      );
      const facCounts = facStatuses.map((st) => data.factures.filter((f) => f.statut === st).length);
      const facTotalSum = facSums.reduce((a, b) => a + b, 0);

      createAresInteractiveChart(facturesStatusCanvas, {
        type: "bar",
        data: {
          labels: facStatuses,
          datasets: [{
            label: "Montant TTC (DH)",
            data: facSums,
            backgroundColor: facColors,
            borderRadius: 8,
            barThickness: 34
          }]
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: "#A5AAA5", font: { size: 11 } } },
          y: { beginAtZero: true, grid: { color: "rgba(255,255,255,0.06)" }, ticks: { color: "#A5AAA5", font: { size: 10.5 }, callback: (v) => `${v} DH` } }
        },
        getItemMeta: (idx) => {
          const sum = facSums[idx] || 0;
          const pct = facTotalSum > 0 ? (sum / facTotalSum) * 100 : 0;
          return {
            label: `Factures ${facStatuses[idx]}`,
            color: facColors[idx % facColors.length],
            primary: formatMAD(sum),
            secondary: `${pct.toFixed(1)}% (${facCounts[idx]} fact.)`,
            pct,
            context: `Sur un total de ${formatMAD(facTotalSum)} (${data.factures.length} factures)`
          };
        }
      });
    }

    // 10. Barre de progression Objectif du mois réelle
    const goalFill = document.getElementById("goalBarFill");
    const runGoalFill = () => {
      if (!goalFill) return;
      if (prefersReducedMotion()) {
        goalFill.style.width = `${goalPct}%`;
        return;
      }
      goalFill.style.width = "0%";
      motionAnimate(goalFill, { width: ["0%", `${goalPct}%`] }, { duration: 0.9, delay: 0.18 });
    };
    runGoalFill();
    const goalBtn = document.getElementById("goalRefreshBtn");
    if (goalBtn) goalBtn.onclick = runGoalFill;
  }

  function refreshDashboardSafely() {
    if (typeof Chart !== "undefined" && typeof Chart.getChart === "function") {
      document.querySelectorAll("canvas").forEach((c) => {
        const inst = Chart.getChart(c);
        if (inst) inst.destroy();
      });
    }
    initDashboard();
  }

  window.addEventListener("storage", (e) => {
    if (e.key && e.key.startsWith("autofleet_")) refreshDashboardSafely();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDashboard);
  } else {
    initDashboard();
  }
})();
