/* ==========================================================================
   locations.js — CRUD Contrats de Location & Vitrines Flotte (Espace Wail)
   ========================================================================== */
(() => {
  const STORAGE_KEY = 'autofleet_locations_list';
  const MAX_DATE_STR = '2026-12-11';
  const formatMAD = (v) => `${Number(v || 0).toLocaleString('fr-FR')} DH`;

  const seedLocations = [
    {
      id: 'LOC-2026-084',
      client: 'Youssef El Mansouri',
      vehicle: 'Dacia Bigster (2026)',
      agency: 'Casablanca — Roudani',
      startDate: '2026-12-11',
      days: 4,
      dailyRate: 1050,
      status: 'En cours'
    },
    {
      id: 'LOC-2026-083',
      client: 'Salma Benjelloun',
      vehicle: 'Renault Clio 5',
      agency: 'Casablanca — Maarif',
      startDate: '2026-12-10',
      days: 3,
      dailyRate: 620,
      status: 'En cours'
    },
    {
      id: 'LOC-2026-082',
      client: 'Atlas Logistique',
      vehicle: 'Hyundai Tucson',
      agency: 'Rabat — Agdal',
      startDate: '2026-12-08',
      days: 7,
      dailyRate: 1200,
      status: 'Réservée'
    },
    {
      id: 'LOC-2026-081',
      client: 'Mehdi Tazi',
      vehicle: 'Dacia Duster',
      agency: 'Marrakech — Guéliz',
      startDate: '2026-12-05',
      days: 5,
      dailyRate: 700,
      status: 'Terminée'
    },
    {
      id: 'LOC-2026-080',
      client: 'Nadia Alaoui',
      vehicle: 'Peugeot 208',
      agency: 'Casablanca — Roudani',
      startDate: '2026-12-04',
      days: 2,
      dailyRate: 580,
      status: 'Terminée'
    },
    {
      id: 'LOC-2026-079',
      client: 'Karim Berrada',
      vehicle: 'Volkswagen Touareg (LUX)',
      agency: 'Casablanca — Maarif',
      startDate: '2026-12-03',
      days: 3,
      dailyRate: 2400,
      status: 'En cours'
    }
  ];

  const mostRentedCatalog = [
    {
      match: 'duster',
      name: 'Dacia Duster',
      baseCount: 38,
      rate: 700,
      img: 'https://www.greenncap.com/wp-content/uploads/dacia-duster-2024-0182.png'
    },
    {
      match: '208',
      name: 'Peugeot 208',
      baseCount: 34,
      rate: 580,
      img: 'https://kifalstorage.s3.amazonaws.com/new/img/peugeot/208/principal.png'
    },
    {
      match: 'clio',
      name: 'Renault Clio 5',
      baseCount: 29,
      rate: 620,
      img: 'https://www.marouanerentcar.com/wp-content/uploads/2025/04/renault_24cliohevtechnohb5rb_grisschiste.png'
    },
    {
      match: 'tucson',
      name: 'Hyundai Tucson',
      baseCount: 24,
      rate: 1200,
      img: 'https://medias24.com/content/uploads/2022/04/26/7.-Hyundai-Tucson.png'
    }
  ];

  const luxCatalog = [
    {
      match: 'touareg',
      name: 'Volkswagen Touareg',
      baseCount: 14,
      rate: 2400,
      img: 'https://www.lloydmotorgroup.com/ImageLibrary/images/Volkswagen/New-Cars/vw-touareg-range-card-2026.png?height=359.8840579710145&heightratio=0.5623188405797102&mode=pad&upscale=true&width=640'
    },
    {
      match: 'range rover',
      name: 'Range Rover Sport PHEV',
      baseCount: 11,
      rate: 3200,
      img: 'https://minerva.leadboxhq.com/wp-content/uploads/2026/01/2026-Ranger-Rover-Sport-SV-Black-Solid-Narvik-Black-SR-Jellybean.png'
    },
    {
      match: 'cayenne',
      name: 'Porsche Cayenne',
      baseCount: 9,
      rate: 3600,
      img: 'https://a.storyblok.com/f/329189/1000x392/8a9b5ece7e/westwoodnew-cayenne01.png'
    }
  ];

  let items = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (Array.isArray(parsed) && parsed.length > 0) {
      items = parsed;
    }
  } catch (_) {
    items = [];
  }

  if (items.length === 0) {
    items = [...seedLocations];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function clampDate(dateStr) {
    if (!dateStr) return MAX_DATE_STR;
    return dateStr > MAX_DATE_STR ? MAX_DATE_STR : dateStr;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Session utilisateur
  let sessionUser = { name: 'Wail Rayadi' };
  if (window.AutoFleetAuth && typeof window.AutoFleetAuth.getSession === 'function') {
    const s = window.AutoFleetAuth.getSession();
    if (s && (s.name || s.username)) sessionUser = { ...sessionUser, ...s };
  } else {
    const raw =
      localStorage.getItem('autofleet_session') ||
      sessionStorage.getItem('autofleet_temp_session') ||
      localStorage.getItem('currentUser');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.name || parsed.username)) {
          sessionUser = { ...sessionUser, ...parsed };
        }
      } catch (_) { }
    }
  }

  const displayName = sessionUser.name || sessionUser.username || 'Wail Rayadi';
  const nameEl = document.getElementById('locUserName');
  const avatarEl = document.getElementById('locUserAvatar');
  if (nameEl) nameEl.textContent = displayName;
  if (avatarEl) {
    avatarEl.textContent =
      displayName
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'WR';
  }

  const doLogout = (e) => {
    if (e) e.preventDefault();
    if (window.AutoFleetAuth && typeof window.AutoFleetAuth.logout === 'function') {
      window.AutoFleetAuth.logout('../index.html');
      return;
    }
    localStorage.removeItem('autofleet_session');
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('autofleet_temp_session');
    window.location.href = '../index.html';
  };
  document.getElementById('locLogoutBtn')?.addEventListener('click', doLogout);
  document.getElementById('locLogoutRailBtn')?.addEventListener('click', doLogout);

  // Éléments DOM
  const form = document.getElementById('locationForm');
  const editIdInput = document.getElementById('locEditId');
  const errorBanner = document.getElementById('locFormError');
  const clientInput = document.getElementById('locClient');
  const vehicleSelect = document.getElementById('locVehicle');
  const agencySelect = document.getElementById('locAgency');
  const startDateInput = document.getElementById('locStartDate');
  const daysInput = document.getElementById('locDays');
  const rateInput = document.getElementById('locDailyRate');
  const statusSelect = document.getElementById('locStatus');
  const formTitle = document.getElementById('locFormTitle');
  const submitBtn = document.getElementById('locSubmitBtn');
  const resetBtn = document.getElementById('locResetBtn');

  const searchInput = document.getElementById('locSearchInput');
  const statusFilter = document.getElementById('locStatusFilter');
  const agencyFilter = document.getElementById('locAgencyFilter');
  const topAgencyPill = document.getElementById('locTopAgencyPill');
  const pageSizeSelect = document.getElementById('locPageSize');
  const tbody = document.getElementById('locationsTableBody');

  const paginationInfo = document.getElementById('locPaginationInfo');
  const pageBadge = document.getElementById('locPageBadge');
  const prevPageBtn = document.getElementById('locPrevPage');
  const nextPageBtn = document.getElementById('locNextPage');

  const detailsModal = document.getElementById('detailsModal');
  const detailsModalTitle = document.getElementById('detailsModalTitle');
  const detailsModalBody = document.getElementById('detailsModalBody');
  const modalInvoiceLink = document.getElementById('modalInvoiceLink');

  const deleteModal = document.getElementById('deleteModal');
  const deleteModalText = document.getElementById('deleteModalText');
  const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

  let sortField = 'id';
  let sortDir = 'desc';
  let currentPage = 1;
  let pendingDeleteId = null;

  function showFormError(msg) {
    if (!errorBanner) return;
    errorBanner.textContent = msg;
    errorBanner.hidden = false;
  }

  function clearFormError() {
    if (!errorBanner) return;
    errorBanner.textContent = '';
    errorBanner.hidden = true;
  }

  function resetForm() {
    editIdInput.value = '';
    form.reset();
    clearFormError();
    startDateInput.value = MAX_DATE_STR;
    daysInput.value = '4';
    rateInput.value = '1050';
    statusSelect.value = 'En cours';
    formTitle.textContent = 'Nouvelle Location';
    submitBtn.textContent = 'Enregistrer';
  }

  /* --- 1. FILTRAGE, TRI & CALCUL DES KPIs --- */
  function getFilteredAndSorted() {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const st = statusFilter?.value || 'all';
    const ag = agencyFilter?.value || 'all';

    const filtered = items.filter((item) => {
      const matchStatus = st === 'all' || item.status === st;
      const matchAgency = ag === 'all' || item.agency === ag;
      const matchQuery =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.client.toLowerCase().includes(q) ||
        item.vehicle.toLowerCase().includes(q) ||
        item.agency.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q);
      return matchStatus && matchAgency && matchQuery;
    });

    const factor = sortDir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const totalA = Number(a.days || 0) * Number(a.dailyRate || 0);
      const totalB = Number(b.days || 0) * Number(b.dailyRate || 0);

      let valA = a[sortField];
      let valB = b[sortField];
      if (sortField === 'total') {
        valA = totalA;
        valB = totalB;
      }

      if (typeof valA === 'number' || sortField === 'days') {
        return (Number(valA || 0) - Number(valB || 0)) * factor;
      }
      return String(valA || '').localeCompare(String(valB || ''), 'fr') * factor;
    });
  }

  function updateKpis(scopedItems) {
    const list = Array.isArray(scopedItems) ? scopedItems : items;
    const countEl = document.getElementById('kpiLocCount');
    const activeEl = document.getElementById('kpiLocActive');
    const daysEl = document.getElementById('kpiLocDays');
    const totalEl = document.getElementById('kpiLocTotalDh');

    const activeCount = list.filter((i) => i.status === 'En cours').length;
    const totalDays = list.reduce((acc, i) => acc + Number(i.days || 0), 0);
    const totalMad = list.reduce(
      (acc, i) => acc + Number(i.days || 0) * Number(i.dailyRate || 0),
      0
    );

    if (countEl) countEl.textContent = String(list.length);
    if (activeEl) activeEl.textContent = String(activeCount);
    if (daysEl) daysEl.textContent = `${totalDays} j`;
    if (totalEl) totalEl.textContent = formatMAD(totalMad);
  }

  function statusBadgeClass(status) {
    if (status === 'En cours') return 'status-active';
    if (status === 'Terminée') return 'status-done';
    return 'status-pending';
  }

  function renderShowcases() {
    const mostGrid = document.getElementById('mostRentedGrid');
    const luxGrid = document.getElementById('luxFleetGrid');

    if (mostGrid) {
      mostGrid.innerHTML = mostRentedCatalog
        .map((car) => {
          const liveMatches = items.filter((i) =>
            (i.vehicle || '').toLowerCase().includes(car.match)
          ).length;
          const totalTrips = car.baseCount + liveMatches;
          return `
            <article class="fleet-model-card">
              <div class="fleet-model-top">
                <strong class="fleet-model-name">${escapeHtml(car.name)}</strong>
                <span class="out-count-badge">${totalTrips} sorties</span>
              </div>
              <div class="fleet-model-img-wrap">
                <img src="${car.img}" alt="${escapeHtml(car.name)}" class="fleet-model-img" loading="lazy">
              </div>
              <div class="fleet-model-footer">
                <span>Tarif moyen</span>
                <strong>${formatMAD(car.rate)} / j</strong>
              </div>
            </article>
          `;
        })
        .join('');
    }

    if (luxGrid) {
      luxGrid.innerHTML = luxCatalog
        .map((lux) => {
          const liveMatches = items.filter((i) =>
            (i.vehicle || '').toLowerCase().includes(lux.match)
          ).length;
          const totalTrips = lux.baseCount + liveMatches;
          return `
            <article class="fleet-model-card lux-model-card">
              <div class="fleet-model-top">
                <strong class="fleet-model-name">${escapeHtml(lux.name)}</strong>
                <span class="out-count-badge">${totalTrips} sorties</span>
              </div>
              <div class="fleet-model-img-wrap">
                <img src="${lux.img}" alt="${escapeHtml(lux.name)}" class="fleet-model-img" loading="lazy">
              </div>
              <div class="fleet-model-footer">
                <span>LUX • À partir de</span>
                <strong>${formatMAD(lux.rate)} / j</strong>
              </div>
            </article>
          `;
        })
        .join('');
    }
  }

  function updateSortIndicators() {
    document.querySelectorAll('.sort-btn').forEach((btn) => {
      const field = btn.dataset.sort;
      const ind = btn.querySelector('.sort-ind');
      if (field === sortField) {
        btn.classList.add('sorted');
        if (ind) ind.textContent = sortDir === 'asc' ? '▲' : '▼';
      } else {
        btn.classList.remove('sorted');
        if (ind) ind.textContent = '';
      }
    });
  }

  function openDetailsModal(item) {
    if (!detailsModal || !item) return;
    const total = Number(item.days || 0) * Number(item.dailyRate || 0);
    detailsModalTitle.textContent = `Contrat ${item.id}`;
    detailsModalBody.innerHTML = `
      <div class="detail-grid">
        <div class="detail-box"><small>Client</small><strong>${escapeHtml(item.client)}</strong></div>
        <div class="detail-box"><small>Statut</small><strong>${escapeHtml(item.status)}</strong></div>
        <div class="detail-box"><small>Véhicule</small><strong>${escapeHtml(item.vehicle)}</strong></div>
        <div class="detail-box"><small>Agence</small><strong>${escapeHtml(item.agency)}</strong></div>
        <div class="detail-box"><small>Date de début</small><strong>${escapeHtml(item.startDate)}</strong></div>
        <div class="detail-box"><small>Durée</small><strong>${Number(item.days)} jours</strong></div>
        <div class="detail-box"><small>Tarif journalier</small><strong>${formatMAD(item.dailyRate)}</strong></div>
        <div class="detail-box"><small>Montant total</small><strong>${formatMAD(total)}</strong></div>
      </div>
    `;
    if (modalInvoiceLink) {
      modalInvoiceLink.href = `factures.html?ref=${encodeURIComponent(item.id)}&client=${encodeURIComponent(item.client)}&amount=${encodeURIComponent(total)}`;
    }
    detailsModal.hidden = false;
  }

  function closeDetailsModal() {
    if (detailsModal) detailsModal.hidden = true;
  }

  function openDeleteModal(item) {
    if (!deleteModal || !item) return;
    pendingDeleteId = item.id;
    deleteModalText.textContent = `Confirmer la suppression du contrat ${item.id} (${item.client} — ${item.vehicle}) ?`;
    deleteModal.hidden = false;
  }

  function closeDeleteModal() {
    pendingDeleteId = null;
    if (deleteModal) deleteModal.hidden = true;
  }

  /* --- 2. RENDU TABLEAU, PAGINATION, MODALES & EXPORT CSV --- */
  function renderTable() {
    if (!tbody) return;
    const sorted = getFilteredAndSorted();
    updateKpis(sorted);
    renderShowcases();
    updateSortIndicators();

    const pageSize = Math.max(1, Number(pageSizeSelect?.value || 10));
    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;

    const startIdx = (currentPage - 1) * pageSize;
    const endIdx = Math.min(sorted.length, startIdx + pageSize);
    const pageRows = sorted.slice(startIdx, endIdx);

    if (paginationInfo) {
      if (sorted.length === 0) {
        paginationInfo.textContent = 'Affichage 0–0 sur 0';
      } else {
        paginationInfo.textContent = `Affichage ${startIdx + 1}–${endIdx} sur ${sorted.length}`;
      }
    }
    if (pageBadge) {
      pageBadge.textContent = `${currentPage} / ${totalPages}`;
    }
    if (prevPageBtn) prevPageBtn.disabled = currentPage <= 1;
    if (nextPageBtn) nextPageBtn.disabled = currentPage >= totalPages;

    if (pageRows.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="9" style="text-align:center;color:#6c737b;padding:18px;">Aucune location trouvée.</td></tr>';
      return;
    }

    tbody.innerHTML = pageRows
      .map((item) => {
        const total = Number(item.days || 0) * Number(item.dailyRate || 0);
        return `
          <tr>
            <td><strong>${escapeHtml(item.id)}</strong></td>
            <td>${escapeHtml(item.client)}</td>
            <td>${escapeHtml(item.vehicle)}</td>
            <td>${escapeHtml(item.agency)}</td>
            <td>${escapeHtml(item.startDate)}</td>
            <td>${Number(item.days)} j</td>
            <td><strong>${formatMAD(total)}</strong></td>
            <td><span class="status-badge ${statusBadgeClass(item.status)}">${escapeHtml(item.status)}</span></td>
            <td>
              <div class="row-actions">
                <button type="button" class="act-btn" data-detail="${escapeHtml(item.id)}">Détails</button>
                <button type="button" class="act-btn" data-edit="${escapeHtml(item.id)}">Modifier</button>
                <button type="button" class="act-btn act-btn-del" data-del="${escapeHtml(item.id)}">Suppr.</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll('[data-detail]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = items.find((i) => i.id === btn.dataset.detail);
        openDetailsModal(target);
      });
    });

    tbody.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = items.find((i) => i.id === btn.dataset.edit);
        if (!target) return;
        clearFormError();
        editIdInput.value = target.id;
        clientInput.value = target.client;
        vehicleSelect.value = target.vehicle;
        agencySelect.value = target.agency;
        startDateInput.value = clampDate(target.startDate);
        daysInput.value = target.days;
        rateInput.value = target.dailyRate;
        statusSelect.value = target.status;
        formTitle.textContent = `Modifier ${target.id}`;
        submitBtn.textContent = 'Mettre à jour';
      });
    });

    tbody.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = items.find((i) => i.id === btn.dataset.del);
        openDeleteModal(target);
      });
    });
  }

  function exportCsv() {
    const rows = getFilteredAndSorted();
    const headers = [
      'Reference',
      'Client',
      'Vehicule',
      'Agence',
      'Date_Debut',
      'Duree_Jours',
      'Tarif_Journalier_DH',
      'Total_DH',
      'Statut'
    ];
    const csvLines = [
      headers.join(';'),
      ...rows.map((r) => {
        const total = Number(r.days || 0) * Number(r.dailyRate || 0);
        const cols = [
          r.id,
          r.client,
          r.vehicle,
          r.agency,
          r.startDate,
          r.days,
          r.dailyRate,
          total,
          r.status
        ];
        return cols.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(';');
      })
    ];
    const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
      type: 'text/csv;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ares_locations_2026-12-11.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFormError();

    const client = clientInput.value.trim();
    const days = Number(daysInput.value);
    const dailyRate = Number(rateInput.value);
    const rawDate = startDateInput.value;

    if (client.length < 2) {
      showFormError('Veuillez saisir un nom de client valide (au moins 2 caractères).');
      clientInput.focus();
      return;
    }
    if (!rawDate) {
      showFormError('Veuillez sélectionner une date de début.');
      startDateInput.focus();
      return;
    }
    if (!Number.isFinite(days) || days < 1 || days > 365) {
      showFormError('La durée doit être comprise entre 1 et 365 jours.');
      daysInput.focus();
      return;
    }
    if (!Number.isFinite(dailyRate) || dailyRate < 50) {
      showFormError('Le tarif journalier doit être d’au moins 50 DH.');
      rateInput.focus();
      return;
    }

    const startDate = clampDate(rawDate);
    const existingId = editIdInput.value;

    if (existingId) {
      items = items.map((i) =>
        i.id === existingId
          ? {
            ...i,
            client,
            vehicle: vehicleSelect.value,
            agency: agencySelect.value,
            startDate,
            days: Math.round(days),
            dailyRate: Math.round(dailyRate),
            status: statusSelect.value
          }
          : i
      );
    } else {
      const nextNum = 85 + items.length;
      items.unshift({
        id: `LOC-2026-0${nextNum}`,
        client,
        vehicle: vehicleSelect.value,
        agency: agencySelect.value,
        startDate,
        days: Math.round(days),
        dailyRate: Math.round(dailyRate),
        status: statusSelect.value
      });
    }

    save();
    resetForm();
    currentPage = 1;
    renderTable();
  });

  document.querySelectorAll('.sort-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const field = btn.dataset.sort;
      if (!field) return;
      if (sortField === field) {
        sortDir = sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        sortField = field;
        sortDir = 'asc';
      }
      renderTable();
    });
  });

  resetBtn?.addEventListener('click', resetForm);
  searchInput?.addEventListener('input', () => {
    currentPage = 1;
    renderTable();
  });
  statusFilter?.addEventListener('change', () => {
    currentPage = 1;
    renderTable();
  });
  agencyFilter?.addEventListener('change', () => {
    if (topAgencyPill) topAgencyPill.value = agencyFilter.value;
    currentPage = 1;
    renderTable();
  });
  topAgencyPill?.addEventListener('change', () => {
    if (agencyFilter) agencyFilter.value = topAgencyPill.value;
    currentPage = 1;
    renderTable();
  });
  pageSizeSelect?.addEventListener('change', () => {
    currentPage = 1;
    renderTable();
  });
  prevPageBtn?.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage -= 1;
      renderTable();
    }
  });
  nextPageBtn?.addEventListener('click', () => {
    currentPage += 1;
    renderTable();
  });

  document.getElementById('exportCsvBtn')?.addEventListener('click', exportCsv);
  document.getElementById('locResetDateBtn')?.addEventListener('click', () => {
    startDateInput.value = MAX_DATE_STR;
  });

  document.getElementById('closeDetailsModal')?.addEventListener('click', closeDetailsModal);
  document.getElementById('dismissDetailsBtn')?.addEventListener('click', closeDetailsModal);
  detailsModal?.addEventListener('click', (e) => {
    if (e.target === detailsModal) closeDetailsModal();
  });

  document.getElementById('closeDeleteModal')?.addEventListener('click', closeDeleteModal);
  document.getElementById('cancelDeleteBtn')?.addEventListener('click', closeDeleteModal);
  deleteModal?.addEventListener('click', (e) => {
    if (e.target === deleteModal) closeDeleteModal();
  });

  confirmDeleteBtn?.addEventListener('click', () => {
    if (!pendingDeleteId) return;
    items = items.filter((i) => i.id !== pendingDeleteId);
    save();
    closeDeleteModal();
    renderTable();
  });

  // Animation directionnelle de navigation
  const NAV_DIR_KEY = 'autofleet_nav_dir';
  const mainEl = document.querySelector('.module-main');
  const navLinks = Array.from(
    document.querySelectorAll('.center-seg-nav .seg-link, .side-rail a.rail-btn')
  );

  const savedDir = sessionStorage.getItem(NAV_DIR_KEY);
  if (savedDir && mainEl) {
    sessionStorage.removeItem(NAV_DIR_KEY);
    const enterClass = savedDir === 'up' ? 'nav-enter-from-up' : 'nav-enter-from-down';
    mainEl.classList.add(enterClass);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        mainEl.classList.remove(enterClass);
      });
    });
  }

  const activeIndex = navLinks.findIndex((el) => el.classList.contains('active'));

  navLinks.forEach((link, idx) => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#')) return;

    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === '_blank') {
        return;
      }
      const currentFile = window.location.pathname.split('/').pop() || 'locations.html';
      const targetFile = href.split('/').pop().split('?')[0];
      if (targetFile === currentFile) return;

      const dir = activeIndex !== -1 && idx > activeIndex ? 'up' : 'down';
      sessionStorage.setItem(NAV_DIR_KEY, dir);

      if (!mainEl) return;
      e.preventDefault();

      mainEl.classList.add(dir === 'up' ? 'nav-leave-up' : 'nav-leave-down');
      let navigated = false;
      const go = () => {
        if (navigated) return;
        navigated = true;
        window.location.href = href;
      };

      mainEl.addEventListener('transitionend', go, { once: true });
      setTimeout(go, 280);
    });
  });

  resetForm();
  renderTable();
})();