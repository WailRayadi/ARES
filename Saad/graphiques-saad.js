/* ==========================================================================
   graphiques-saad.js — Graphiques analytiques Clients & Chauffeurs (Saad)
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

  function renderClientsCharts(clients, locations) {
    const colors = getThemeColors();

    // 1. Bar chart: clients par ville
    const cityCanvas = document.getElementById("clientsCityChart");
    if (cityCanvas) {
      const info = prepareCanvas(cityCanvas);
      if (info) {
        const ctx = info.ctx;
        const w = info.width;
        const h = info.height;
        ctx.clearRect(0, 0, w, h);

        const cityMap = {};
        clients.forEach(function (c) {
          const v = c.ville || "Autre";
          cityMap[v] = (cityMap[v] || 0) + 1;
        });
        const cities = Object.keys(cityMap);
        const counts = cities.map(function (c) { return cityMap[c]; });
        const maxVal = Math.max.apply(null, counts.concat([2]));
        const pad = { top: 24, right: 16, bottom: 38, left: 36 };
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

        if (cities.length) {
          const slotW = plotW / cities.length;
          const barW = Math.min(48, slotW * 0.56);
          cities.forEach(function (city, idx) {
            const val = counts[idx];
            const barH = (val / maxVal) * plotH;
            const x = pad.left + idx * slotW + (slotW - barW) / 2;
            const y = pad.top + plotH - barH;
            ctx.fillStyle = "#0ea5e9";
            ctx.beginPath();
            ctx.roundRect(x, y, barW, barH, [6, 6, 0, 0]);
            ctx.fill();

            ctx.fillStyle = colors.text;
            ctx.textAlign = "center";
            ctx.fillText(city, x + barW / 2, h - 12);
            ctx.font = "bold 12px sans-serif";
            ctx.fillText(String(val), x + barW / 2, Math.max(14, y - 6));
            ctx.font = "12px sans-serif";
          });
        }
      }
    }

    // 2. Horizontal bar chart: Top clients par chiffre d'affaires généré
    const topCanvas = document.getElementById("clientsRevenueChart");
    if (topCanvas) {
      const info = prepareCanvas(topCanvas);
      if (info) {
        const ctx = info.ctx;
        const w = info.width;
        const h = info.height;
        ctx.clearRect(0, 0, w, h);

        const totals = clients.map(function (c) {
          const sum = locations
            .filter(function (l) { return l.clientId === c.id && l.statut !== "Annulée"; })
            .reduce(function (acc, l) { return acc + Number(l.montantTotal || 0); }, 0);
          return { name: c.prenom + " " + c.nom, total: sum };
        }).sort(function (a, b) { return b.total - a.total; }).slice(0, 4);

        const maxRev = Math.max.apply(null, totals.map(function (t) { return t.total; }).concat([1000]));
        const padLeft = 125;
        const padRight = 76;
        const barAreaW = Math.max(80, w - padLeft - padRight);
        const rowH = (h - 32) / Math.max(1, totals.length);

        totals.forEach(function (item, idx) {
          const cy = 20 + idx * rowH + rowH / 2 - 10;
          const bw = (item.total / maxRev) * barAreaW;

          ctx.fillStyle = colors.text;
          ctx.font = "12px sans-serif";
          ctx.textAlign = "right";
          ctx.fillText(item.name, padLeft - 10, cy + 14);

          ctx.fillStyle = colors.grid;
          ctx.beginPath();
          ctx.roundRect(padLeft, cy, barAreaW, 18, 6);
          ctx.fill();

          ctx.fillStyle = "#16a34a";
          ctx.beginPath();
          ctx.roundRect(padLeft, cy, Math.max(6, bw), 18, 6);
          ctx.fill();

          ctx.fillStyle = colors.text;
          ctx.textAlign = "left";
          ctx.font = "bold 11px sans-serif";
          ctx.fillText(item.total + " DH", padLeft + barAreaW + 8, cy + 13);
        });
      }
    }
  }

  function renderChauffeursCharts(chauffeurs) {
    const colors = getThemeColors();

    // 1. Donut chart: disponibilité des chauffeurs
    const statusCanvas = document.getElementById("chauffeursStatusChart");
    if (statusCanvas) {
      const info = prepareCanvas(statusCanvas);
      if (info) {
        const ctx = info.ctx;
        const w = info.width;
        const h = info.height;
        ctx.clearRect(0, 0, w, h);

        const states = [
          { label: "Disponible", color: "#16a34a" },
          { label: "En mission", color: "#2563eb" },
          { label: "Indisponible", color: "#dc2626" }
        ];
        const counts = states.map(function (s) {
          return chauffeurs.filter(function (c) { return c.statut === s.label; }).length;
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
          ctx.fillStyle = states[idx].color;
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
        ctx.fillText(String(chauffeurs.length), cx, cy + 4);

        const legendX = cx + radius + 24;
        states.forEach(function (st, idx) {
          const ly = cy - 30 + idx * 30;
          ctx.fillStyle = st.color;
          ctx.fillRect(legendX, ly - 10, 14, 14);
          ctx.fillStyle = colors.text;
          ctx.textAlign = "left";
          ctx.font = "13px sans-serif";
          ctx.fillText(st.label + " (" + counts[idx] + ")", legendX + 22, ly + 2);
        });
      }
    }

    // 2. Bar chart: années d'expérience par chauffeur
    const expCanvas = document.getElementById("chauffeursExpChart");
    if (expCanvas) {
      const info = prepareCanvas(expCanvas);
      if (info) {
        const ctx = info.ctx;
        const w = info.width;
        const h = info.height;
        ctx.clearRect(0, 0, w, h);

        const list = chauffeurs.slice(0, 6);
        const maxExp = Math.max.apply(null, list.map(function (c) { return Number(c.experience || 0); }).concat([5]));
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

        if (list.length) {
          const slotW = plotW / list.length;
          const barW = Math.min(44, slotW * 0.56);
          list.forEach(function (ch, idx) {
            const val = Number(ch.experience || 0);
            const barH = (val / maxExp) * plotH;
            const x = pad.left + idx * slotW + (slotW - barW) / 2;
            const y = pad.top + plotH - barH;
            ctx.fillStyle = "#8b5cf6";
            ctx.beginPath();
            ctx.roundRect(x, y, barW, barH, [6, 6, 0, 0]);
            ctx.fill();

            ctx.fillStyle = colors.text;
            ctx.textAlign = "center";
            ctx.fillText(ch.prenom, x + barW / 2, h - 12);
            ctx.font = "bold 12px sans-serif";
            ctx.fillText(val + " ans", x + barW / 2, Math.max(14, y - 6));
            ctx.font = "12px sans-serif";
          });
        }
      }
    }
  }

  global.GraphiquesSaad = {
    renderClientsCharts: renderClientsCharts,
    renderChauffeursCharts: renderChauffeursCharts
  };
})(window);
