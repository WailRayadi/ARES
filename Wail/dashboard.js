(() => {
  const formatMAD = (val) => `${Number(val || 0).toLocaleString('fr-FR')} DH`;

  const sessionUser =
    (window.AutoFleetAuth && window.AutoFleetAuth.getSession()) || {
      name: 'Wail Rayadi',
      role: 'Administrateur'
    };

  const nameEl = document.getElementById('currentUserName');
  const avatarEl = document.getElementById('userAvatar');
  if (nameEl) nameEl.textContent = sessionUser.name || sessionUser.username || 'Wail Rayadi';
  if (avatarEl) {
    const initials = (sessionUser.name || 'WR')
      .split(' ')
      .filter(Boolean)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    avatarEl.textContent = initials || 'WR';
  }

  const revenueDatasets = {
    today: {
      label: "Aujourd'hui — 11 déc. 2026 (en DH)",
      main: 14850,
      growth: '+12.5%',
      activeRentals: 42,
      points: [1800, 3400, 6200, 9500, 12100, 14850],
      labels: ['08h', '10h', '12h', '14h', '16h', 'Actuel']
    },
    week: {
      label: 'Cette semaine (en DH)',
      main: 64200,
      growth: '+9.4%',
      activeRentals: 42,
      points: [8200, 9600, 8900, 11400, 12900, 13200],
      labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
    },
    month: {
      label: 'Décembre 2026 jusqu’au 11 (en DH)',
      main: 184500,
      growth: '+12.5%',
      activeRentals: 42,
      points: [142000, 168000, 151000, 174000, 162000, 184500],
      labels: ['1-2 déc.', '3-4 déc.', '5-6 déc.', '7-8 déc.', '9-10 déc.', '11 déc.']
    },
    year: {
      label: 'Année 2026 à date (en DH)',
      main: 1482900,
      growth: '+18.7%',
      activeRentals: 42,
      points: [980000, 1120000, 1065000, 1240000, 1350000, 1482900],
      labels: ['T1', 'T2', 'T3', 'T4', 'Nov', 'Déc (11)']
    }
  };

  const agencyFactors = {
    all: 1,
    casablanca: 0.48,
    rabat: 0.30,
    marrakech: 0.22
  };

  let currentRange = 'month';
  let chartRevenue = null;
  let chartFleet = null;

  const revCanvas = document.getElementById('chartRevenueLine');
  if (revCanvas && typeof Chart !== 'undefined') {
    const ctx = revCanvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 140);
    grad.addColorStop(0, 'rgba(239, 68, 68, 0.28)');
    grad.addColorStop(1, 'rgba(239, 68, 68, 0.0)');

    chartRevenue = new Chart(ctx, {
      type: 'line',
      data: {
        labels: revenueDatasets.month.labels,
        datasets: [
          {
            label: 'Revenus (DH)',
            data: revenueDatasets.month.points,
            borderColor: '#ef4444',
            backgroundColor: grad,
            borderWidth: 2.5,
            tension: 0.42,
            fill: true,
            pointRadius: 3
          },
          {
            label: 'Objectif (DH)',
            data: revenueDatasets.month.points.map((v) => Math.round(v * 0.88)),
            borderColor: '#111315',
            borderWidth: 1.8,
            borderDash: [4, 4],
            tension: 0.42,
            fill: false,
            pointRadius: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${formatMAD(c.parsed.y)}` } }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#6c737b', font: { size: 10 } } },
          y: {
            grid: { color: 'rgba(17, 19, 21, 0.06)' },
            ticks: {
              color: '#6c737b',
              font: { size: 10 },
              callback: (v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)
            }
          }
        }
      }
    });
  }

  const fleetCanvas = document.getElementById('chartFleetBar');
  if (fleetCanvas && typeof Chart !== 'undefined') {
    chartFleet = new Chart(fleetCanvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
        datasets: [
          {
            label: 'Loués',
            data: [28, 34, 25, 31, 42, 36, 29],
            backgroundColor: '#ef4444',
            borderRadius: 6,
            barPercentage: 0.55
          },
          {
            label: 'Maintenance',
            data: [4, 5, 3, 4, 6, 4, 3],
            backgroundColor: '#111315',
            borderRadius: 6,
            barPercentage: 0.55
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { stacked: true, grid: { display: false }, ticks: { color: '#6c737b', font: { size: 10 } } },
          y: { stacked: true, grid: { color: 'rgba(17, 19, 21, 0.06)' }, ticks: { color: '#6c737b', font: { size: 10 } } }
        }
      }
    });
  }

  function renderCityRanking(factor = 1) {
    const list = document.getElementById('cityRankingList');
    if (!list) return;
    const cities = [
      { city: 'Casablanca', amount: Math.round(712000 * factor) },
      { city: 'Rabat', amount: Math.round(445000 * factor) },
      { city: 'Marrakech', amount: Math.round(325900 * factor) }
    ];
    list.innerHTML = cities
      .map(
        (item) => `
        <div class="city-row">
          <span>${item.city}</span>
          <strong>${formatMAD(item.amount)}</strong>
        </div>
      `
      )
      .join('');
  }

  // Calendrier strictement jusqu'au 11 décembre 2026
  const TODAY_YEAR = 2026;
  const TODAY_MONTH = 11;
  const TODAY_DAY = 11;
  const calendarGrid = document.getElementById('calendarGrid');
  const monthSelect = document.getElementById('monthSelect');
  let selectedDay = TODAY_DAY;

  function getMaxDay(monthIdx) {
    const m = Number(monthIdx);
    if (m === TODAY_MONTH) return TODAY_DAY;
    if (m < TODAY_MONTH) return 30;
    return 0;
  }

  function updateDayKpi(day, monthIdx) {
    const lbl = document.getElementById('selectedDayLabel');
    const amt = document.getElementById('selectedDayAmount');
    const maxDay = getMaxDay(monthIdx);
    const monthNames = { 9: 'oct.', 10: 'nov.', 11: 'déc.' };
    const mName = monthNames[Number(monthIdx)] || 'déc.';

    if (day > maxDay) {
      if (lbl) lbl.textContent = `${day} ${mName} ${TODAY_YEAR} (futur)`;
      if (amt) amt.textContent = '—';
      return;
    }

    const dailyMad = 9500 + ((day * 730) % 11500);
    if (lbl) lbl.textContent = `Recette du ${day} ${mName} ${TODAY_YEAR}`;
    if (amt) amt.textContent = formatMAD(dailyMad);
  }

  function renderCalendar() {
    if (!calendarGrid) return;
    const monthIdx = Number(monthSelect ? monthSelect.value : TODAY_MONTH);
    const maxDay = getMaxDay(monthIdx);
    if (selectedDay > maxDay && maxDay > 0) selectedDay = maxDay;

    calendarGrid.innerHTML = '';
    for (let d = 1; d <= 31; d++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-day';
      btn.textContent = d;

      if (d > maxDay) {
        btn.disabled = true;
        btn.classList.add('future-day');
      } else {
        if (d === selectedDay) btn.classList.add('selected');
        btn.addEventListener('click', () => {
          selectedDay = d;
          renderCalendar();
          updateDayKpi(d, monthIdx);
        });
      }
      calendarGrid.appendChild(btn);
    }
    updateDayKpi(selectedDay, monthIdx);
  }

  function refreshDashboard() {
    const agencyEl = document.getElementById('agencyFilter');
    const factor = agencyFactors[agencyEl ? agencyEl.value : 'all'] || 1;
    const rev = revenueDatasets[currentRange];

    const subEl = document.getElementById('revenueSubLabel');
    const mainEl = document.getElementById('kpiRevenueMain');
    const growthEl = document.getElementById('kpiRevenueGrowth');
    const activeEl = document.getElementById('kpiActiveRentals');
    const yearEl = document.getElementById('kpiTotalMadYear');

    if (subEl) subEl.textContent = rev.label;
    if (mainEl) mainEl.textContent = formatMAD(Math.round(rev.main * factor));
    if (growthEl) growthEl.textContent = rev.growth;
    if (activeEl) activeEl.textContent = `${Math.max(5, Math.round(rev.activeRentals * factor))} contrats`;
    if (yearEl) yearEl.textContent = formatMAD(Math.round(1482900 * factor));

    if (chartRevenue) {
      chartRevenue.data.labels = rev.labels;
      chartRevenue.data.datasets[0].data = rev.points.map((v) => Math.round(v * factor));
      chartRevenue.data.datasets[1].data = rev.points.map((v) => Math.round(v * factor * 0.88));
      chartRevenue.update();
    }

    if (chartFleet) {
      chartFleet.data.datasets[0].data = [28, 34, 25, 31, 42, 36, 29].map((v) => Math.max(2, Math.round(v * factor)));
      chartFleet.update();
    }

    renderCityRanking(factor);
  }

  document.querySelectorAll('#revenueRangePills .r-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#revenueRangePills .r-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentRange = btn.dataset.range;
      refreshDashboard();
    });
  });

  document.getElementById('agencyFilter')?.addEventListener('change', refreshDashboard);
  monthSelect?.addEventListener('change', () => {
    selectedDay = getMaxDay(monthSelect.value);
    renderCalendar();
  });

  document.getElementById('resetTodayBtn')?.addEventListener('click', () => {
    if (monthSelect) monthSelect.value = String(TODAY_MONTH);
    selectedDay = TODAY_DAY;
    renderCalendar();
  });

  document.getElementById('logoutRailBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    if (window.AutoFleetAuth) window.AutoFleetAuth.logout('../index.html');
  });

  renderCalendar();
  refreshDashboard();
})();