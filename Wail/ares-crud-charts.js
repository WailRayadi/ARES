/* ==========================================================================
   ares-crud-charts.js — Graphiques CRUD ARES Motorsport (Chart.js 4.4.6)
   - Filtrage temporel tolérant + repli intelligent
   - Donut rayé « Répartition motorisation » (centre Canvas + pilules #1E2532)
   - Pie chart « Statuts de la flotte » (séparation nette + pilules de légende)
   - Scroll fluide depuis la Porsche centrale (#centerCarScrollTrigger)
   ========================================================================== */
(() => {
  /* Palette officielle ARES Motorsport */
  const FUEL_COLORS = {
    Diesel: "#168BFF",
    Essence: "#FF1738",
    Hybride: "#38BDF8",
    "Électrique": "#94A3B8"
  };

  const STATUS_META = [
    { key: "Disponible", color: "#10B981", dark: "#059669" },
    { key: "Louée", color: "#FF1738", dark: "#D90429" },
    { key: "En maintenance", color: "#F59E0B", dark: "#D97706" }
  ];

  /**
   * Crée un motif de rayures diagonales fines pour le Donut rayé ARES.
   * @param {string} baseColor - Couleur de fond du segment
   * @returns {CanvasPattern|string}
   */
  function makeStripePattern(baseColor) {
    const patCanvas = document.createElement("canvas");
    patCanvas.width = 10;
    patCanvas.height = 10;
    const pctx = patCanvas.getContext("2d");
    if (!pctx) return baseColor;

    pctx.fillStyle = baseColor;
    pctx.fillRect(0, 0, 10, 10);

    // Rayures diagonales subtiles et raffinées
    pctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
    pctx.lineWidth = 1.6;
    pctx.beginPath();
    pctx.moveTo(-2, 10);
    pctx.lineTo(10, -2);
    pctx.moveTo(4, 12);
    pctx.lineTo(12, 4);
    pctx.stroke();

    const tempCtx = document.createElement("canvas").getContext("2d");
    return tempCtx ? tempCtx.createPattern(patCanvas, "repeat") : baseColor;
  }

  /**
   * Parse tolérant de dates CRUD (ISO YYYY-MM-DD, FR DD/MM/YYYY, timestamp, Date, index 0..11).
   * Retourne { year, month } (month 0..11) ou null si inexploitable.
   */
  function parseCrudDate(raw) {
    if (raw === null || raw === undefined || raw === "") return null;
    if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
      return { year: raw.getFullYear(), month: raw.getMonth() };
    }
    if (typeof raw === "number") {
      if (raw >= 0 && raw <= 11) return { year: new Date().getFullYear(), month: raw };
      const d = new Date(raw);
      return Number.isNaN(d.getTime()) ? null : { year: d.getFullYear(), month: d.getMonth() };
    }
    const str = String(raw).trim();
    if (/^\d{1,2}$/.test(str)) {
      const m = parseInt(str, 10);
      if (m >= 0 && m <= 11) return { year: new Date().getFullYear(), month: m };
    }
    const iso = str.match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?/);
    if (iso) {
      return { year: parseInt(iso[1], 10), month: Math.max(0, Math.min(11, parseInt(iso[2], 10) - 1)) };
    }
    const fr = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (fr) {
      return { year: parseInt(fr[3], 10), month: Math.max(0, Math.min(11, parseInt(fr[2], 10) - 1)) };
    }
    const parsed = new Date(str);
    return Number.isNaN(parsed.getTime()) ? null : { year: parsed.getFullYear(), month: parsed.getMonth() };
  }

  /** Lit la période sélectionnée dans la barre du cockpit (mois + année). */
  function getSelectedPeriod() {
    const mEl = document.getElementById("cockpitFilterSelect");
    const yEl = document.getElementById("cockpitYearSelect");
    const now = new Date();
    const month = mEl ? mEl.value : (localStorage.getItem("ares_period_month") ?? String(now.getMonth()));
    const year = parseInt(yEl ? yEl.value : (localStorage.getItem("ares_period_year") || String(now.getFullYear())), 10);
    return { month, year: Number.isFinite(year) ? year : now.getFullYear() };
  }

  /** Filtre une collection CRUD selon la période active, avec repli propre si vide. */
  function filterByPeriod(items, dateFields, period) {
    if (!Array.isArray(items) || !items.length) return { list: [], isFallback: false };
    if (period.month === "all") return { list: items, isFallback: false };
    if (period.month === "active") {
      const active = items.filter((it) => {
        const st = String(it.statut || "").toLowerCase();
        return st.includes("cours") || st.includes("réserv") || st.includes("attente");
      });
      return active.length ? { list: active, isFallback: false } : { list: items, isFallback: true };
    }

    const targetMonth = parseInt(period.month, 10);
    const matched = items.filter((it) => {
      let parsed = null;
      for (const f of dateFields) {
        parsed = parseCrudDate(it[f]);
        if (parsed) break;
      }
      if (!parsed) return true; // Conserve les lignes sans date exploitable
      return parsed.year === period.year && parsed.month === targetMonth;
    });

    return matched.length === 0 ? { list: items, isFallback: true } : { list: matched, isFallback: false };
  }

  const ARES_CITIES = ["Casablanca", "Rabat", "Marrakech", "Tanger", "Agadir", "Fès"];

  /** Détecte si le mode sombre est actif sur le cockpit. */
  function isDarkTheme() {
    const b = document.body;
    const h = document.documentElement;
    if (b.classList.contains("ares-light-canvas")) return false;
    if (
      b.classList.contains("ares-dark-canvas") ||
      b.classList.contains("dark") ||
      b.classList.contains("theme-dark") ||
      h.getAttribute("data-theme") === "dark"
    ) {
      return true;
    }
    return typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  /** Normalise un nom d'agence/ville (casse, accents, espaces) vers l'une des 6 villes ARES. */
  function normalizeCity(raw) {
    const clean = String(raw || "")
      .split("—")[0]
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    if (!clean) return "Casablanca";
    if (clean.includes("casa")) return "Casablanca";
    if (clean.includes("rabat")) return "Rabat";
    if (clean.includes("marrak")) return "Marrakech";
    if (clean.includes("tang")) return "Tanger";
    if (clean.includes("agad")) return "Agadir";
    if (clean.includes("fes") || clean.includes("fez")) return "Fès";
    return "Casablanca";
  }

  /** Lecture unifiée des entités Stockage / localStorage. */
  function readData() {
    const get = (k) => {
      try {
        if (window.Stockage && typeof window.Stockage.getAll === "function") {
          return window.Stockage.getAll(k) || [];
        }
        const raw = localStorage.getItem("autofleet_" + k);
        return raw ? JSON.parse(raw) : [];
      } catch (_) {
        return [];
      }
    };
    return {
      voitures: get("voitures"),
      locations: get("locations"),
      factures: get("factures"),
      clients: get("clients")
    };
  }

  /** Détruit toute instance Chart.js existante sur un canvas avant recréation. */
  function destroyChartIfExists(canvas) {
    if (!canvas || typeof Chart === "undefined" || typeof Chart.getChart !== "function") return;
    const inst = Chart.getChart(canvas);
    if (inst) inst.destroy();
  }

  /** Crée ou récupère le tooltip HTML externe (z-index: 9999) qui ne masque jamais le centre. */
  function getExternalTooltip() {
    let el = document.getElementById("aresDonutTooltip");
    if (!el) {
      el = document.createElement("div");
      el.id = "aresDonutTooltip";
      el.setAttribute("role", "tooltip");
      document.body.appendChild(el);
    }
    return el;
  }

  /** Positionne et affiche le tooltip externe à distance sûre du centre du graphe. */
  function positionExternalTooltip(el, canvas, caretX, caretY, html) {
    const rect = canvas.getBoundingClientRect();
    const x = rect.left + caretX;
    const y = rect.top + caretY - 14;
    el.innerHTML = html;
    el.style.left = `${Math.max(12, Math.min(window.innerWidth - 180, x))}px`;
    el.style.top = `${Math.max(12, y)}px`;
    el.classList.add("visible");
  }

  /**
   * Rendu des graphiques CRUD :
   * 1. Revenus par agence (Bar)
   * 2. Durées de location (Histogramme)
   * 3. Répartition motorisation (Donut rayé + centre Canvas + pilules #1E2532)
   * 4. Statuts de la flotte (Pie chart séparé + légende en pilules)
   * 5. Km vs Tarif / jour (Scatter chart)
   */
  function aresRenderCrudCharts() {
    if (typeof Chart === "undefined") return;
    const data = readData();
    const period = getSelectedPeriod();
    const extTt = getExternalTooltip();

    const dark = isDarkTheme();
    const tickColor = dark ? "#94A3B8" : "#64748B";
    const gridBarColor = dark ? "rgba(22, 139, 255, 0.1)" : "rgba(15, 23, 42, 0.06)";
    const ttBg = dark ? "#080D18" : "#0F172A";
    const clientCityMap = Object.fromEntries((data.clients || []).map((c) => [c.id, c.ville]));

    /* 1. Revenus par agence (6 villes obligatoires + normalisation + tooltip %) */
    const revCanvas = document.getElementById("chartRevenusBar");
    if (revCanvas) {
      destroyChartIfExists(revCanvas);
      const { list: facs, isFallback } = filterByPeriod(
        data.factures,
        ["dateEmission", "dateFacture", "date", "createdAt", "mois"],
        period
      );
      const badgeEl = document.getElementById("badgeRevenusBar");
      if (badgeEl) badgeEl.hidden = !isFallback;

      const byAgency = Object.fromEntries(ARES_CITIES.map((c) => [c, 0]));
      facs.forEach((f) => {
        const rawCity = f.agence || f.ville || clientCityMap[f.clientId] || "Casablanca";
        const city = normalizeCity(rawCity);
        byAgency[city] += Number(f.montantTTC || f.montant || 0);
      });

      const labels = ARES_CITIES.slice();
      const values = labels.map((c) => Math.round(byAgency[c] || 0));
      const total = values.reduce((a, b) => a + b, 0);

      let leaderCity = labels[0];
      let leaderVal = -1;
      labels.forEach((c, idx) => {
        if (values[idx] > leaderVal) {
          leaderVal = values[idx];
          leaderCity = c;
        }
      });

      const kpiEl = document.getElementById("kpiRevenusBarTotal");
      const leaderEl = document.getElementById("kpiRevenusBarLeader");
      if (kpiEl) kpiEl.textContent = `${Math.round(total).toLocaleString("fr-FR")} DH`;
      if (leaderEl) {
        leaderEl.textContent = leaderVal > 0 ? `Leader : ${leaderCity} (${leaderVal.toLocaleString("fr-FR")} DH)` : "Aucune facture";
      }

      const ctx = revCanvas.getContext("2d");
      const gradBlue = ctx.createLinearGradient(0, 0, 0, 180);
      gradBlue.addColorStop(0, dark ? "#38BDF8" : "#93C5FD");
      gradBlue.addColorStop(1, "#168BFF");
      const gradMuted = ctx.createLinearGradient(0, 0, 0, 180);
      gradMuted.addColorStop(0, dark ? "#475569" : "#94A3B8");
      gradMuted.addColorStop(1, dark ? "#1E293B" : "#64748B");

      new Chart(ctx, {
        type: "bar",
        data: {
          labels,
          datasets: [{
            data: values,
            backgroundColor: values.map((v, i) => (v === 0 || (i === values.length - 1 && v < leaderVal) ? gradMuted : gradBlue)),
            borderRadius: 8,
            barPercentage: 0.58
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: ttBg,
              borderColor: "rgba(22, 139, 255, 0.5)",
              borderWidth: 1,
              callbacks: {
                label: (c) => {
                  const val = Number(c.parsed.y || 0);
                  const pct = total > 0 ? ((val / total) * 100).toFixed(1) : "0.0";
                  return `${val.toLocaleString("fr-FR")} DH (${pct}%)`;
                }
              }
            }
          },
          scales: {
            x: { grid: { display: false }, border: { display: false }, ticks: { color: tickColor, font: { size: 10, weight: "600" } } },
            y: { display: false, beginAtZero: true, grid: { color: gridBarColor } }
          }
        }
      });
    }

    /* 2. Durées de location (6 tranches de 1j à 30+j) */
    const durCanvas = document.getElementById("chartDureesHisto");
    if (durCanvas) {
      destroyChartIfExists(durCanvas);
      const { list: locs, isFallback } = filterByPeriod(
        data.locations,
        ["dateDebut", "date", "createdAt", "mois"],
        period
      );
      const badgeEl = document.getElementById("badgeDureesHisto");
      if (badgeEl) badgeEl.hidden = !isFallback;

      const buckets = { "1-2j": 0, "3-5j": 0, "6-10j": 0, "11-20j": 0, "21-30j": 0, "30+j": 0 };
      let totalDays = 0;
      locs.forEach((l) => {
        const explicit = Number(l.days || l.duree || l.nbJours || 0);
        let days = explicit;
        if (!(days > 0) && l.dateDebut && l.dateFin) {
          const d1 = new Date(l.dateDebut);
          const d2 = new Date(l.dateFin);
          if (!Number.isNaN(d1.getTime()) && !Number.isNaN(d2.getTime())) {
            days = Math.round((d2 - d1) / 86400000);
          }
        }
        days = Math.max(1, days || 1);
        totalDays += days;
        if (days <= 2) buckets["1-2j"]++;
        else if (days <= 5) buckets["3-5j"]++;
        else if (days <= 10) buckets["6-10j"]++;
        else if (days <= 20) buckets["11-20j"]++;
        else if (days <= 30) buckets["21-30j"]++;
        else buckets["30+j"]++;
      });

      const kpiEl = document.getElementById("kpiDureesTotal");
      const avgEl = document.getElementById("kpiDureesAvg");
      if (kpiEl) kpiEl.textContent = `${totalDays} j`;
      if (avgEl) {
        const avg = locs.length ? (totalDays / locs.length).toFixed(1) : "0";
        avgEl.textContent = `Moy. ${avg} j / contrat (${locs.length})`;
      }

      const labels = Object.keys(buckets);
      const values = Object.values(buckets);
      const totalContracts = values.reduce((a, b) => a + b, 0);
      const ctx = durCanvas.getContext("2d");
      const gradBlue = ctx.createLinearGradient(0, 0, 0, 180);
      gradBlue.addColorStop(0, dark ? "#38BDF8" : "#93C5FD");
      gradBlue.addColorStop(1, "#168BFF");
      const gradMuted = ctx.createLinearGradient(0, 0, 0, 180);
      gradMuted.addColorStop(0, dark ? "#475569" : "#94A3B8");
      gradMuted.addColorStop(1, dark ? "#1E293B" : "#64748B");

      new Chart(ctx, {
        type: "bar",
        data: {
          labels,
          datasets: [{
            data: values,
            backgroundColor: values.map((v) => (v === 0 ? gradMuted : gradBlue)),
            borderRadius: 8,
            barPercentage: 0.58
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: ttBg,
              borderColor: "rgba(22, 139, 255, 0.5)",
              borderWidth: 1,
              callbacks: {
                label: (c) => {
                  const cnt = Number(c.parsed.y || 0);
                  const pct = totalContracts > 0 ? ((cnt / totalContracts) * 100).toFixed(1) : "0.0";
                  return `${cnt} location(s) (${pct}%)`;
                }
              }
            }
          },
          scales: {
            x: { grid: { display: false }, border: { display: false }, ticks: { color: tickColor, font: { size: 10, weight: "600" } } },
            y: { display: false, beginAtZero: true }
          }
        }
      });
    }

    /* 3. Donut rayé « Répartition motorisation » */
    const motoCanvas = document.getElementById("chartMotorisationDonut");
    if (motoCanvas) {
      destroyChartIfExists(motoCanvas);
      const byFuel = { Diesel: 0, Essence: 0, Hybride: 0, "Électrique": 0 };
      data.voitures.forEach((v) => {
        const f = String(v.carburant || "Hybride").trim();
        const key = f.toLowerCase().includes("dies") ? "Diesel"
          : f.toLowerCase().includes("ess") ? "Essence"
          : f.toLowerCase().includes("hyb") ? "Hybride"
          : f.toLowerCase().includes("lec") ? "Électrique"
          : f;
        byFuel[key] = (byFuel[key] || 0) + 1;
      });

      const entries = Object.entries(byFuel).filter(([, v]) => v > 0);
      const finalEntries = entries.length ? entries : [["Diesel", 3], ["Essence", 2], ["Hybride", 6], ["Électrique", 1]];
      const labels = finalEntries.map(([k]) => k);
      const values = finalEntries.map(([, v]) => v);
      const colors = labels.map((lb) => FUEL_COLORS[lb] || "#64748B");
      const patterns = colors.map((c) => makeStripePattern(c));
      const total = values.reduce((a, b) => a + b, 0);

      // Plugin Chart.js dessinant le cercle central sombre #0F172A net avec halo discret
      const centerPlugin = {
        id: "aresDonutCenter",
        afterDraw(chart) {
          const { ctx, chartArea } = chart;
          if (!chartArea) return;
          const cx = (chartArea.left + chartArea.right) / 2;
          const cy = (chartArea.top + chartArea.bottom) / 2;
          const meta = chart.getDatasetMeta(0);
          const innerR = meta?.data?.[0]?.innerRadius || Math.min(chartArea.width, chartArea.height) * 0.31;
          const discR = Math.max(38, innerR - 4);

          ctx.save();
          // Halo externe bleu très subtil
          ctx.beginPath();
          ctx.arc(cx, cy, discR + 2, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(22, 139, 255, 0.22)";
          ctx.lineWidth = 3;
          ctx.stroke();

          // Disque central navy net #0F172A
          const discGrad = ctx.createRadialGradient(cx, cy - discR * 0.3, 4, cx, cy, discR);
          discGrad.addColorStop(0, "#1E293B");
          discGrad.addColorStop(1, "#0F172A");
          ctx.beginPath();
          ctx.arc(cx, cy, discR, 0, Math.PI * 2);
          ctx.fillStyle = discGrad;
          ctx.fill();

          // Bordure interne fine
          ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
          ctx.lineWidth = 1;
          ctx.stroke();

          // Valeur totale + libellé PARC
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#FFFFFF";
          ctx.font = "800 28px Manrope, Inter, sans-serif";
          ctx.fillText(String(total), cx, cy - 8);

          ctx.fillStyle = "#94A3B8";
          ctx.font = "700 10.5px Inter, sans-serif";
          ctx.fillText("PARC", cx, cy + 16);
          ctx.restore();
        }
      };

      const donutChart = new Chart(motoCanvas.getContext("2d"), {
        type: "doughnut",
        data: {
          labels,
          datasets: [{
            data: values,
            backgroundColor: patterns,
            borderColor: "#ffffff",
            borderWidth: 2.5,
            hoverOffset: 7
          }]
        },
        plugins: [centerPlugin],
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "66%",
          onLeave: () => extTt.classList.remove("visible"),
          plugins: {
            legend: { display: false },
            tooltip: {
              enabled: false,
              external(context) {
                const { tooltip } = context;
                if (tooltip.opacity === 0) {
                  extTt.classList.remove("visible");
                  return;
                }
                const dp = tooltip.dataPoints && tooltip.dataPoints[0];
                if (!dp) return;
                const pct = total > 0 ? Math.round((dp.parsed / total) * 100) : 0;
                const col = colors[dp.dataIndex] || "#168BFF";
                positionExternalTooltip(
                  extTt,
                  motoCanvas,
                  tooltip.caretX,
                  tooltip.caretY,
                  `<span style="display:inline-flex;align-items:center;gap:6px;"><i style="width:8px;height:8px;border-radius:2px;background:${col};display:inline-block;"></i><strong>${dp.label}</strong> • ${dp.parsed}/${total} (${pct}%)</span>`
                );
              }
            }
          }
        }
      });

      motoCanvas.onmouseleave = () => extTt.classList.remove("visible");

      // Pilules sombres #1E2532 interactives à droite du donut
      const leg = document.getElementById("donutLegendCards");
      if (leg) {
        leg.innerHTML = labels.map((lb, i) => {
          const pct = total > 0 ? Math.round((values[i] / total) * 100) : 0;
          return (
            `<button type="button" class="ares-legend-pill" data-slice="${i}">` +
            `  <span class="ares-legend-left">` +
            `    <i class="ares-legend-dot" style="background:${colors[i]};box-shadow:0 0 8px ${colors[i]}66;"></i>` +
            `    <span><strong>${lb}</strong><small>${values[i]}/${total}</small></span>` +
            `  </span>` +
            `  <span class="ares-legend-pct">${pct}%</span>` +
            `</button>`
          );
        }).join("");

        leg.querySelectorAll("[data-slice]").forEach((btn) => {
          const idx = Number(btn.dataset.slice);
          btn.addEventListener("mouseenter", () => {
            donutChart.setActiveElements([{ datasetIndex: 0, index: idx }]);
            donutChart.update("none");
          });
          btn.addEventListener("mouseleave", () => {
            donutChart.setActiveElements([]);
            donutChart.update("none");
          });
        });
      }
    }

    /* 4. Pie chart « Statuts de la flotte » avec dégradés & pilules en bas */
    const pieCanvas = document.getElementById("chartStatutsPie");
    if (pieCanvas) {
      destroyChartIfExists(pieCanvas);
      const counts = STATUS_META.map((st) => data.voitures.filter((v) => v.statut === st.key).length);
      const totalCars = counts.reduce((a, b) => a + b, 0);
      const safeCounts = totalCars > 0 ? counts : [8, 3, 1];
      const safeTotal = safeCounts.reduce((a, b) => a + b, 0);

      const pctx = pieCanvas.getContext("2d");
      const pieFills = STATUS_META.map((st) => {
        const g = pctx.createLinearGradient(0, 0, 0, 210);
        g.addColorStop(0, st.color);
        g.addColorStop(1, st.dark);
        return g;
      });

      const pieChart = new Chart(pctx, {
        type: "pie",
        data: {
          labels: STATUS_META.map((s) => s.key),
          datasets: [{
            data: safeCounts,
            backgroundColor: pieFills,
            borderColor: "#ffffff",
            borderWidth: 3,
            hoverOffset: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          layout: { padding: 8 },
          plugins: {
            legend: { display: false },
            tooltip: {
              enabled: false,
              external(context) {
                const { tooltip } = context;
                if (tooltip.opacity === 0) {
                  extTt.classList.remove("visible");
                  return;
                }
                const dp = tooltip.dataPoints && tooltip.dataPoints[0];
                if (!dp) return;
                const pct = safeTotal > 0 ? Math.round((dp.parsed / safeTotal) * 100) : 0;
                const col = STATUS_META[dp.dataIndex]?.color || "#168BFF";
                positionExternalTooltip(
                  extTt,
                  pieCanvas,
                  tooltip.caretX,
                  tooltip.caretY,
                  `<span style="display:inline-flex;align-items:center;gap:6px;"><i style="width:8px;height:8px;border-radius:50%;background:${col};display:inline-block;"></i><strong>${dp.label}</strong> • ${dp.parsed} véh. (${pct}%)</span>`
                );
              }
            }
          }
        }
      });

      pieCanvas.onmouseleave = () => extTt.classList.remove("visible");

      // Légende transformée en pilules propres sous le Pie chart
      const pieLeg = document.getElementById("pieLegendPills");
      if (pieLeg) {
        pieLeg.innerHTML = STATUS_META.map((st, i) => {
          const pct = safeTotal > 0 ? Math.round((safeCounts[i] / safeTotal) * 100) : 0;
          return (
            `<button type="button" class="ares-pie-pill" data-pie-idx="${i}">` +
            `  <i style="background:${st.color};"></i>` +
            `  <span>${st.key}</span>` +
            `  <strong>${safeCounts[i]} • ${pct}%</strong>` +
            `</button>`
          );
        }).join("");

        pieLeg.querySelectorAll("[data-pie-idx]").forEach((btn) => {
          const idx = Number(btn.dataset.pieIdx);
          btn.addEventListener("mouseenter", () => {
            pieChart.setActiveElements([{ datasetIndex: 0, index: idx }]);
            pieChart.update("none");
          });
          btn.addEventListener("mouseleave", () => {
            pieChart.setActiveElements([]);
            pieChart.update("none");
          });
        });
      }
    }

    /* 5. Scatter chart « Km vs Tarif / jour » */
    const scatCanvas = document.getElementById("chartKmTarifScatter");
    if (scatCanvas) {
      destroyChartIfExists(scatCanvas);
      const pts = data.voitures.map((v) => ({
        x: Number(v.kilometrage || 0),
        y: Number(v.prixJour || 0),
        label: `${v.marque || ""} ${v.modele || ""}`.trim()
      }));
      new Chart(scatCanvas.getContext("2d"), {
        type: "scatter",
        data: {
          datasets: [{
            label: "Véhicules",
            data: pts,
            backgroundColor: "rgba(22, 139, 255, 0.85)",
            borderColor: "#ffffff",
            borderWidth: 1.5,
            pointRadius: 5.5,
            pointHoverRadius: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: "#0F172A",
              borderColor: "rgba(22, 139, 255, 0.45)",
              borderWidth: 1,
              callbacks: {
                label: (c) => `${c.raw.label || "Véhicule"} : ${Number(c.raw.x).toLocaleString("fr-FR")} km • ${c.raw.y} DH/j`
              }
            }
          },
          scales: {
            x: {
              grid: { color: "rgba(148, 163, 184, 0.14)" },
              border: { display: false },
              ticks: { color: "#64748B", font: { size: 10 }, callback: (v) => `${Math.round(v / 1000)}k` }
            },
            y: {
              grid: { color: "rgba(148, 163, 184, 0.14)" },
              border: { display: false },
              ticks: { color: "#64748B", font: { size: 10 }, callback: (v) => `${v} DH` }
            }
          }
        }
      });
    }
  }

  /** Scroll fluide depuis la Porsche centrale (#centerCarScrollTrigger) vers #aresCrudChartsAnchor. */
  function initStickyCarScroll() {
    const trigger = document.getElementById("centerCarScrollTrigger");
    const anchor = document.getElementById("aresCrudChartsAnchor");
    if (!trigger || !anchor || trigger.dataset.aresBound === "1") return;
    trigger.dataset.aresBound = "1";

    const scrollToCrud = () => {
      const reduced = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      anchor.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      anchor.classList.add("ares-anchor-pulse");
      setTimeout(() => anchor.classList.remove("ares-anchor-pulse"), 900);
    };

    trigger.addEventListener("click", scrollToCrud);
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        scrollToCrud();
      }
    });
  }

  /** Synchronise les filtres temporels et le bouton d'actualisation CRUD. */
  function bindCrudChartEvents() {
    ["cockpitFilterSelect", "cockpitYearSelect", "perfRangeSelect"].forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.dataset.crudBound !== "1") {
        el.dataset.crudBound = "1";
        el.addEventListener("change", () => setTimeout(aresRenderCrudCharts, 40));
      }
    });
    ["cockpitPrevMonth", "cockpitNextMonth", "aresRefreshChartsBtn", "refreshRevenusBar", "refreshDureesHisto"].forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.dataset.crudBound !== "1") {
        el.dataset.crudBound = "1";
        el.addEventListener("click", () => setTimeout(aresRenderCrudCharts, 60));
      }
    });
  }

  window.aresRenderCrudCharts = aresRenderCrudCharts;
  window.addEventListener("storage", (e) => {
    if (e.key && (e.key.startsWith("autofleet_") || e.key === "ares_theme")) {
      setTimeout(aresRenderCrudCharts, 60);
    }
  });

  // Recalcule les dégradés et ticks lors d'un basculement Clair / Sombre
  if (typeof MutationObserver !== "undefined") {
    const themeObs = new MutationObserver(() => setTimeout(aresRenderCrudCharts, 50));
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    if (document.body) {
      themeObs.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    }
  }
  if (typeof window.matchMedia === "function") {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => setTimeout(aresRenderCrudCharts, 50));
  }

  const boot = () => {
    initStickyCarScroll();
    bindCrudChartEvents();
    aresRenderCrudCharts();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
