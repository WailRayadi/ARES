(() => {
  const formatMAD = (val) => `${Number(val || 0).toLocaleString('fr-FR')} DH`;

  // --- 1. THÈME (SOMBRE PAR DÉFAUT / CLAIR) ---
  const themeBtn = document.getElementById('themeToggleBtn');
  const savedTheme = localStorage.getItem('autofleet_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  if (themeBtn) {
    themeBtn.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
  }

  // --- 2. INFOS UTILISATEUR CONNECTÉ ---
  const sessionUser =
    (window.AutoFleetAuth && window.AutoFleetAuth.getSession()) || {
      name: 'Wail Rayadi',
      role: 'Administrateur'
    };

  const nameEl = document.getElementById('currentUserName');
  const roleEl = document.getElementById('currentUserRole');
  const avatarEl = document.getElementById('userAvatar');

  if (nameEl) nameEl.textContent = sessionUser.name || sessionUser.username || 'Wail Rayadi';
  if (roleEl) roleEl.textContent = 'Administrateur';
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

  // --- 3. JEUX DE DONNÉES (DH / MAD) ---
  const revenueDatasets = {
    today: {
      label: "Aujourd'hui (en DH)",
      main: 14850,
      growth: '↗ +6.1%',
      activeRentals: 42,
      rentalsGrowth: '↗ +3.0%',
      points: [1800, 3400, 6200, 9500, 12100, 14850],
      labels: ['08h', '10h', '12h', '14h', '16h', '18h']
    },
    week: {
      label: 'Cette semaine (en DH)',
      main: 64200,
      growth: '↗ +9.4%',
      activeRentals: 42,
      rentalsGrowth: '↗ +4.5%',
      points: [8200, 9600, 8900, 11400, 12900, 13200],
      labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
    },
    month: {
      label: 'Ce mois-ci (en DH)',
      main: 184500,
      growth: '↗ +12.5%',
      activeRentals: 42,
      rentalsGrowth: '↗ +8.2%',
      points: [142000, 168000, 151000, 174000, 162000, 184500],
      labels: ['S1', 'S2', 'S3', 'S4', 'S5', 'Actuel']
    },
    year: {
      label: 'Année en cours (en DH)',
      main: 1482900,
      growth: '↗ +18.7%',
      activeRentals: 42,
      rentalsGrowth: '↗ +9.1%',
      points: [980000, 1120000, 1065000, 1240000, 1350000, 1482900],
      labels: ['T1', 'T2', 'T3', 'T4', 'S1', 'Total']
    }
  };

  const fleetDatasets = {
    today: {
      sub: "Aujourd'hui",
      rented: [6, 8, 5, 9, 11, 7, 4],
      maint: [1, 2, 1, 1, 2, 1, 0]
    },
    week: {
      sub: 'Cette semaine',
      rented: [28, 34, 25, 31, 42, 36, 29],
      maint: [4, 5, 3, 4, 6, 4, 3]
    },
    month: {
      sub: 'Ce mois-ci',
      rented: [35, 39, 37, 41, 44, 42, 40],
      maint: [5, 4, 6, 5, 4, 6, 5]
    }
  };

  const topCarsData = [
    { name: 'Dacia Logan 1.5 dCi', cat: 'citadine', rate: '320 DH/j', trips: '48 loc.', icon: '🚗' },
    { name: 'Hyundai Tucson Hybrid', cat: 'suv', rate: '650 DH/j', trips: '36 loc.', icon: '🚙' },
    { name: 'Peugeot 208 GT', cat: 'citadine', rate: '380 DH/j', trips: '31 loc.', icon: '🚘' },
    { name: 'Volkswagen Tiguan', cat: 'suv', rate: '720 DH/j', trips: '24 loc.', icon: '🚐' },
    { name: 'Renault Clio 5', cat: 'citadine', rate: '340 DH/j', trips: '29 loc.', icon: '🚗' }
  ];

  const agencyFactors = {
    all: 1,
    casablanca: 0.48,
    rabat: 0.30,
    marrakech: 0.22
  };

  // --- 4. GRAPHIQUES CHART.JS ---
  const revCanvas = document.getElementById('chartRevenueLine');
  const fleetCanvas = document.getElementById('chartFleetBar');
  const clientCanvas = document.getElementById('chartClientsDoughnut');
  const agencyCanvas = document.getElementById('chartAgencyBar');
  const saadCanvas = document.getElementById('chartSaadTrend');

  let chartRevenue = null;
  let chartFleet = null;
  let chartSaad = null;

  if (revCanvas && typeof Chart !== 'undefined') {
    const revCtx = revCanvas.getContext('2d');
    const revGrad = revCtx.createLinearGradient(0, 0, 0, 150);
    revGrad.addColorStop(0, 'rgba(16, 185, 129, 0.32)');
    revGrad.addColorStop(1, 'rgba(16, 185, 129, 0.0)');

    chartRevenue = new Chart(revCtx, {
      type: 'line',
      data: {
        labels: revenueDatasets.month.labels,
        datasets: [
          {
            label: 'Revenus (DH)',
            data: revenueDatasets.month.points,
            borderColor: '#10b981',
            backgroundColor: revGrad,
            borderWidth: 2.5,
            tension: 0.42,
            fill: true,
            pointRadius: 3,
            pointHoverRadius: 6
          },
          {
            label: 'Objectif (DH)',
            data: revenueDatasets.month.points.map((v) => Math.round(v * 0.88)),
            borderColor: '#14b8a6',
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
          tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${formatMAD(ctx.parsed.y)}` } }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#8b9490', font: { size: 10 } } },
          y: {
            grid: { color: 'rgba(139, 148, 144, 0.12)' },
            ticks: {
              color: '#8b9490',
              font: { size: 10 },
              callback: (v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)
            }
          }
        }
      }
    });
  }

  if (fleetCanvas && typeof Chart !== 'undefined') {
    chartFleet = new Chart(fleetCanvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
        datasets: [
          {
            label: 'Véhicules loués',
            data: fleetDatasets.week.rented,
            backgroundColor: '#10b981',
            borderRadius: 6,
            barPercentage: 0.52
          },
          {
            label: 'En maintenance',
            data: fleetDatasets.week.maint,
            backgroundColor: '#eab308',
            borderRadius: 6,
            barPercentage: 0.52
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { stacked: true, grid: { display: false }, ticks: { color: '#8b9490', font: { size: 10 } } },
          y: { stacked: true, grid: { color: 'rgba(139, 148, 144, 0.12)' }, ticks: { color: '#8b9490', font: { size: 10 } } }
        }
      }
    });
  }

  if (clientCanvas && typeof Chart !== 'undefined') {
    new Chart(clientCanvas.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: ['Particuliers', 'Entreprises', 'Avec chauffeur'],
        datasets: [{
          data: [54, 31, 15],
          backgroundColor: ['#10b981', '#14b8a6', '#2563eb'],
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: { legend: { display: false } }
      }
    });
  }

  if (agencyCanvas && typeof Chart !== 'undefined') {
    new Chart(agencyCanvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: ['Casa', 'Rabat', 'Marrakech', 'Tanger', 'Agadir'],
        datasets: [{
          label: 'CA (DH)',
          data: [712000, 445000, 325900, 210000, 165000],
          backgroundColor: ['#10b981', '#14b8a6', '#2563eb', '#eab308', '#64748b'],
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => formatMAD(ctx.parsed.y) } }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#8b9490', font: { size: 9 } } },
          y: { display: false }
        }
      }
    });
  }

  if (saadCanvas && typeof Chart !== 'undefined') {
    chartSaad = new Chart(saadCanvas.getContext('2d'), {
      type: 'line',
      data: {
        labels: ['Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'],
        datasets: [{
          label: 'Panier moyen (DH)',
          data: [2400, 2950, 2200, 2650, 2800, 3150],
          borderColor: '#2563eb',
          borderWidth: 2,
          tension: 0.35,
          pointRadius: 2,
          fill: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => `${formatMAD(ctx.parsed.y)} / contrat` } }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#8b9490', font: { size: 9 } } },
          y: { display: false }
        }
      }
    });
  }

  // --- 5. LISTES & CALENDRIER ---
  function renderTopCars(cat = 'all') {
    const list = document.getElementById('topCarsList');
    if (!list) return;
    const filtered = cat === 'all' ? topCarsData : topCarsData.filter((c) => c.cat === cat);
    list.innerHTML = filtered
      .slice(0, 3)
      .map(
        (car) => `
        <li class="car-row">
          <div class="car-left">
            <div class="car-thumb">${car.icon}</div>
            <div>
              <span class="car-name">${car.name}</span>
              <span class="car-tag">${car.rate} • ${car.trips}</span>
            </div>
          </div>
          <span class="car-metric">${car.rate}</span>
        </li>
      `
      )
      .join('');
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

  const calendarGrid = document.getElementById('calendarGrid');
  const monthSelect = document.getElementById('monthSelect');
  let selectedDay = 11;

  function renderCalendar() {
    if (!calendarGrid) return;
    const daysInMonth = 31;
    calendarGrid.innerHTML = '';
    for (let d = 1; d <= daysInMonth; d++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-day';
      if ([3, 7, 11, 15, 19, 24, 28].includes(d)) btn.classList.add('has-event');
      if (d === selectedDay) btn.classList.add('selected');
      btn.textContent = d;
      btn.addEventListener('click', () => {
        selectedDay = d;
        renderCalendar();
        const dailyMad = 9500 + ((d * 730) % 11500);
        const monthText = monthSelect ? monthSelect.options[monthSelect.selectedIndex].text.split(' ')[0].slice(0, 4) : 'déc.';
        const lbl = document.getElementById('selectedDayLabel');
        const amt = document.getElementById('selectedDayAmount');
        if (lbl) lbl.textContent = `Recette du ${d} ${monthText}.`;
        if (amt) amt.textContent = formatMAD(dailyMad);
      });
      calendarGrid.appendChild(btn);
    }
  }

  let currentRevRange = 'month';
  let currentFleetRange = 'week';

  function refreshDashboard() {
    const agencyEl = document.getElementById('agencyFilter');
    const factor = agencyFactors[agencyEl ? agencyEl.value : 'all'] || 1;
    const rev = revenueDatasets[currentRevRange];

    const subEl = document.getElementById('revenueSubLabel');
    const mainEl = document.getElementById('kpiRevenueMain');
    const growthEl = document.getElementById('kpiRevenueGrowth');
    const activeEl = document.getElementById('kpiActiveRentals');
    const yearEl = document.getElementById('kpiTotalMadYear');

    if (subEl) subEl.textContent = rev.label;
    if (mainEl) mainEl.textContent = formatMAD(Math.round(rev.main * factor));
    if (growthEl) growthEl.textContent = rev.growth;
    if (activeEl) activeEl.textContent = Math.round(rev.activeRentals * factor) || 12;
    if (yearEl) yearEl.textContent = formatMAD(Math.round(1482900 * factor));

    if (chartRevenue) {
      chartRevenue.data.labels = rev.labels;
      chartRevenue.data.datasets[0].data = rev.points.map((v) => Math.round(v * factor));
      chartRevenue.data.datasets[1].data = rev.points.map((v) => Math.round(v * factor * 0.88));
      chartRevenue.update();
    }

    const fl = fleetDatasets[currentFleetRange];
    const fleetSub = document.getElementById('fleetSubLabel');
    if (fleetSub) fleetSub.textContent = fl.sub;

    if (chartFleet) {
      chartFleet.data.datasets[0].data = fl.rented.map((v) => Math.max(2, Math.round(v * factor)));
      chartFleet.data.datasets[1].data = fl.maint;
      chartFleet.update();
    }

    renderCityRanking(factor);
  }

  // --- 6. ÉVÉNEMENTS ---
  themeBtn?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('autofleet_theme', next);
    themeBtn.textContent = next === 'dark' ? '☀️' : '🌙';
  });

  document.querySelectorAll('#revenueRangePills .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#revenueRangePills .seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentRevRange = btn.dataset.range;
      refreshDashboard();
    });
  });

  document.querySelectorAll('#fleetRangePills .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#fleetRangePills .seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentFleetRange = btn.dataset.range;
      refreshDashboard();
    });
  });

  document.getElementById('agencyFilter')?.addEventListener('change', refreshDashboard);
  document.getElementById('carCategoryFilter')?.addEventListener('change', (e) => renderTopCars(e.target.value));
  monthSelect?.addEventListener('change', renderCalendar);

  document.getElementById('switchSubChartBtn')?.addEventListener('click', () => {
    if (!chartSaad) return;
    const isCautions = chartSaad.data.datasets[0].label.includes('Cautions');
    chartSaad.data.datasets[0].label = isCautions ? 'Panier moyen (DH)' : 'Cautions bloquées (DH)';
    chartSaad.data.datasets[0].borderColor = isCautions ? '#2563eb' : '#eab308';
    chartSaad.data.datasets[0].data = isCautions
      ? [2400, 2950, 2200, 2650, 2800, 3150]
      : [48000, 56000, 44000, 52000, 61000, 68500];
    chartSaad.update();
  });

  document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    if (window.AutoFleetAuth) {
      window.AutoFleetAuth.logout('../index.html');
    } else {
      localStorage.removeItem('autofleet_session');
      localStorage.removeItem('currentUser');
      sessionStorage.setItem('autofleet_logged_out', '1');
      window.location.replace('../index.html');
    }
  });

  // Initialisation
  renderCalendar();
  renderTopCars('all');
  refreshDashboard();
})();