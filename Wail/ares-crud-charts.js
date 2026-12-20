/* ==========================================================================
   ares-crud-charts.js — v4.1 (Chart.js 4.4.6)
   Graphiques CRUD ARES Motorsport, alimentés par les vraies données des CRUD
   (autofleet_invoices_list / autofleet_locations_list)
   1) Revenus & Performance   2) Revenus par agence   3) Durées de location
   4) Motorisation (donut)    5) Statuts de la flotte (pie)

   Diagnostic (console) :
     aresChartsDebug()                  → sources retenues + données lues
     aresPinSource("factures", "clé")   → force la clé de stockage d'une entité
     aresPinSource("factures")          → retire le forçage
   ========================================================================== */
(() => {
  "use strict";

  /* ---------------------------- Constantes ---------------------------- */
  const BLUE = "#168BFF", CYAN = "#38BDF8", RED = "#FF1738";
  const GREEN = "#10B981", ORANGE = "#F59E0B", SLATE = "#64748B", VIOLET = "#A78BFA";
  const MONTHS_SHORT = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];
  const MONTHS_FR = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  const CITIES = [
    { name: "Casablanca", keys: ["casablanca", "casa"] },
    { name: "Rabat", keys: ["rabat"] },
    { name: "Marrakech", keys: ["marrakech", "marrakesh"] },
    { name: "Tanger", keys: ["tanger", "tangier"] },
    { name: "Agadir", keys: ["agadir"] },
    { name: "Fès", keys: ["fes", "fez"] }
  ];
  const FONT = "Inter, sans-serif";

  let TH = { muted: "#94A3B8", grid: "rgba(148,163,184,0.16)", label: "#E2E8F0", labelOff: "rgba(148,163,184,0.5)", light: false };
  const accent = () => (TH.light ? "#D90429" : "#FF7A8C");

  /* ----------------------------- Utilitaires ---------------------------- */
  const $ = (id) => document.getElementById(id);
  const setText = (id, t) => { const e = $(id); if (e) e.textContent = t; };
  const norm = (s) => String(s == null ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const normKey = (s) => norm(s).replace(/[^a-z0-9]/g, "");
  const refKey = (s) => String(s == null ? "" : s).toUpperCase().replace(/\s+/g, "");
  // Nombre tolérant : "4200", "4 200 DH", "4 j", "1860,50"
  const num = (v) => {
    if (typeof v === "number") return Number.isFinite(v) ? v : 0;
    const m = String(v == null ? "" : v).replace(/[\s\u00A0\u202F]/g, "").replace(",", ".").match(/-?\d+(\.\d+)?/);
    return m ? parseFloat(m[0]) : 0;
  };
  // Texte tolérant : chaîne, nombre, ou objet {nom|name|label|ville|id}
  const S = (v) => {
    if (v && typeof v === "object") v = v.nom || v.name || v.label || v.libelle || v.ville || v.id || "";
    return String(v == null ? "" : v).trim();
  };
  const fmtMAD = (v) => `${Math.round(num(v)).toLocaleString("fr-FR")} DH`;
  const fmtK = (v) => (v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, "")}k` : String(Math.round(v)));
  const reduceMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hexToRgba = (hex, a) => {
    const n = parseInt(hex.replace("#", ""), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  };
  // Affiche / masque un badge même si le CSS contourne l'attribut hidden
  const setBadge = (el, visible) => {
    if (!el) return;
    el.hidden = !visible;
    el.style.display = visible ? "" : "none";
  };
  // Rectangle arrondi (compatible tous navigateurs)
  function rrect(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // Styles minimaux pour l'infobulle du donut (faible spécificité : votre CSS garde la priorité)
  function injectStyles() {
    if ($("aresChartsInlineStyle")) return;
    const st = document.createElement("style");
    st.id = "aresChartsInlineStyle";
    st.textContent =
      ":where(#aresDonutTooltip){position:fixed;z-index:9999;pointer-events:none;transform:translate(-50%,-100%);" +
      "padding:9px 12px;border-radius:12px;background:rgba(8,13,24,0.96);border:1px solid rgba(22,139,255,0.55);" +
      "color:#E2E8F0;font:600 12px Inter,sans-serif;white-space:nowrap;opacity:0;transition:opacity .15s ease;}" +
      ":where(#aresDonutTooltip.visible){opacity:1;}";
    document.head.appendChild(st);
  }

  function isDarkTheme() {
    const b = document.body, h = document.documentElement;
    if (b.classList.contains("ares-light-canvas")) return false;
    if (b.classList.contains("ares-dark-canvas") || b.classList.contains("dark") || b.classList.contains("theme-dark") ||
      h.getAttribute("data-theme") === "dark" || h.classList.contains("dark")) return true;
    return typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function refreshTheme() {
    TH = isDarkTheme()
      ? { muted: "#94A3B8", grid: "rgba(148,163,184,0.16)", label: "#E2E8F0", labelOff: "rgba(148,163,184,0.5)", light: false }
      : { muted: "#64748B", grid: "rgba(15,23,42,0.08)", label: "#0F172A", labelOff: "rgba(100,116,139,0.55)", light: true };
  }

  function countTo(el, target, dur) {
    if (!el) return;
    if (reduceMotion()) { el.textContent = fmtMAD(target); return; }
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      el.textContent = fmtMAD(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function vGradient(chart, top, bottom) {
    const { ctx, chartArea } = chart;
    if (!chartArea) return top;
    const g = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    return g;
  }

  const tooltipBase = {
    backgroundColor: "rgba(8,13,24,0.96)",
    borderColor: "rgba(22,139,255,0.55)",
    borderWidth: 1,
    padding: 12,
    cornerRadius: 12,
    titleColor: "#FFFFFF",
    bodyColor: "#E2E8F0",
    titleFont: { family: "Manrope, Inter, sans-serif", weight: "800", size: 13 },
    bodyFont: { family: FONT, size: 12 },
    boxPadding: 4,
    usePointStyle: true
  };

  const charts = {};
  function mount(id, config) {
    const canvas = $(id);
    if (!canvas) return null;
    const existing = Chart.getChart(canvas);
    if (existing) existing.destroy();
    charts[id] = new Chart(canvas.getContext("2d"), config);
    return charts[id];
  }
  function highlight(chart, i) {
    if (!chart) return;
    chart.setActiveElements([{ datasetIndex: 0, index: i }]);
    chart.update("none");
  }
  function clearHighlight(chart) {
    if (!chart) return;
    chart.setActiveElements([]);
    chart.update("none");
  }

  /* ---------------- Plugins visuels partagés (barres + courbe) ---------------- */
  // Reflet lumineux sur les barres
  const barShinePlugin = {
    id: "aresBarShine",
    afterDatasetsDraw(chart) {
      const { ctx, chartArea } = chart;
      if (!chartArea) return;
      ctx.save();
      chart.getDatasetMeta(0).data.forEach((bar) => {
        const h = bar.base - bar.y;
        if (!(h > 6)) return;
        const w = bar.width, x = bar.x - w / 2;
        const g = ctx.createLinearGradient(x, 0, x + w, 0);
        g.addColorStop(0, "rgba(255,255,255,0.26)");
        g.addColorStop(0.45, "rgba(255,255,255,0.04)");
        g.addColorStop(1, "rgba(0,0,0,0.12)");
        ctx.fillStyle = g;
        rrect(ctx, x, bar.y, w, h, 12);
        ctx.fill();
      });
      ctx.restore();
    }
  };

  // Ligne de moyenne en pointillés avec pastille
  const avgLinePlugin = {
    id: "aresAvgLine",
    afterDatasetsDraw(chart, _a, opts) {
      if (!opts || !(opts.value > 0)) return;
      const { ctx, chartArea, scales } = chart;
      if (!chartArea || !scales.y) return;
      const y = scales.y.getPixelForValue(opts.value);
      if (y < chartArea.top || y > chartArea.bottom) return;
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = hexToRgba(ORANGE, 0.85);
      ctx.beginPath();
      ctx.moveTo(chartArea.left, y);
      ctx.lineTo(chartArea.right, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = "800 10px Inter, sans-serif";
      const text = opts.text || "";
      const w = ctx.measureText(text).width + 14, h = 18;
      const x = chartArea.right - w - 2;
      ctx.fillStyle = TH.light ? "rgba(245,158,11,0.18)" : "rgba(245,158,11,0.20)";
      rrect(ctx, x, y - h - 3, w, h, 9);
      ctx.fill();
      ctx.fillStyle = TH.light ? "#B45309" : "#FBBF24";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x + w / 2, y - h / 2 - 3);
      ctx.restore();
    }
  };

  /* ==========================================================================
     DATES
     ========================================================================== */
  function toDate(raw) {
    if (raw === null || raw === undefined || raw === "") return null;
    if (raw instanceof Date) return isNaN(raw) ? null : raw;
    if (typeof raw === "number") { const d = new Date(raw); return isNaN(d) ? null : d; }
    const s = String(raw).trim();
    let r = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (r) return new Date(+r[1], +r[2] - 1, +r[3]);
    r = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
    if (r) return new Date(+r[3], +r[2] - 1, +r[1]);
    r = s.match(/^(\d{4})-(\d{1,2})$/);
    if (r) return new Date(+r[1], +r[2] - 1, 1);
    const d = new Date(s);
    return isNaN(d) ? null : d;
  }
  const ymOf = (raw) => { const d = toDate(raw); return d ? { y: d.getFullYear(), m: d.getMonth() } : null; };

  function readPeriod() {
    const now = new Date();
    const mEl = $("cockpitFilterSelect"), yEl = $("cockpitYearSelect");
    let m = null, yRaw = null;
    try { m = mEl ? mEl.value : localStorage.getItem("ares_period_month"); } catch (_) { }
    try { yRaw = yEl ? yEl.value : localStorage.getItem("ares_period_year"); } catch (_) { }
    if (m === null || m === undefined || m === "") m = String(now.getMonth());
    const y = parseInt(yRaw, 10);
    return { month: m, year: Number.isFinite(y) ? y : now.getFullYear() };
  }
  function inPeriod(raw, p) {
    const d = ymOf(raw);
    if (!d) return false;
    if (p.month === "all") return d.y === p.year;
    if (p.month === "active") return true;
    return d.y === p.year && d.m === +p.month;
  }

  /* ==========================================================================
     LECTURE DES DONNÉES
     - Champs reconnus par alias (casse, accents, tirets ignorés)
     - Les listes des CRUD (autofleet_invoices_list, autofleet_locations_list)
       sont lues en priorité ; le seed autofleet_v1_* ne sert qu'en secours
     ========================================================================== */
  const AL = {
    // Factures
    fRef: ["numero", "numfacture", "nfacture", "numerofacture", "nofacture", "reffacture", "facture", "reference", "ref", "code", "id"],
    fLoc: ["locationid", "locationref", "reflocation", "reflocationassociee", "locationassociee", "location", "refloc", "idlocation", "contratid", "contrat"],
    fDate: ["dateemission", "issuedate", "emission", "datefacture", "datefacturation", "datecreation", "date"],
    fTtc: ["montantttc", "totalttc", "ttc", "totalttcdh", "totalttccalcule", "montanttotalttc", "montant", "total", "amount"],
    fHt: ["montantht", "amountht", "totalht", "ht", "montanthtdh"],
    fTva: ["tva", "vatrate", "tauxtva", "tvaappliquee", "taux"],
    fReg: ["modereglement", "paymentmethod", "reglement", "modepaiement", "moyenpaiement"],
    fStat: ["statut", "status", "etat", "statutpaiement", "statutdepaiement"],
    fAgence: ["agence", "agenceemettrice", "agencenom", "agencelabel", "agency", "ville", "city"],
    fClient: ["client", "clientnom", "nomclient", "clientid", "clientname"],
    // Locations
    lId: ["id", "numero", "ref", "reference", "code", "numcontrat", "numerocontrat", "reflocation", "contrat"],
    lDebut: ["datedebut", "debut", "datedepart", "startdate", "datelocation", "datedebutlocation"],
    lFin: ["datefin", "fin", "dateretour", "enddate"],
    lDuree: ["duree", "dureejours", "dureejour", "nbjours", "nbrjours", "jours", "days", "nombrejours"],
    lTarif: ["tarifjour", "tarifjournalier", "tarifjournalierdhjour", "dailyrate", "prixjour", "prixjournalier", "tarif"],
    lTotal: ["montanttotal", "total", "totalttc", "montant", "totaldh"],
    lStat: ["statut", "status", "etat"],
    lAgence: ["agence", "agencenom", "agencelabel", "agency", "ville"],
    lCar: ["voitureid", "vehiculeid", "voiture", "vehicule", "vehicle", "car", "idvoiture", "idvehicule"],
    lClient: ["clientid", "client", "clientnom", "nomclient", "idclient"],
    // Voitures
    vMarque: ["marque", "brand", "make"],
    vModele: ["modele", "model"],
    vFuel: ["carburant", "fuel", "motorisation", "energie"],
    vPrix: ["prixjour", "tarifjour", "prixjournalier", "dailyrate", "tarif"],
    vImmat: ["immatriculation", "immat", "plaque", "plate", "licenseplate", "matricule"],
    vKm: ["kilometrage", "mileage", "km"],
    vStat: ["statut", "status", "etat", "disponibilite"],
    // Clients
    cNom: ["nom", "lastname", "nomcomplet", "raisonsociale", "name"],
    cPrenom: ["prenom", "firstname"],
    cVille: ["ville", "city"],
    cTel: ["telephone", "tel", "phone", "gsm", "mobile"],
    cMail: ["email", "mail"]
  };

  const KEYMAP = new WeakMap();
  function keyMap(o) {
    let m = KEYMAP.get(o);
    if (!m) {
      m = {};
      Object.keys(o).forEach((k) => { const nk = normKey(k); if (!(nk in m)) m[nk] = o[k]; });
      KEYMAP.set(o, m);
    }
    return m;
  }
  function pick(o, aliases) {
    if (!o || typeof o !== "object") return undefined;
    const m = keyMap(o);
    for (const a of aliases) {
      const v = m[a];
      if (v !== undefined && v !== null && v !== "") return v;
    }
    return undefined;
  }
  const hasAny = (o, list) => pick(o, list) !== undefined;

  const SIG = {
    factures: {
      groups: ["fRef", "fLoc", "fDate", "fTtc", "fHt", "fTva", "fReg", "fStat", "fAgence", "fClient"],
      ok: (o) => hasAny(o, AL.fDate) && (hasAny(o, AL.fTtc) || hasAny(o, AL.fHt)) && !hasAny(o, AL.lDebut)
    },
    locations: {
      groups: ["lDebut", "lFin", "lDuree", "lTarif", "lTotal", "lStat", "lAgence", "lCar", "lClient"],
      ok: (o) => hasAny(o, AL.lDebut) && !hasAny(o, AL.vMarque)
    },
    voitures: {
      groups: ["vMarque", "vModele", "vFuel", "vPrix", "vImmat", "vKm", "vStat"],
      ok: (o) => hasAny(o, AL.vMarque) || hasAny(o, AL.vImmat) || hasAny(o, AL.vFuel)
    },
    clients: {
      groups: ["cNom", "cPrenom", "cVille", "cTel", "cMail"],
      ok: (o) => (hasAny(o, AL.cNom) || hasAny(o, AL.cPrenom)) &&
        (hasAny(o, AL.cTel) || hasAny(o, AL.cMail) || hasAny(o, AL.cVille)) &&
        !hasAny(o, AL.vMarque) && pick(o, ["permis", "experience", "numeropermis"]) === undefined
    }
  };
  const KINDS = Object.keys(SIG);
  const MIN_SCORE = 2;

  function scoreArray(arr, kind) {
    if (!Array.isArray(arr) || !arr.length) return 0;
    const sig = SIG[kind];
    const sample = arr.slice(0, 8).filter((x) => x && typeof x === "object" && !Array.isArray(x));
    if (!sample.length) return 0;
    let total = 0;
    sample.forEach((o) => {
      if (!sig.ok(o)) return;
      total += sig.groups.reduce((a, g) => a + (hasAny(o, AL[g]) ? 1 : 0), 0);
    });
    return total / sample.length;
  }

  function unwrap(parsed, key, out, depth) {
    if (Array.isArray(parsed)) { out.push({ key, arr: parsed }); return; }
    if (!parsed || typeof parsed !== "object" || depth > 2) return;
    const keys = Object.keys(parsed);
    keys.forEach((k) => {
      const v = parsed[k];
      if (Array.isArray(v)) out.push({ key: `${key}.${k}`, arr: v });
      else if (v && typeof v === "object") unwrap(v, `${key}.${k}`, out, depth + 1);
    });
    const vals = keys.map((k) => parsed[k]);
    if (vals.length && vals.every((v) => v && typeof v === "object" && !Array.isArray(v))) {
      out.push({ key: `${key}{}`, arr: vals }); // dictionnaire id → enregistrement
    }
  }

  function gatherCandidates() {
    const out = [];
    [[() => localStorage, ""], [() => sessionStorage, "session:"]].forEach(([get, prefix]) => {
      try {
        const st = get();
        for (let i = 0; i < st.length; i++) {
          const k = st.key(i);
          try { unwrap(JSON.parse(st.getItem(k)), prefix + k, out, 0); } catch (_) { }
        }
      } catch (_) { }
    });
    // Stockage (seed autofleet_v1_*) : utilisé uniquement en secours
    let API = null;
    try { API = (typeof Stockage !== "undefined") ? Stockage : window.Stockage; } catch (_) { }
    if (API && typeof API.getAll === "function") {
      const names = { factures: ["factures"], locations: ["locations"], voitures: ["voitures"], clients: ["clients"] };
      Object.keys(names).forEach((kind) => names[kind].forEach((n) => {
        try { const r = API.getAll(n); if (Array.isArray(r)) out.push({ key: `Stockage.getAll("${n}")`, arr: r }); } catch (_) { }
      }));
    }
    return out;
  }

  let SOURCES = {}, ALTS = {};
  function forcedKey(kind) {
    try { const k = localStorage.getItem(`ares_chart_key_${kind}`); if (k) return k; } catch (_) { }
    return (window.ARES_CHART_KEYS && window.ARES_CHART_KEYS[kind]) || null;
  }

  // Clés des CRUD (prioritaires sur le seed de donnees.js)
  const PREFERRED = {
    factures: ["autofleet_invoices_list"],
    locations: ["autofleet_locations_list"],
    voitures: [],
    clients: []
  };
  // Listes des CRUD (autofleet_xxx_list), à ne pas confondre avec le seed autofleet_v1_xxx
  const isCrudKey = (k) => /^autofleet_(?!v1_).+_list$/.test(k);

  function readStore() {
    const cands = gatherCandidates();
    const raw = {};
    SOURCES = {}; ALTS = {};
    KINDS.forEach((kind) => {
      const singular = kind.slice(0, -1);
      const scored = cands.map((c) => {
        const score = scoreArray(c.arr, kind);
        const nk = normKey(c.key);
        const nameHit = nk.includes(kind) || nk.includes(singular) ? 1 : 0;
        return { ...c, score, rank: score + nameHit * 1.5 + (isCrudKey(c.key) ? 3 : 0) + Math.min(c.arr.length, 200) / 1000 };
      }).filter((c) => c.score >= MIN_SCORE);
      ALTS[kind] = scored.map((c) => ({ key: c.key, lignes: c.arr.length, score: +c.score.toFixed(2) }));

      let best = null, tag = "";
      const forced = forcedKey(kind);
      if (forced) { best = cands.find((c) => c.key === forced) || null; if (best) tag = " [forcé]"; }
      if (!best) {
        for (const k of PREFERRED[kind]) {
          const c = cands.find((x) => x.key === k);
          if (c) { best = c; tag = " [CRUD]"; break; }
        }
      }
      if (!best) scored.forEach((c) => { if (!best || c.rank > best.rank + 1e-9) best = c; });

      raw[kind] = best ? best.arr : [];
      SOURCES[kind] = best ? `${best.key} (${best.arr.length})${tag}` : "introuvable";
    });
    return raw;
  }

  /* ----------------------- Normalisation des enregistrements ----------------------- */
  const isCancelled = (s) => s.includes("annul");
  const isActiveLoc = (s) => s.includes("cours") || s.includes("reserv");
  // « impayée » / « non payée » ne sont PAS payées
  const isPaid = (s) => s.includes("pay") && !s.includes("impay") && !s.includes("non pay");

  function normFacture(f) {
    const ht = num(pick(f, AL.fHt));
    let amount = num(pick(f, AL.fTtc));
    if (!(amount > 0) && ht > 0) {
      const rawTva = pick(f, AL.fTva);
      let t = rawTva === undefined ? 20 : num(rawTva);
      if (t > 0 && t < 1) t *= 100;
      amount = Math.round(ht * (1 + t / 100));
    }
    const locRef = S(pick(f, AL.fLoc));
    return {
      raw: f,
      ref: S(pick(f, AL.fRef)),
      locRef,
      locKey: locRef ? refKey(locRef) : "",
      clientRaw: pick(f, AL.fClient),
      date: pick(f, AL.fDate),
      amount,
      statut: norm(S(pick(f, AL.fStat))),
      agenceRaw: pick(f, AL.fAgence)
    };
  }

  function normLocation(l) {
    const m = keyMap(l);
    const ids = [];
    AL.lId.forEach((a) => { const v = m[a]; if (v !== undefined && v !== null && v !== "") ids.push(refKey(S(v))); });
    const duree = num(pick(l, AL.lDuree));
    const tarif = num(pick(l, AL.lTarif));
    let total = num(pick(l, AL.lTotal));
    if (!(total > 0) && duree > 0 && tarif > 0) total = duree * tarif;
    return {
      raw: l,
      ids: Array.from(new Set(ids)),
      debut: pick(l, AL.lDebut),
      fin: pick(l, AL.lFin),
      duree,
      tarif,
      total,
      statut: norm(S(pick(l, AL.lStat))),
      agenceRaw: pick(l, AL.lAgence),
      carRef: pick(l, AL.lCar),
      clientRef: pick(l, AL.lClient),
      days: 1
    };
  }

  function normCar(v) {
    const m = keyMap(v);
    const ids = [];
    ["id", "immatriculation", "immat", "plaque", "plate", "matricule"].forEach((a) => { if (m[a] !== undefined && m[a] !== "") ids.push(refKey(S(m[a]))); });
    return {
      raw: v,
      ids,
      label: norm(`${S(pick(v, AL.vMarque))} ${S(pick(v, AL.vModele))}`).trim(),
      fuel: norm(S(pick(v, AL.vFuel))),
      statut: norm(S(pick(v, AL.vStat))),
      prix: num(pick(v, AL.vPrix))
    };
  }

  function normClient(c) {
    const m = keyMap(c);
    const nom = norm(S(pick(c, AL.cNom))), pre = norm(S(pick(c, AL.cPrenom)));
    const names = [nom, `${pre} ${nom}`.trim(), `${nom} ${pre}`.trim()].filter(Boolean);
    return {
      raw: c,
      ids: m.id !== undefined ? [refKey(S(m.id))] : [],
      names,
      ville: pick(c, AL.cVille)
    };
  }

  function durationOf(l, findCar) {
    if (l.duree > 0) return Math.round(l.duree);
    if (l.tarif > 0 && l.total > 0) {
      const d = l.total / l.tarif;
      if (d >= 1 && Math.abs(d - Math.round(d)) < 0.01) return Math.round(d);
    }
    const d1 = toDate(l.debut), d2 = toDate(l.fin);
    if (d1 && d2) { const d = Math.round((d2 - d1) / 86400000); if (d >= 1) return d; }
    const car = findCar(l.carRef);
    if (car && car.prix > 0 && l.total > 0) {
      const d = l.total / car.prix;
      if (d >= 1 && Math.abs(d - Math.round(d)) < 0.01) return Math.round(d);
    }
    return 1;
  }

  function buildModel() {
    const raw = readStore();
    const factures = raw.factures.filter((x) => x && typeof x === "object").map(normFacture);
    const locations = raw.locations.filter((x) => x && typeof x === "object").map(normLocation);
    const voitures = raw.voitures.filter((x) => x && typeof x === "object").map(normCar);
    const clients = raw.clients.filter((x) => x && typeof x === "object").map(normClient);

    const carByKey = {};
    voitures.forEach((c) => c.ids.forEach((k) => { carByKey[k] = c; }));
    const findCar = (ref) => {
      const s = S(ref);
      if (!s) return null;
      const k = refKey(s);
      if (carByKey[k]) return carByKey[k];
      const n = norm(s);
      return voitures.find((c) => c.label && n.includes(c.label)) || null;
    };

    const cliByKey = {};
    clients.forEach((c) => { c.ids.forEach((k) => { cliByKey[k] = c; }); c.names.forEach((n) => { cliByKey[n] = c; }); });
    const findClient = (ref) => {
      const s = S(ref);
      if (!s) return null;
      return cliByKey[refKey(s)] || cliByKey[norm(s)] || null;
    };

    const locByRef = {};
    locations.forEach((l) => { l.days = durationOf(l, findCar); l.ids.forEach((k) => { if (!locByRef[k]) locByRef[k] = l; }); });
    const billedKeys = new Set(factures.map((f) => f.locKey).filter(Boolean));

    return { factures, locations, voitures, clients, findCar, findClient, locByRef, billedKeys };
  }

  /* ----------------------------- Villes / agences ----------------------------- */
  function cityOf(v) {
    const s = norm(S(v));
    if (!s) return null;
    for (const c of CITIES) {
      if (c.keys.some((k) => new RegExp(`\\b${k}\\b`).test(s))) return c.name;
    }
    return null;
  }
  const firstCity = (...vals) => { for (const v of vals) { const c = cityOf(v); if (c) return c; } return null; };

  // Agence d'une facture : champ agence → location liée → ville du client
  function factureCity(f, model) {
    const loc = f.locKey ? model.locByRef[f.locKey] : null;
    const cli = model.findClient(f.clientRaw);
    return firstCity(f.agenceRaw, loc && loc.agenceRaw, cli && cli.ville) || "Autre";
  }

  /* ----------------------------- Diagnostic console ----------------------------- */
  window.aresChartsDebug = function () {
    const m = buildModel();
    console.info("[ARES] Sources retenues :", SOURCES);
    console.info("[ARES] Collections compatibles trouvées :", ALTS);
    console.info("[ARES] Période lue :", readPeriod());
    console.table(m.factures.map((f) => ({ facture: f.ref, location: f.locRef, date: String(f.date), ttc: Math.round(f.amount), statut: f.statut, agence: factureCity(f, m) })));
    console.table(m.locations.map((l) => ({ id: l.ids[0], debut: String(l.debut), jours: l.days, total: l.total, statut: l.statut, agence: S(l.agenceRaw) })));
    console.info(`[ARES] Voitures : ${m.voitures.length} • Clients : ${m.clients.length}`);
    return SOURCES;
  };
  window.aresPinSource = function (kind, key) {
    if (!SIG[kind]) { console.warn("[ARES] entité inconnue :", kind, "(factures|locations|voitures|clients)"); return; }
    try {
      if (key) localStorage.setItem(`ares_chart_key_${kind}`, key);
      else localStorage.removeItem(`ares_chart_key_${kind}`);
    } catch (_) { }
    renderAll();
    console.info("[ARES] Sources :", SOURCES);
  };

  /* ==========================================================================
     1) REVENUS & PERFORMANCE — courbe (Factures TTC + Locations non facturées)
     ========================================================================== */
  let headerToken = 0;

  function buildSeries(mode, model, period) {
    const rev = Array(12).fill(0), cnt = Array(12).fill(0);
    const add = (raw, amt) => {
      const d = ymOf(raw);
      if (!d || d.y !== period.year) return;
      rev[d.m] += amt; cnt[d.m] += 1;
    };
    const active = period.month === "active";
    const facs = model.factures.filter((f) => !isCancelled(f.statut) && (!active || !isPaid(f.statut)));
    const locs = model.locations.filter((l) => !isCancelled(l.statut) && (!active || isActiveLoc(l.statut)));

    if (mode === "factures") {
      facs.forEach((f) => add(f.date, f.amount));
    } else if (mode === "locations") {
      locs.forEach((l) => add(l.debut, l.total));
    } else {
      facs.forEach((f) => add(f.date, f.amount));
      locs.filter((l) => !l.ids.some((k) => model.billedKeys.has(k))).forEach((l) => add(l.debut, l.total));
    }

    const sel = /^\d+$/.test(period.month) ? +period.month : -1;
    const total = Math.round(sel >= 0 ? rev[sel] : rev.reduce((a, b) => a + b, 0));
    let growth = null;
    if (sel > 0 && rev[sel - 1] > 0) {
      growth = ((rev[sel] - rev[sel - 1]) / rev[sel - 1]) * 100;
    } else if (sel < 0) {
      const nz = rev.filter((v) => v > 0);
      if (nz.length >= 2) growth = ((nz[nz.length - 1] - nz[nz.length - 2]) / nz[nz.length - 2]) * 100;
    }
    return { rev: rev.map(Math.round), cnt, sel, total, growth };
  }

  // Mois affiché par défaut dans la pastille : mois sélectionné, sinon dernier mois avec des revenus
  function defaultMonthIdx(series) {
    if (series.sel >= 0) return series.sel;
    for (let k = 11; k >= 0; k--) { if (series.rev[k] > 0) return k; }
    return 11;
  }

  function setRevenueHeader(series, period, delay) {
    const token = ++headerToken;
    const run = () => {
      if (token !== headerToken) return;
      countTo($("perfTotalAmount"), series.total, 650);
      const g = $("perfGrowthBadge");
      if (g) g.textContent = series.growth == null ? "—" : `${series.growth >= 0 ? "↑ +" : "↓ "}${series.growth.toFixed(1)}%`;
      const i = defaultMonthIdx(series);
      setText("chartFloatBadge", `${MONTHS_SHORT[i]} ${period.year} • ${fmtMAD(series.rev[i])}`);
    };
    if (delay) setTimeout(run, delay); else run();
  }

  const monthAvg = (series) => {
    const nz = series.rev.filter((v) => v > 0);
    return nz.length ? nz.reduce((a, b) => a + b, 0) / nz.length : 0;
  };

  function renderRevenueLine(model, period) {
    if (!$("revenuePerfChart")) return;
    const rangeSel = $("perfRangeSelect");
    const now = new Date();
    const state = { mode: rangeSel ? rangeSel.value : "all", series: null };
    const toData = (s) => s.rev.map((v, i) => (period.year === now.getFullYear() && i > now.getMonth() && v === 0 ? null : v));
    state.series = buildSeries(state.mode, model, period);
    // La ligne de moyenne n'a de sens qu'avec au moins 2 mois de revenus
    const avgOpts = (s) => {
      const nz = s.rev.filter((v) => v > 0).length;
      return nz >= 2
        ? { value: monthAvg(s), text: `Moy. ${fmtK(monthAvg(s))} / mois` }
        : { value: 0, text: "" };
    };

    const glow = {
      id: "aresLineGlow",
      beforeDatasetsDraw(c) { c.ctx.save(); c.ctx.shadowColor = "rgba(22,139,255,0.45)"; c.ctx.shadowBlur = 14; },
      afterDatasetsDraw(c) { c.ctx.restore(); }
    };
    const crosshair = {
      id: "aresCrosshair",
      afterDraw(chart) {
        const act = chart.tooltip && chart.tooltip._active;
        if (!act || !act.length) return;
        const x = act[0].element.x;
        const { top, bottom } = chart.chartArea;
        const c = chart.ctx;
        c.save();
        c.setLineDash([4, 4]);
        c.strokeStyle = "rgba(22,139,255,0.55)";
        c.lineWidth = 1;
        c.beginPath(); c.moveTo(x, top); c.lineTo(x, bottom); c.stroke();
        c.restore();
      }
    };

    const chart = mount("revenuePerfChart", {
      type: "line",
      plugins: [glow, crosshair, avgLinePlugin],
      data: {
        labels: MONTHS_SHORT,
        datasets: [{
          label: "Chiffre d'affaires (DH)",
          data: toData(state.series),
          // Dégradé horizontal cyan → bleu → rouge
          borderColor: (c) => {
            const { ctx, chartArea } = c.chart;
            if (!chartArea) return RED;
            const g = ctx.createLinearGradient(chartArea.left, 0, chartArea.right, 0);
            g.addColorStop(0, CYAN);
            g.addColorStop(0.5, BLUE);
            g.addColorStop(1, RED);
            return g;
          },
          backgroundColor: (c) => vGradient(c.chart, "rgba(22,139,255,0.32)", "rgba(22,139,255,0)"),
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          spanGaps: false,
          pointRadius: (c) => (c.dataIndex === state.series.sel ? 7 : (c.raw > 0 ? 4 : 0)),
          pointHoverRadius: 7,
          pointBackgroundColor: (c) => (c.dataIndex === state.series.sel ? RED : "#FFFFFF"),
          pointBorderColor: (c) => (c.dataIndex === state.series.sel ? "#FFFFFF" : BLUE),
          pointBorderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        animation: { duration: 900, easing: "easeOutQuart" },
        layout: { padding: { top: 8, right: 6 } },
        // Survol : affiche le mois survolé ; hors survol : revient au mois sélectionné
        onHover: (_e, els) => {
          const i = els.length ? els[0].index : defaultMonthIdx(state.series);
          setText("chartFloatBadge", `${MONTHS_SHORT[i]} ${period.year} • ${fmtMAD(state.series.rev[i])}`);
        },
        plugins: {
          legend: { display: false },
          aresAvgLine: avgOpts(state.series),
          tooltip: {
            ...tooltipBase,
            displayColors: false,
            callbacks: {
              title: (items) => `${MONTHS_FR[items[0].dataIndex]} ${period.year}`,
              label: (c) => fmtMAD(c.parsed.y),
              afterLabel: (c) => {
                const n = state.series.cnt[c.dataIndex];
                const unit = state.mode === "factures" ? "facture(s)" : state.mode === "locations" ? "contrat(s)" : "opération(s)";
                return `${n} ${unit}`;
              }
            }
          }
        },
        scales: {
          x: { grid: { display: false }, border: { display: false }, ticks: { color: TH.muted, font: { family: FONT, size: 10 } } },
          y: {
            beginAtZero: true,
            suggestedMax: 1000,
            border: { display: false },
            grid: { color: TH.grid },
            ticks: { color: TH.muted, font: { family: FONT, size: 10 }, callback: (v) => fmtK(v) }
          }
        }
      }
    });

    setRevenueHeader(state.series, period, 720);

    if (rangeSel && chart) {
      rangeSel.onchange = () => {
        state.mode = rangeSel.value;
        state.series = buildSeries(state.mode, model, period);
        chart.data.datasets[0].data = toData(state.series);
        chart.options.plugins.aresAvgLine = avgOpts(state.series);
        chart.update();
        setRevenueHeader(state.series, period, 0);
      };
    }
  }

  /* ==========================================================================
     2) REVENUS PAR AGENCE — barres premium
     ========================================================================== */
  const agencyTrackPlugin = {
    id: "aresAgencyTrack",
    beforeDatasetsDraw(chart) {
      const { ctx, chartArea } = chart;
      if (!chartArea) return;
      ctx.save();
      ctx.fillStyle = "rgba(148,163,184,0.10)";
      chart.getDatasetMeta(0).data.forEach((bar) => {
        rrect(ctx, bar.x - bar.width / 2, chartArea.top, bar.width, chartArea.bottom - chartArea.top, 12);
        ctx.fill();
      });
      ctx.restore();
    }
  };

  const agencyLabelsPlugin = {
    id: "aresAgencyLabels",
    afterDatasetsDraw(chart, _a, opts) {
      if (!opts || !opts.rows) return;
      const ctx = chart.ctx;
      ctx.save();
      ctx.textAlign = "center";
      chart.getDatasetMeta(0).data.forEach((bar, i) => {
        const r = opts.rows[i];
        if (!r || r.total <= 0) return;
        const isLeader = i === opts.leaderIdx;
        const share = opts.total > 0 ? Math.round((r.total / opts.total) * 100) : 0;
        ctx.textBaseline = "bottom";
        ctx.font = "800 12px 'JetBrains Mono', monospace";
        ctx.fillStyle = isLeader ? accent() : TH.label;
        ctx.fillText(fmtK(r.total), bar.x, bar.y - 6);
        ctx.font = "700 10px Inter, sans-serif";
        ctx.fillStyle = TH.muted;
        ctx.fillText(`${share}%`, bar.x, bar.y - 21);
        if (isLeader) {
          ctx.font = "800 9px Inter, sans-serif";
          ctx.fillStyle = RED;
          ctx.fillText("★ LEADER", bar.x, bar.y - 34);
        }
      });
      ctx.restore();
    }
  };

  function renderRevenusBar(model, period) {
    if (!$("chartRevenusBar")) return;
    const valid = model.factures.filter((f) => !isCancelled(f.statut));
    let list = valid.filter((f) => (period.month === "active" ? !isPaid(f.statut) : inPeriod(f.date, period)));
    let fallback = false;
    if (!list.length && valid.length) { list = valid; fallback = true; }

    const mk = (city) => ({ city, total: 0, count: 0, paid: 0, pending: 0, late: 0 });
    const rows = CITIES.map((c) => mk(c.name));
    const other = mk("Autre");
    list.forEach((f) => {
      const city = factureCity(f, model);
      const r = rows.find((x) => x.city === city) || other;
      const a = f.amount;
      r.total += a; r.count += 1;
      if (isPaid(f.statut)) r.paid += a;
      else if (f.statut.includes("retard")) r.late += a;
      else r.pending += a;
    });
    if (other.count) rows.push(other);

    const total = rows.reduce((a, r) => a + r.total, 0);
    const max = Math.max(...rows.map((r) => r.total));
    const leaderIdx = max > 0 ? rows.findIndex((r) => r.total === max) : -1;
    const active = rows.filter((r) => r.count > 0);
    const avg = active.length ? total / active.length : 0;

    countTo($("kpiRevenusBarTotal"), total, 700);
    setText("kpiRevenusBarLeader", leaderIdx >= 0 ? `Leader : ${rows[leaderIdx].city} (${fmtMAD(max)})` : "Aucune facture");
    setText("revenusBarMeta", `Entité Factures • ${CITIES.length} villes • ${list.length} facture(s)`);
    setBadge($("badgeRevenusBar"), fallback);

    mount("chartRevenusBar", {
      type: "bar",
      plugins: [agencyTrackPlugin, barShinePlugin, avgLinePlugin, agencyLabelsPlugin],
      data: {
        labels: rows.map((r) => r.city),
        datasets: [{
          label: "Revenus TTC (DH)",
          data: rows.map((r) => Math.round(r.total)),
          backgroundColor: (c) => (c.dataIndex === leaderIdx
            ? vGradient(c.chart, "#FF6B80", "#B30F28")
            : vGradient(c.chart, "#5BD0FF", "#168BFF")),
          hoverBackgroundColor: (c) => (c.dataIndex === leaderIdx ? "#FF3B55" : "#7DD3FC"),
          borderRadius: 12,
          borderSkipped: false,
          barPercentage: 0.62,
          categoryPercentage: 0.9
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 1000, easing: "easeOutQuart" },
        layout: { padding: { top: 42, left: 2, right: 2 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          aresAgencyLabels: { rows, total, leaderIdx },
          aresAvgLine: { value: avg, text: `Moy. ${fmtK(avg)}` },
          tooltip: {
            ...tooltipBase,
            displayColors: false,
            callbacks: {
              title: (items) => `Agence ${items[0].label}`,
              label: (c) => ` ${fmtMAD(c.parsed.y)} TTC`,
              afterLabel: (c) => {
                const r = rows[c.dataIndex];
                const share = total > 0 ? Math.round((r.total / total) * 100) : 0;
                return [
                  `${r.count} facture(s) • ${share}% du total`,
                  `● Payées : ${fmtMAD(r.paid)}`,
                  `● En attente : ${fmtMAD(r.pending)}`,
                  `● En retard : ${fmtMAD(r.late)}`
                ];
              }
            }
          }
        },
        scales: {
          x: { grid: { display: false }, border: { display: false }, ticks: { color: TH.muted, maxRotation: 0, minRotation: 0, autoSkip: false, padding: 6, font: { family: FONT, size: 10, weight: "700" } } },
          y: {
            beginAtZero: true,
            suggestedMax: max > 0 ? Math.ceil((max * 1.1) / 1000) * 1000 : 1000,
            border: { display: false, dash: [4, 5] },
            grid: { color: TH.grid, drawTicks: false },
            ticks: { display: false }
          }
        }
      }
    });
  }

  /* ==========================================================================
     3) DURÉES DE LOCATION — histogramme premium
     ========================================================================== */
  const BINS = [
    { label: "1 j", min: 1, max: 1, color: ["#7DD3FC", "#38BDF8"] },
    { label: "2–3 j", min: 2, max: 3, color: ["#5BD0FF", "#1FA2FF"] },
    { label: "4–7 j", min: 4, max: 7, color: ["#4DB5FF", "#168BFF"] },
    { label: "8–14 j", min: 8, max: 14, color: ["#3B8BFF", "#1255D6"] },
    { label: "15–29 j", min: 15, max: 29, color: ["#6D7BFF", "#3B3FD6"] },
    { label: "30+ j", min: 30, max: Infinity, color: ["#A78BFA", "#6D3FE0"] }
  ];

  const dureesTrackPlugin = {
    id: "aresDureesTrack",
    beforeDatasetsDraw(chart) {
      const { ctx, chartArea } = chart;
      if (!chartArea) return;
      ctx.save();
      ctx.fillStyle = "rgba(148,163,184,0.10)";
      chart.getDatasetMeta(0).data.forEach((bar) => {
        rrect(ctx, bar.x - bar.width / 2, chartArea.top, bar.width, chartArea.bottom - chartArea.top, 10);
        ctx.fill();
      });
      ctx.restore();
    }
  };

  const dureesLabelsPlugin = {
    id: "aresDureesLabels",
    afterDatasetsDraw(chart, _a, opts) {
      if (!opts || !opts.bins) return;
      const ctx = chart.ctx;
      ctx.save();
      ctx.textAlign = "center";
      chart.getDatasetMeta(0).data.forEach((bar, i) => {
        const b = opts.bins[i];
        if (!b || b.count <= 0) return;
        const isPeak = i === opts.peakIdx;
        const share = opts.n ? Math.round((b.count / opts.n) * 100) : 0;
        ctx.textBaseline = "bottom";
        ctx.font = "800 13px 'JetBrains Mono', monospace";
        ctx.fillStyle = isPeak ? accent() : TH.label;
        ctx.fillText(String(b.count), bar.x, bar.y - 6);
        ctx.font = "700 10px Inter, sans-serif";
        ctx.fillStyle = TH.muted;
        ctx.fillText(`${share}%`, bar.x, bar.y - 22);
        if (isPeak) {
          ctx.font = "800 9px Inter, sans-serif";
          ctx.fillStyle = RED;
          ctx.fillText("★ PIC", bar.x, bar.y - 35);
        }
      });
      ctx.restore();
    }
  };

  function renderDureesHisto(model, period) {
    if (!$("chartDureesHisto")) return;
    const valid = model.locations.filter((l) => !isCancelled(l.statut));
    let list = valid.filter((l) => (period.month === "active" ? isActiveLoc(l.statut) : inPeriod(l.debut, period)));
    let fallback = false;
    if (!list.length && valid.length) { list = valid; fallback = true; }

    const bins = BINS.map((b) => ({ ...b, count: 0, days: 0, ca: 0 }));
    let totalDays = 0;
    list.forEach((l) => {
      const d = l.days;
      totalDays += d;
      const b = bins.find((x) => d >= x.min && d <= x.max) || bins[bins.length - 1];
      b.count += 1; b.days += d; b.ca += l.total;
    });
    const n = list.length;
    const avg = n ? totalDays / n : 0;
    const peak = Math.max(...bins.map((b) => b.count));
    const peakIdx = peak > 0 ? bins.findIndex((b) => b.count === peak) : -1;
    const usedBins = bins.filter((b) => b.count > 0).length;
    const avgContracts = usedBins >= 2 ? n / usedBins : 0;

    setText("kpiDureesTotal", `${totalDays} j`);
    setText("kpiDureesAvg", `Moy. ${avg.toFixed(1)} j / contrat (${n})`);
    setText("dureesHistoMeta", `Entité Locations • ${n} contrat(s)`);
    const badge = $("badgeDureesHisto");
    setBadge(badge, fallback);
    if (badge) badge.style.whiteSpace = "nowrap";

    mount("chartDureesHisto", {
      type: "bar",
      plugins: [dureesTrackPlugin, barShinePlugin, avgLinePlugin, dureesLabelsPlugin],
      data: {
        labels: bins.map((b) => b.label),
        datasets: [{
          label: "Contrats",
          data: bins.map((b) => b.count),
          backgroundColor: (c) => (c.dataIndex === peakIdx
            ? vGradient(c.chart, "#FF6B80", "#B30F28")
            : vGradient(c.chart, bins[c.dataIndex].color[0], bins[c.dataIndex].color[1])),
          hoverBackgroundColor: (c) => (c.dataIndex === peakIdx ? "#FF3B55" : bins[c.dataIndex].color[0]),
          borderRadius: 12,
          borderSkipped: false,
          barPercentage: 0.72,
          categoryPercentage: 0.92
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 1000, easing: "easeOutQuart" },
        layout: { padding: { top: 42, left: 2, right: 2 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          aresDureesLabels: { bins, n, peakIdx },
          aresAvgLine: { value: avgContracts, text: `Moy. ${avgContracts.toFixed(1)}` },
          tooltip: {
            ...tooltipBase,
            displayColors: false,
            callbacks: {
              title: (items) => `Durée ${items[0].label}`,
              label: (c) => ` ${c.parsed.y} contrat(s)`,
              afterLabel: (c) => {
                const b = bins[c.dataIndex];
                const share = n ? Math.round((b.count / n) * 100) : 0;
                return [`${share}% des contrats`, `${b.days} jour(s) cumulés`, `${fmtMAD(b.ca)} de CA`];
              }
            }
          }
        },
        scales: {
          x: { grid: { display: false }, border: { display: false }, ticks: { color: TH.muted, maxRotation: 0, autoSkip: false, padding: 6, font: { family: FONT, size: 10, weight: "700" } } },
          y: { beginAtZero: true, suggestedMax: Math.max(peak + 1, 4), border: { display: false }, grid: { color: TH.grid, drawTicks: false }, ticks: { display: false, precision: 0 } }
        }
      }
    });
  }

  /* ==========================================================================
     4) RÉPARTITION MOTORISATION — donut rayé
     ========================================================================== */
  function fuelOf(v) {
    const s = v.fuel;
    if (s.includes("hybri")) return "Hybride";
    if (s.includes("electr")) return "Électrique";
    if (s.includes("dies") || s.includes("gasoil")) return "Diesel";
    if (s.includes("ess") || s.includes("petrol") || s.includes("gasoline")) return "Essence";
    return "Autre";
  }

  function stripe(color) {
    const c = document.createElement("canvas");
    c.width = c.height = 12;
    const x = c.getContext("2d");
    x.fillStyle = hexToRgba(color, 0.3);
    x.fillRect(0, 0, 12, 12);
    x.strokeStyle = color;
    x.lineWidth = 4.5;
    x.beginPath();
    [[-6, 6, 6, -6], [0, 12, 12, 0], [6, 18, 18, 6]].forEach(([x1, y1, x2, y2]) => { x.moveTo(x1, y1); x.lineTo(x2, y2); });
    x.stroke();
    return x.createPattern(c, "repeat");
  }

  const donutCenterPlugin = {
    id: "aresDonutCenter",
    afterDraw(chart, _a, opts) {
      const { ctx, chartArea } = chart;
      if (!chartArea) return;
      const cx = (chartArea.left + chartArea.right) / 2;
      const cy = (chartArea.top + chartArea.bottom) / 2;
      const r = Math.max(10, Math.min(chartArea.right - chartArea.left, chartArea.bottom - chartArea.top) * 0.31 - 3);
      let big = String(opts.total || 0), small = "PARC";
      const act = chart.getActiveElements();
      if (!opts.empty && act.length) {
        const i = act[0].index;
        big = String(chart.data.datasets[0].data[i]);
        small = String(chart.data.labels[i]).toUpperCase();
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = TH.light ? "#FFFFFF" : "#0F172A";
      ctx.shadowColor = "rgba(22,139,255,0.35)";
      ctx.shadowBlur = 16;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(22,139,255,0.45)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = TH.light ? "#0F172A" : "#FFFFFF";
      ctx.font = "800 26px Manrope, Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(big, cx, cy - 8);
      ctx.fillStyle = TH.muted;
      ctx.font = "700 10.5px Inter, sans-serif";
      ctx.fillText(small, cx, cy + 14);
      ctx.restore();
    }
  };

  function donutTooltipEl() {
    let el = $("aresDonutTooltip");
    if (!el) { el = document.createElement("div"); el.id = "aresDonutTooltip"; el.setAttribute("role", "tooltip"); document.body.appendChild(el); }
    return el;
  }

  function renderDonut(model) {
    if (!$("chartMotorisationDonut")) return;
    const BASE = [
      { key: "Diesel", color: BLUE }, { key: "Essence", color: RED },
      { key: "Hybride", color: CYAN }, { key: "Électrique", color: SLATE }, { key: "Autre", color: VIOLET }
    ];
    const counts = Object.fromEntries(BASE.map((f) => [f.key, 0]));
    model.voitures.forEach((v) => { counts[fuelOf(v)] += 1; });
    const fuels = BASE.filter((f) => f.key !== "Autre" || counts.Autre > 0);
    const data = fuels.map((f) => counts[f.key]);
    const total = data.reduce((a, b) => a + b, 0);
    const empty = total === 0;

    const tip = donutTooltipEl();
    const chart = mount("chartMotorisationDonut", {
      type: "doughnut",
      plugins: [donutCenterPlugin],
      data: {
        labels: fuels.map((f) => f.key),
        datasets: [{
          data: empty ? [1] : data,
          backgroundColor: empty ? ["rgba(148,163,184,0.25)"] : fuels.map((f) => stripe(f.color)),
          hoverBackgroundColor: empty ? ["rgba(148,163,184,0.25)"] : fuels.map((f) => f.color),
          borderWidth: 0,
          spacing: 4,
          borderRadius: 8,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "62%",
        layout: { padding: 10 },
        animation: { animateRotate: true, duration: 900 },
        plugins: {
          legend: { display: false },
          aresDonutCenter: { empty, total },
          tooltip: {
            enabled: false,
            external({ chart: ch, tooltip }) {
              if (empty || tooltip.opacity === 0) { tip.classList.remove("visible"); return; }
              const item = tooltip.dataPoints && tooltip.dataPoints[0];
              if (!item) return;
              const color = fuels[item.dataIndex].color;
              const pct = Math.round((item.raw / total) * 100);
              const rect = ch.canvas.getBoundingClientRect();
              tip.innerHTML =
                `<span style="display:inline-flex;align-items:center;gap:7px;">` +
                `<i style="width:9px;height:9px;border-radius:2px;background:${color};display:inline-block;"></i>` +
                `<span>${item.label}</span><strong style="margin-left:4px;">${item.raw} véhicule(s) • ${pct}%</strong></span>`;
              tip.style.left = `${rect.left + tooltip.caretX}px`;
              tip.style.top = `${rect.top + tooltip.caretY - 10}px`;
              tip.classList.add("visible");
            }
          }
        }
      }
    });
    if (chart) chart.canvas.onmouseleave = () => tip.classList.remove("visible");

    const host = $("donutLegendCards");
    if (host) {
      host.innerHTML = empty
        ? `<div style="color:${TH.muted};font-size:0.82rem;">Aucun véhicule enregistré.</div>`
        : fuels.map((f, i) => {
          const pct = Math.round((data[i] / total) * 100);
          return `<button type="button" class="ares-legend-pill" data-i="${i}">` +
            `<span class="ares-legend-left"><span class="ares-legend-dot" style="background:${f.color};box-shadow:0 0 8px ${f.color}66;"></span>` +
            `<span><strong>${f.key}</strong><small>${data[i]}/${total}</small></span></span>` +
            `<span class="ares-legend-pct">${pct}%</span></button>`;
        }).join("");
      host.querySelectorAll("[data-i]").forEach((b) => {
        const i = +b.getAttribute("data-i");
        b.addEventListener("mouseenter", () => highlight(chart, i));
        b.addEventListener("mouseleave", () => clearHighlight(chart));
      });
    }
  }

  /* ==========================================================================
     5) STATUTS DE LA FLOTTE — pie
     ========================================================================== */
  function statusOf(v) {
    const s = v.statut;
    if (/hors|indispo/.test(s)) return "Hors service";
    if (s.includes("maint")) return "En maintenance";
    if (/lou|locat/.test(s)) return "Louée";
    if (s.includes("dispo")) return "Disponible";
    return "Autre";
  }

  const pieLabelsPlugin = {
    id: "aresPieLabels",
    afterDatasetsDraw(chart, _a, opts) {
      if (opts && opts.empty) return;
      const meta = chart.getDatasetMeta(0);
      const data = chart.data.datasets[0].data;
      const visTotal = data.reduce((a, v, i) => a + (chart.getDataVisibility(i) ? v : 0), 0);
      if (!visTotal) return;
      const ctx = chart.ctx;
      ctx.save();
      ctx.font = "800 12px Manrope, Inter, sans-serif";
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 4;
      meta.data.forEach((arc, i) => {
        if (!chart.getDataVisibility(i) || !data[i]) return;
        const pct = (data[i] / visTotal) * 100;
        if (pct < 7) return;
        const mid = (arc.startAngle + arc.endAngle) / 2;
        const off = (arc.options.offset || 0) / 2;
        const rr = arc.outerRadius * 0.62 + off;
        ctx.fillText(`${Math.round(pct)}%`, arc.x + Math.cos(mid) * rr, arc.y + Math.sin(mid) * rr);
      });
      ctx.restore();
    }
  };

  function renderPie(model) {
    if (!$("chartStatutsPie")) return;
    const BASE = [
      { key: "Disponible", color: GREEN }, { key: "Louée", color: RED },
      { key: "En maintenance", color: ORANGE }, { key: "Hors service", color: SLATE }, { key: "Autre", color: VIOLET }
    ];
    const counts = Object.fromEntries(BASE.map((s) => [s.key, 0]));
    model.voitures.forEach((v) => { counts[statusOf(v)] += 1; });
    const sts = BASE.filter((s) => s.key !== "Autre" || counts.Autre > 0);
    const data = sts.map((s) => counts[s.key]);
    const total = data.reduce((a, b) => a + b, 0);
    const empty = total === 0;

    const chart = mount("chartStatutsPie", {
      type: "pie",
      plugins: [pieLabelsPlugin],
      data: {
        labels: sts.map((s) => s.key),
        datasets: [{
          data: empty ? [1] : data,
          backgroundColor: empty ? ["rgba(148,163,184,0.25)"] : sts.map((s) => s.color),
          borderWidth: 0,
          spacing: 3,
          borderRadius: 6,
          offset: 8,
          hoverOffset: 12
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: 16 },
        animation: { animateRotate: true, duration: 900 },
        plugins: {
          legend: { display: false },
          aresPieLabels: { empty },
          tooltip: {
            ...tooltipBase,
            enabled: !empty,
            callbacks: {
              label: (c) => ` ${c.label} : ${c.parsed} véhicule(s)`,
              afterLabel: (c) => `${total ? Math.round((c.parsed / total) * 100) : 0}% du parc (${total})`
            }
          }
        }
      }
    });

    const host = $("pieLegendPills");
    if (host) {
      host.innerHTML = empty
        ? `<span style="color:${TH.muted};font-size:0.8rem;">Aucun véhicule enregistré.</span>`
        : sts.map((s, i) => `<button type="button" class="ares-pie-pill" data-i="${i}"><i style="background:${s.color}"></i>${s.key} <strong>${data[i]}</strong></button>`).join("");
      host.querySelectorAll("[data-i]").forEach((b) => {
        const i = +b.getAttribute("data-i");
        b.addEventListener("mouseenter", () => highlight(chart, i));
        b.addEventListener("mouseleave", () => clearHighlight(chart));
        b.addEventListener("click", () => {
          chart.toggleDataVisibility(i);
          chart.update();
          b.style.opacity = chart.getDataVisibility(i) ? "1" : "0.4";
        });
      });
    }
  }

  /* ------------------------------ Orchestration ------------------------------ */
  let firstRender = true;
  function renderAll() {
    if (typeof Chart === "undefined") return;
    refreshTheme();
    const model = buildModel();
    const period = readPeriod();
    if (firstRender) { console.info("[ARES] Sources détectées :", SOURCES); firstRender = false; }
    [
      () => renderRevenueLine(model, period),
      () => renderRevenusBar(model, period),
      () => renderDureesHisto(model, period),
      () => renderDonut(model),
      () => renderPie(model)
    ].forEach((fn) => { try { fn(); } catch (err) { console.error("[ARES CRUD charts]", err); } });
  }
  window.aresRenderCrudCharts = renderAll;

  let renderTimer = null;
  function scheduleRender(ms) {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(renderAll, ms || 200);
  }

  /* ----------- Scroll fluide : Porsche centrale → graphiques CRUD ----------- */
  function initStickyCarScroll() {
    const trigger = $("centerCarScrollTrigger");
    const anchor = $("aresCrudChartsAnchor");
    if (!trigger || !anchor || trigger.dataset.aresBound === "1") return;
    trigger.dataset.aresBound = "1";
    const go = () => {
      anchor.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
      anchor.classList.add("ares-anchor-pulse");
      setTimeout(() => anchor.classList.remove("ares-anchor-pulse"), 900);
    };
    trigger.addEventListener("click", go);
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
    });
  }

  /* ----------- Filtres cockpit, bouton Actualiser ----------- */
  function bindEvents() {
    ["cockpitFilterSelect", "cockpitYearSelect"].forEach((id) => {
      const el = $(id);
      if (el && el.dataset.crudBound !== "1") {
        el.dataset.crudBound = "1";
        el.addEventListener("change", () => scheduleRender(60));
      }
    });
    ["cockpitPrevMonth", "cockpitNextMonth", "aresRefreshChartsBtn"].forEach((id) => {
      const el = $(id);
      if (el && el.dataset.crudBound !== "1") {
        el.dataset.crudBound = "1";
        el.addEventListener("click", () => scheduleRender(80));
      }
    });
  }

  /* ----------- Rafraîchissement automatique quand les données changent ----------- */
  // Autres onglets
  window.addEventListener("storage", () => scheduleRender(150));
  // Même page : toute écriture dans localStorage / sessionStorage relance le rendu
  function watchStorage() {
    if (typeof Storage === "undefined" || Storage.prototype.__aresPatched) return;
    ["setItem", "removeItem", "clear"].forEach((name) => {
      const orig = Storage.prototype[name];
      Storage.prototype[name] = function (k) {
        const r = orig.apply(this, arguments);
        if (!/^ares_(period|chart_key)|theme/i.test(String(k || ""))) scheduleRender(200);
        return r;
      };
    });
    Storage.prototype.__aresPatched = true;
  }
  // Événement manuel possible : document.dispatchEvent(new Event("ares:data-changed"))
  document.addEventListener("ares:data-changed", () => scheduleRender(60));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) scheduleRender(60); });

  /* ----------- Thème clair / sombre ----------- */
  const onTheme = () => scheduleRender(80);
  if (typeof MutationObserver !== "undefined") {
    const obs = new MutationObserver(onTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    if (document.body) obs.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }
  if (typeof matchMedia === "function") {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) mq.addEventListener("change", onTheme);
  }

  /* ----------------------------------- Boot ----------------------------------- */
  let tries = 0, lateDone = false;
  // Repasse après le chargement complet : reprend la main si un autre script
  // a redessiné les mêmes canvas entre-temps
  function lateRender() {
    if (lateDone) return;
    lateDone = true;
    const go = () => { setTimeout(renderAll, 350); setTimeout(renderAll, 1400); };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go);
  }
  const boot = () => {
    injectStyles();
    initStickyCarScroll();
    bindEvents();
    watchStorage();
    if (typeof Chart === "undefined") {
      if (tries++ < 40) setTimeout(boot, 150); // attend le chargement de Chart.js
      else console.error("[ARES] Chart.js introuvable : vérifiez l'ordre des <script>.");
      return;
    }
    renderAll();
    lateRender();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();