/* ==========================================================================
   graphiques-marwan.js — Graphiques analytiques Flotte & Maintenances (Marwan)
   ========================================================================== */
(function (global) {
  function prepareCanvas(canvas) {
    if (!canvas || !canvas.parentElement) return null;
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(280, Math.floor(rect.width));
    const height = Math.max(220, Math.floor(rect.height));
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, width: width, height: height };
  }

  function getThemeColors() {
    const styles = getComputedStyle(document.documentElement);
    return {
      text: styles.getPropertyValue("--text-secondary").trim() || "#475569",
      grid: styles.getPropertyValue("--border-color").trim() || "#e2e8f0",
      surface: styles.getPropertyValue("--bg-surface").trim() || "#ffffff"
    };
  }

  function renderVoituresCharts(voitures) {
    const colors = getThemeColors();

    // 1. Bar chart: véhicules par catégorie
    const catCanvas = document.getElementById("voituresCategoryChart");
    if (catCanvas) {
      const info = prepareCanvas(catCanvas);
      if (info) {
        const ctx = info.ctx;
        const w = info.width;
        const h = info.height;
        ctx.clearRect(0, 0, w, h);

        const categories = ["Économique", "Citadine", "Berline", "SUV", "Luxe"];
        const palette = ["#0ea5e9", "#2563eb", "#8b5cf6", "#16a34a", "#d97706"];
        const counts = categories.map(function (cat) {
          return voitures.filter(function (v) { return v.categorie === cat; }).length;
        });

        const maxVal = Math.max.apply(null, counts.concat([2]));
        const pad = { top: 24, right: 16, bottom: 38, left: 40 };
        const plotW = w - pad.left - pad.right;
        const plotH = h - pad.top - pad.bottom;

        ctx.strokeStyle = colors.grid;
        ctx.fillStyle = colors.text;
        ctx.font = "12px sans-serif";
        for (let i = 0; i <= 4; i++) {
          const y = pad.top + (plotH * i) / 4;
          ctx.beginPath();
          ctx.moveTo(pad.left, y);
          ctx.lineTo(w - pad.right, y);
          ctx.stroke();
        }

        const slotW = plotW / categories.length;
        const barW = Math.min(48, slotW * 0.56);
        categories.forEach(function (cat, idx) {
          const val = counts[idx];
          const barH = (val / maxVal) * plotH;
          const x = pad.left + idx * slotW + (slotW - barW) / 2;
          const y = pad.top + plotH - barH;
          ctx.fillStyle = palette[idx];
          ctx.beginPath();
          ctx.roundRect(x, y, barW, barH, [6, 6, 0, 0]);
          ctx.fill();

          ctx.fillStyle = colors.text;
          ctx.textAlign = "center";
          ctx.fillText(cat, x + barW / 2, h - 12);
          ctx.font = "bold 12px sans-serif";
          ctx.fillText(String(val), x + barW / 2, Math.max(14, y - 6));
          ctx.font = "12px sans-serif";
        });
      }
    }

    // 2. Donut chart: répartition par carburant
    const fuelCanvas = document.getElementById("voituresFuelChart");
    if (fuelCanvas) {
      const info = prepareCanvas(fuelCanvas);
      if (info) {
        const ctx = info.ctx;
        const w = info.width;
        const h = info.height;
        ctx.clearRect(0, 0, w, h);

        const fuels = [
          { label: "Diesel", color: "#2563eb" },
          { label: "Essence", color: "#d97706" },
          { label: "Hybride", color: "#16a34a" },
          { label: "Électrique", color: "#0ea5e9" }
        ];
        const counts = fuels.map(function (f) {
          return voitures.filter(function (v) { return v.carburant === f.label; }).length;
        });
        const total = counts.reduce(function (a, b) { return a + b; }, 0) || 1;

        const cx = Math.min(w * 0.34, 128);
        const cy = h / 2;
        const radius = Math.min(cx - 16, cy - 16, 84);
        let start = -Math.PI / 2;

        counts.forEach(function (c, idx) {
          const slice = (c / total) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, radius, start, start + slice);
          ctx.closePath();
          ctx.fillStyle = fuels[idx].color;
          ctx.fill();
          start += slice;
        });

        ctx.beginPath();
        ctx.arc(cx, cy, radius * 0.56, 0, Math.PI * 2);
        ctx.fillStyle = colors.surface;
        ctx.fill();

        ctx.fillStyle = colors.text;
        ctx.textAlign = "center";
        ctx.font = "bold 16px sans-serif";
        ctx.fillText(String(voitures.length), cx, cy + 4);

        const legendX = cx + radius + 24;
        fuels.forEach(function (f, idx) {
          const ly = cy - 42 + idx * 28;
          ctx.fillStyle = f.color;
          ctx.fillRect(legendX, ly - 10, 14, 14);
          ctx.fillStyle = colors.text;
          ctx.textAlign = "left";
          ctx.font = "13px sans-serif";
          ctx.fillText(f.label + " (" + counts[idx] + ")", legendX + 22, ly + 2);
        });
      }
    }
  }

  function renderMaintenancesCharts(maintenances, voitures) {
    const colors = getThemeColors();

    // 1. Bar chart: coût total par type d'intervention
    const costCanvas = document.getElementById("maintenancesCostChart");
    if (costCanvas) {
      const info = prepareCanvas(costCanvas);
      if (info) {
        const ctx = info.ctx;
        const w = info.width;
        const h = info.height;
        ctx.clearRect(0, 0, w, h);

        const byType = {};
        maintenances.forEach(function (m) {
          byType[m.type] = (byType[m.type] || 0) + Number(m.cout || 0);
        });
        const labels = Object.keys(byType);
        const values = labels.map(function (k) { return byType[k]; });
        const maxVal = Math.max.apply(null, values.concat([500]));
        const pad = { top: 24, right: 18, bottom: 42, left: 64 };
        const plotW = w - pad.left - pad.right;
        const plotH = h - pad.top - pad.bottom;

        ctx.strokeStyle = colors.grid;
        ctx.fillStyle = colors.text;
        ctx.font = "11px sans-serif";
        for (let i = 0; i <= 4; i++) {
          const y = pad.top + (plotH * i) / 4;
          ctx.beginPath();
          ctx.moveTo(pad.left, y);
          ctx.lineTo(w - pad.right, y);
          ctx.stroke();
          ctx.textAlign = "right";
          ctx.fillText(Math.round(maxVal * (1 - i / 4)) + " DH", pad.left - 8, y + 4);
        }

        if (labels.length) {
          const slotW = plotW / labels.length;
          const barW = Math.min(54, slotW * 0.56);
          labels.forEach(function (lbl, idx) {
            const val = values[idx];
            const barH = (val / maxVal) * plotH;
            const x = pad.left + idx * slotW + (slotW - barW) / 2;
            const y = pad.top + plotH - barH;
            ctx.fillStyle = "#2563eb";
            ctx.beginPath();
            ctx.roundRect(x, y, barW, barH, [6, 6, 0, 0]);
            ctx.fill();

            ctx.fillStyle = colors.text;
            ctx.textAlign = "center";
            const shortLbl = lbl.length > 13 ? lbl.slice(0, 12) + "…" : lbl;
            ctx.fillText(shortLbl, x + barW / 2, h - 14);
            ctx.font = "bold 11px sans-serif";
            ctx.fillText(val + " DH", x + barW / 2, Math.max(14, y - 6));
            ctx.font = "11px sans-serif";
          });
        }
      }
    }

    // 2. Horizontal bar chart: coûts par véhicule
    const vehCanvas = document.getElementById("maintenancesStatusChart");
    if (vehCanvas) {
      const info = prepareCanvas(vehCanvas);
      if (info) {
        const ctx = info.ctx;
        const w = info.width;
        const h = info.height;
        ctx.clearRect(0, 0, w, h);

        const statuses = [
          { label: "Terminée", color: "#16a34a" },
          { label: "En cours", color: "#2563eb" },
          { label: "Planifiée", color: "#d97706" }
        ];
        const counts = statuses.map(function (s) {
          return maintenances.filter(function (m) { return m.statut === s.label; }).length;
        });
        const maxCount = Math.max.apply(null, counts.concat([1]));

        const padLeft = 110;
        const padRight = 40;
        const barAreaW = w - padLeft - padRight;
        const rowH = (h - 40) / statuses.length;

        statuses.forEach(function (st, idx) {
          const cy = 28 + idx * rowH + rowH / 2 - 10;
          const bw = (counts[idx] / maxCount) * barAreaW;
          ctx.fillStyle = colors.text;
          ctx.font = "13px sans-serif";
          ctx.textAlign = "right";
          ctx.fillText(st.label, padLeft - 12, cy + 14);

          ctx.fillStyle = colors.grid;
          ctx.beginPath();
          ctx.roundRect(padLeft, cy, barAreaW, 20, 6);
          ctx.fill();

          ctx.fillStyle = st.color;
          ctx.beginPath();
          ctx.roundRect(padLeft, cy, Math.max(8, bw), 20, 6);
          ctx.fill();

          ctx.fillStyle = colors.text;
          ctx.textAlign = "left";
          ctx.font = "bold 13px sans-serif";
          ctx.fillText(String(counts[idx]), padLeft + barAreaW + 10, cy + 15);
        });
      }
    }
  }

  global.GraphiquesMarwan = {
    renderVoituresCharts: renderVoituresCharts,
    renderMaintenancesCharts: renderMaintenancesCharts
  };
})(window);
