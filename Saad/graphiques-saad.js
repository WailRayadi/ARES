// Graphiques analytiques Clients & Chauffeurs
(function (global) {
  let cityBars = [];
  const expState = {
    canvas: null,
    info: null,
    colors: null,
    list: [],
    bars: [],
    hoveredIndex: -1,
    onSelect: null
  };
  const donutState = {
    canvas: null,
    info: null,
    slices: [],
    arcs: [],
    total: 0,
    hoveredIndex: -1,
    cx: 0,
    cy: 0,
    innerRadius: 0,
    outerRadius: 0
  };

  function findCityBar(mx, my) {
    return cityBars.find(function (b) {
      return mx >= b.x && mx <= b.x + b.w && my >= b.y - 18 && my <= b.bottom;
    });
  }

  function findExpBar(mx, my) {
    return expState.bars.find(function (b) {
      return mx >= b.x && mx <= b.x + b.width && my >= b.y && my <= b.y + b.height;
    });
  }

  function drawExpChart() {
    const info = expState.info;
    const colors = expState.colors;
    const list = expState.list;
    if (!info || !colors) return;

    const ctx = info.ctx;
    const w = info.width;
    const h = info.height;
    ctx.clearRect(0, 0, w, h);

    const maxExp = Math.max.apply(null, list.map(function (c) { return Number(c.experience || 0); }).concat([5]));
    const pad = { top: 24, right: 16, bottom: 38, left: 40 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    ctx.strokeStyle = colors.grid;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
    }

    expState.bars = [];
    if (!list.length) return;

    const slotW = plotW / list.length;
    const barW = Math.min(44, slotW * 0.56);
    const hasHover = expState.hoveredIndex !== -1;

    list.forEach(function (ch, idx) {
      const val = Number(ch.experience || 0);
      const baseBarH = (val / maxExp) * plotH;
      const baseX = pad.left + idx * slotW + (slotW - barW) / 2;
      const baseY = pad.top + plotH - baseBarH;
      const isHovered = expState.hoveredIndex === idx;

      expState.bars.push({
        index: idx,
        id: ch.id,
        x: baseX,
        y: pad.top,
        width: barW,
        height: plotH + 28
      });

      const drawX = isHovered ? baseX - 2 : baseX;
      const drawW = isHovered ? barW + 4 : barW;
      const drawY = isHovered ? baseY - 6 : baseY;
      const drawH = isHovered ? baseBarH + 6 : baseBarH;

      ctx.save();
      if (hasHover && !isHovered) {
        ctx.globalAlpha = 0.72;
      }
      if (isHovered) {
        ctx.shadowColor = "rgba(17, 19, 21, 0.18)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
      }

      ctx.fillStyle = idx % 2 === 0 ? colors.dark : colors.lime;
      ctx.beginPath();
      ctx.roundRect(drawX, drawY, drawW, drawH, [8, 8, 0, 0]);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      ctx.textAlign = "center";
      ctx.fillStyle = isHovered ? "#111315" : colors.text;
      ctx.font = (isHovered ? "bold " : "") + "12px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(ch.prenom, baseX + barW / 2, h - 12);

      ctx.fillStyle = isHovered ? "#111315" : colors.dark;
      ctx.font = "bold 12px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(val + " ans", baseX + barW / 2, Math.max(14, drawY - 6));
      ctx.restore();
    });
  }

  function prepareCanvas(canvas, minW, minH) {
    if (!canvas || !canvas.parentElement) return null;
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(minW || 280, Math.floor(rect.width));
    const height = Math.max(minH || 220, Math.floor(rect.height));
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, width: width, height: height };
  }

  function syncDonutLegendHighlight() {
    const legend = document.getElementById("chauffeursStatusLegend");
    if (!legend) return;
    legend.querySelectorAll(".donut-legend-item").forEach(function (item) {
      const idx = Number(item.getAttribute("data-index"));
      item.classList.toggle("active", idx === donutState.hoveredIndex);
    });
  }

  function drawStatusDonut() {
    const info = donutState.info;
    if (!info) return;

    const ctx = info.ctx;
    const w = info.width;
    const h = info.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const outerRadius = Math.min(w, h) * 0.41;
    const innerRadius = outerRadius * 0.58;

    donutState.cx = cx;
    donutState.cy = cy;
    donutState.outerRadius = outerRadius;
    donutState.innerRadius = innerRadius;
    donutState.arcs = [];

    const activeSlices = donutState.slices
      .map(function (s, idx) {
        return { index: idx, label: s.label, color: s.color, count: s.count };
      })
      .filter(function (s) { return s.count > 0; });

    if (!activeSlices.length || donutState.total === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
      ctx.arc(cx, cy, innerRadius, Math.PI * 2, 0, true);
      ctx.closePath();
      ctx.fillStyle = "#e2e8f0";
      ctx.fill();
    } else {
      const gapAngle = activeSlices.length > 1 ? 0.04 : 0;
      const totalSpan = Math.PI * 2 - gapAngle * activeSlices.length;
      let cursor = -Math.PI / 2;

      activeSlices.forEach(function (slice) {
        const angle = (slice.count / donutState.total) * totalSpan;
        const start = cursor;
        const end = cursor + angle;
        const mid = (start + end) / 2;
        cursor = end + gapAngle;

        donutState.arcs.push({ index: slice.index, start: start, end: end });

        const offset = donutState.hoveredIndex === slice.index ? 7 : 0;
        const drawCx = cx + Math.cos(mid) * offset;
        const drawCy = cy + Math.sin(mid) * offset;

        ctx.beginPath();
        ctx.arc(drawCx, drawCy, outerRadius, start, end);
        ctx.arc(drawCx, drawCy, innerRadius, end, start, true);
        ctx.closePath();
        ctx.fillStyle = slice.color;
        ctx.fill();
      });
    }

    const hovered = donutState.hoveredIndex !== -1 ? donutState.slices[donutState.hoveredIndex] : null;
    const centerValue = hovered ? String(hovered.count) : String(donutState.total);
    const centerLabel = hovered ? hovered.label : "Total";

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#111315";
    ctx.font = "800 24px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(centerValue, cx, cy - 7);

    ctx.fillStyle = "#6c737b";
    ctx.font = "600 12px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(centerLabel, cx, cy + 14);
  }

  function getThemeColors() {
    const styles = getComputedStyle(document.documentElement);
    return {
      text: styles.getPropertyValue("--text-muted").trim() || "#6c737b",
      dark: styles.getPropertyValue("--card-dark").trim() || "#111315",
      lime: styles.getPropertyValue("--accent-lime").trim() || "#c7f432",
      grid: styles.getPropertyValue("--border-soft").trim() || "rgba(17, 19, 21, 0.08)",
      surface: styles.getPropertyValue("--card-white").trim() || "#ffffff"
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
        ctx.font = "12px 'Plus Jakarta Sans', sans-serif";
        for (let i = 0; i <= 4; i++) {
          const y = pad.top + (plotH * i) / 4;
          ctx.beginPath();
          ctx.moveTo(pad.left, y);
          ctx.lineTo(w - pad.right, y);
          ctx.stroke();
        }

        cityBars = [];
        const cityFilterEl = document.getElementById("filterClientCity");
        const activeCity = cityFilterEl ? cityFilterEl.value : "";

        if (cities.length) {
          const slotW = plotW / cities.length;
          const barW = Math.min(48, slotW * 0.56);
          cities.forEach(function (city, idx) {
            const val = counts[idx];
            const barH = (val / maxVal) * plotH;
            const x = pad.left + idx * slotW + (slotW - barW) / 2;
            const y = pad.top + plotH - barH;
            const isSelected = activeCity === city;

            cityBars.push({
              city: city,
              x: x,
              y: y,
              w: barW,
              h: barH,
              bottom: pad.top + plotH
            });

            ctx.save();
            if (activeCity && !isSelected) ctx.globalAlpha = 0.4;
            ctx.fillStyle = isSelected ? colors.lime : (idx % 2 === 0 ? colors.dark : colors.lime);
            ctx.beginPath();
            ctx.roundRect(x, y, barW, barH, [8, 8, 0, 0]);
            ctx.fill();
            if (isSelected) {
              ctx.lineWidth = 2;
              ctx.strokeStyle = colors.dark;
              ctx.stroke();
            }
            ctx.restore();

            ctx.fillStyle = colors.text;
            ctx.textAlign = "center";
            ctx.fillText(city, x + barW / 2, h - 12);
            ctx.fillStyle = colors.dark;
            ctx.font = "bold 12px 'Plus Jakarta Sans', sans-serif";
            ctx.fillText(String(val), x + barW / 2, Math.max(14, y - 6));
            ctx.font = "12px 'Plus Jakarta Sans', sans-serif";
          });
        }

        if (!cityCanvas.dataset.clickBound) {
          cityCanvas.dataset.clickBound = "1";
          cityCanvas.addEventListener("mousemove", function (e) {
            const rect = cityCanvas.getBoundingClientRect();
            const hit = findCityBar(e.clientX - rect.left, e.clientY - rect.top);
            cityCanvas.style.cursor = hit ? "pointer" : "default";
          });
          cityCanvas.addEventListener("click", function (e) {
            const rect = cityCanvas.getBoundingClientRect();
            const hit = findCityBar(e.clientX - rect.left, e.clientY - rect.top);
            const select = document.getElementById("filterClientCity");
            if (hit && select) {
              select.value = select.value === hit.city ? "" : hit.city;
              select.dispatchEvent(new Event("change"));
            }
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
          ctx.font = "600 12px 'Plus Jakarta Sans', sans-serif";
          ctx.textAlign = "right";
          ctx.fillText(item.name, padLeft - 10, cy + 14);

          ctx.fillStyle = "#f1f5f9";
          ctx.beginPath();
          ctx.roundRect(padLeft, cy, barAreaW, 18, 6);
          ctx.fill();

          ctx.fillStyle = idx === 0 ? colors.lime : colors.dark;
          ctx.beginPath();
          ctx.roundRect(padLeft, cy, Math.max(6, bw), 18, 6);
          ctx.fill();

          ctx.fillStyle = colors.dark;
          ctx.textAlign = "left";
          ctx.font = "bold 11px 'Plus Jakarta Sans', sans-serif";
          ctx.fillText(item.total + " DH", padLeft + barAreaW + 8, cy + 13);
        });
      }
    }
  }

  function renderChauffeursCharts(chauffeurs, onSelectChauffeur) {
    const colors = getThemeColors();
    if (typeof onSelectChauffeur === "function") {
      expState.onSelect = onSelectChauffeur;
    }

    // 1. Donut chart plat interactif : disponibilité des chauffeurs
    const statusCanvas = document.getElementById("chauffeursStatusChart");
    const legendEl = document.getElementById("chauffeursStatusLegend");
    if (statusCanvas) {
      const info = prepareCanvas(statusCanvas, 180, 180);
      if (info) {
        const baseCategories = [
          { label: "Disponible", color: "#c7f432" },
          { label: "En mission", color: "#111315" },
          { label: "En congé", color: "#64748b" },
          { label: "Indisponible", color: "#cbd5e1" }
        ];
        const extraColors = ["#94a3b8", "#334155"];
        const countsMap = {};

        chauffeurs.forEach(function (ch) {
          const st = String(ch.statut || "Autre").trim() || "Autre";
          countsMap[st] = (countsMap[st] || 0) + 1;
        });

        const slices = baseCategories.map(function (cat) {
          return { label: cat.label, color: cat.color, count: countsMap[cat.label] || 0 };
        });

        Object.keys(countsMap).forEach(function (statusName) {
          const alreadyExists = slices.some(function (s) { return s.label === statusName; });
          if (!alreadyExists && slices.length < 6) {
            const extraColor = extraColors[slices.length - baseCategories.length] || "#94a3b8";
            slices.push({ label: statusName, color: extraColor, count: countsMap[statusName] });
          }
        });

        donutState.canvas = statusCanvas;
        donutState.info = info;
        donutState.slices = slices;
        donutState.total = chauffeurs.length;
        donutState.hoveredIndex = -1;

        drawStatusDonut();

        if (legendEl) {
          legendEl.innerHTML = "";
          slices.forEach(function (slice, idx) {
            const li = document.createElement("li");
            li.className = "donut-legend-item";
            li.setAttribute("data-index", String(idx));

            const left = document.createElement("span");
            left.className = "donut-legend-left";

            const dot = document.createElement("span");
            dot.className = "donut-legend-dot";
            dot.style.backgroundColor = slice.color;

            const label = document.createElement("span");
            label.className = "donut-legend-label";
            label.textContent = slice.label;

            const count = document.createElement("span");
            count.className = "donut-legend-count";
            count.textContent = String(slice.count);

            left.appendChild(dot);
            left.appendChild(label);
            li.appendChild(left);
            li.appendChild(count);

            li.addEventListener("mouseenter", function () {
              donutState.hoveredIndex = idx;
              drawStatusDonut();
              syncDonutLegendHighlight();
            });
            li.addEventListener("mouseleave", function () {
              donutState.hoveredIndex = -1;
              drawStatusDonut();
              syncDonutLegendHighlight();
            });

            legendEl.appendChild(li);
          });
        }

        if (!statusCanvas.dataset.donutBound) {
          statusCanvas.dataset.donutBound = "1";
          statusCanvas.addEventListener("mousemove", function (e) {
            const rect = statusCanvas.getBoundingClientRect();
            const mx = e.clientX - rect.left;
            const my = e.clientY - rect.top;
            const dx = mx - donutState.cx;
            const dy = my - donutState.cy;
            const dist = Math.hypot(dx, dy);

            let hitIndex = -1;
            if (dist >= donutState.innerRadius && dist <= donutState.outerRadius + 10) {
              let angle = Math.atan2(dy, dx);
              if (angle < -Math.PI / 2) angle += Math.PI * 2;
              const found = donutState.arcs.find(function (arc) {
                return angle >= arc.start && angle <= arc.end;
              });
              if (found) hitIndex = found.index;
            }

            statusCanvas.style.cursor = hitIndex !== -1 ? "pointer" : "default";
            if (donutState.hoveredIndex !== hitIndex) {
              donutState.hoveredIndex = hitIndex;
              drawStatusDonut();
              syncDonutLegendHighlight();
            }
          });

          statusCanvas.addEventListener("mouseleave", function () {
            statusCanvas.style.cursor = "default";
            if (donutState.hoveredIndex !== -1) {
              donutState.hoveredIndex = -1;
              drawStatusDonut();
              syncDonutLegendHighlight();
            }
          });
        }
      }
    }

    // 2. Bar chart: années d'expérience par chauffeur
    const expCanvas = document.getElementById("chauffeursExpChart");
    if (expCanvas) {
      const info = prepareCanvas(expCanvas);
      if (info) {
        expState.canvas = expCanvas;
        expState.info = info;
        expState.colors = colors;
        expState.list = chauffeurs.slice(0, 6);
        expState.hoveredIndex = -1;

        drawExpChart();

        if (!expCanvas.dataset.clickBound) {
          expCanvas.dataset.clickBound = "1";
          expCanvas.addEventListener("mousemove", function (e) {
            const rect = expCanvas.getBoundingClientRect();
            const hit = findExpBar(e.clientX - rect.left, e.clientY - rect.top);
            const hitIndex = hit ? hit.index : -1;
            expCanvas.style.cursor = hit ? "pointer" : "default";
            if (expState.hoveredIndex !== hitIndex) {
              expState.hoveredIndex = hitIndex;
              drawExpChart();
            }
          });
          expCanvas.addEventListener("mouseleave", function () {
            expCanvas.style.cursor = "default";
            if (expState.hoveredIndex !== -1) {
              expState.hoveredIndex = -1;
              drawExpChart();
            }
          });
          expCanvas.addEventListener("click", function (e) {
            const rect = expCanvas.getBoundingClientRect();
            const hit = findExpBar(e.clientX - rect.left, e.clientY - rect.top);
            if (hit && expState.onSelect) {
              expState.onSelect(hit.id);
            }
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
