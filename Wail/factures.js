/* ==========================================================================
   factures.js — CRUD Facturation TTC, Règlements & Export CSV (Espace Wail)
   ========================================================================== */
(() => {
  const STORAGE_KEY = 'autofleet_invoices_list';
  const MAX_DATE_STR = '2026-12-11';
  const formatMAD = (v) => `${Number(v || 0).toLocaleString('fr-FR')} DH`;

  const seedInvoices = [
    {
      id: 'FAC-2026-104',
      locationRef: 'LOC-2026-084',
      client: 'Youssef El Mansouri',
      agency: 'Casablanca — Roudani',
      issueDate: '2026-12-11',
      amountHt: 3500,
      vatRate: 20,
      paymentMethod: 'Carte bancaire',
      status: 'Payée'
    },
    {
      id: 'FAC-2026-103',
      locationRef: 'LOC-2026-083',
      client: 'Salma Benjelloun',
      agency: 'Casablanca — Maarif',
      issueDate: '2026-12-10',
      amountHt: 1550,
      vatRate: 20,
      paymentMethod: 'Virement',
      status: 'Payée'
    },
    {
      id: 'FAC-2026-102',
      locationRef: 'LOC-2026-082',
      client: 'Atlas Logistique',
      agency: 'Rabat — Agdal',
      issueDate: '2026-12-08',
      amountHt: 7000,
      vatRate: 20,
      paymentMethod: 'Virement',
      status: 'En attente'
    },
    {
      id: 'FAC-2026-101',
      locationRef: 'LOC-2026-081',
      client: 'Mehdi Tazi',
      agency: 'Marrakech — Guéliz',
      issueDate: '2026-12-05',
      amountHt: 3500,
      vatRate: 0,
      paymentMethod: 'Espèces',
      status: 'Payée'
    },
    {
      id: 'FAC-2026-100',
      locationRef: 'LOC-2026-079',
      client: 'Karim Berrada',
      agency: 'Casablanca — Maarif',
      issueDate: '2026-12-03',
      amountHt: 6000,
      vatRate: 20,
      paymentMethod: 'Chèque',
      status: 'En retard'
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
    items = [...seedInvoices];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function clampDate(dateStr) {
    if (!dateStr) return MAX_DATE_STR;
    return dateStr > MAX_DATE_STR ? MAX_DATE_STR : dateStr;
  }

  function computeTtc(item) {
    const ht = Number(item.amountHt || 0);
    const vat = Number(item.vatRate || 0);
    return Math.round(ht * (1 + vat / 100));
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
  const nameEl = document.getElementById('facUserName');
  const avatarEl = document.getElementById('facUserAvatar');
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
  document.getElementById('facLogoutBtn')?.addEventListener('click', doLogout);
  document.getElementById('facLogoutRailBtn')?.addEventListener('click', doLogout);

  // Éléments DOM
  const form = document.getElementById('invoiceForm');
  const editIdInput = document.getElementById('facEditId');
  const errorBanner = document.getElementById('facFormError');
  const locRefInput = document.getElementById('facLocationRef');
  const clientInput = document.getElementById('facClient');
  const agencySelect = document.getElementById('facAgency');
  const issueDateInput = document.getElementById('facIssueDate');
  const amountHtInput = document.getElementById('facAmountHt');
  const vatRateSelect = document.getElementById('facVatRate');
  const ttcPreview = document.getElementById('facTtcPreview');
  const paymentMethodSelect = document.getElementById('facPaymentMethod');
  const statusSelect = document.getElementById('facStatus');
  const formTitle = document.getElementById('facFormTitle');
  const submitBtn = document.getElementById('facSubmitBtn');
  const resetBtn = document.getElementById('facResetBtn');

  const topAgencyPill = document.getElementById('facTopAgencyPill');
  const searchInput = document.getElementById('facSearchInput');
  const statusFilter = document.getElementById('facStatusFilter');
  const methodFilter = document.getElementById('facMethodFilter');
  const pageSizeSelect = document.getElementById('facPageSize');
  const tbody = document.getElementById('invoicesTableBody');

  const paginationInfo = document.getElementById('facPaginationInfo');
  const pageBadge = document.getElementById('facPageBadge');
  const prevPageBtn = document.getElementById('facPrevPage');
  const nextPageBtn = document.getElementById('facNextPage');

  const detailsModal = document.getElementById('facDetailsModal');
  const detailsTitle = document.getElementById('facDetailsTitle');
  const detailsBody = document.getElementById('facDetailsBody');
  const deleteModal = document.getElementById('facDeleteModal');
  const deleteText = document.getElementById('facDeleteText');
  const confirmDeleteBtn = document.getElementById('confirmFacDeleteBtn');

  let sortField = 'id';
  let sortDir = 'desc';
  let currentPage = 1;
  let pendingDeleteId = null;

  function updateTtcPreview() {
    if (!ttcPreview) return;
    const ttc = computeTtc({
      amountHt: amountHtInput?.value || 0,
      vatRate: vatRateSelect?.value || 0
    });
    ttcPreview.textContent = formatMAD(ttc);
  }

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
    issueDateInput.value = MAX_DATE_STR;
    amountHtInput.value = '3500';
    vatRateSelect.value = '20';
    paymentMethodSelect.value = 'Carte bancaire';
    statusSelect.value = 'Payée';
    formTitle.textContent = 'Nouvelle Facture';
    submitBtn.textContent = 'Enregistrer';
    updateTtcPreview();
  }

  function applyUrlPrefill() {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    const client = params.get('client');
    const amount = Number(params.get('amount') || 0);

    if (!ref && !client && !amount) return;

    if (ref && locRefInput) locRefInput.value = ref;
    if (client && clientInput) clientInput.value = client;
    if (amount > 0 && amountHtInput && vatRateSelect) {
      // Le montant envoyé depuis Locations est déjà net : on pré-remplit HT avec TVA 0% pour garder le montant exact
      amountHtInput.value = String(Math.round(amount));
      vatRateSelect.value = '0';
      statusSelect.value = 'En attente';
      updateTtcPreview();
    }

    const notice = document.getElementById('facPrefillNotice');
    const noticeText = document.getElementById('facPrefillText');
    if (notice && noticeText) {
      noticeText.textContent = `Contrat ${ref || ''} (${client || 'Client'}) chargé dans le formulaire de facturation (${formatMAD(amount)}).`;
      notice.hidden = false;
    }

    // Nettoyer les paramètres d'URL après lecture
    if (window.history && typeof window.history.replaceState === 'function') {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }

  /* --- 1. FILTRAGE, TRI & INDICATEURS DE TRÉSORERIE --- */
  function getFilteredAndSorted() {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const st = statusFilter?.value || 'all';
    const pm = methodFilter?.value || 'all';
    const ag = topAgencyPill?.value || 'all';

    const filtered = items.filter((item) => {
      const matchStatus = st === 'all' || item.status === st;
      const matchMethod = pm === 'all' || item.paymentMethod === pm;
      const matchAgency = ag === 'all' || item.agency === ag;
      const matchQuery =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.locationRef.toLowerCase().includes(q) ||
        item.client.toLowerCase().includes(q) ||
        item.paymentMethod.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q);
      return matchStatus && matchMethod && matchAgency && matchQuery;
    });

    const factor = sortDir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];
      if (sortField === 'totalTtc') {
        valA = computeTtc(a);
        valB = computeTtc(b);
      }
      if (typeof valA === 'number') {
        return (valA - valB) * factor;
      }
      return String(valA || '').localeCompare(String(valB || ''), 'fr') * factor;
    });
  }

  function updateKpis(scopedItems) {
    const list = Array.isArray(scopedItems) ? scopedItems : items;
    const countEl = document.getElementById('kpiFacCount');
    const paidEl = document.getElementById('kpiFacPaid');
    const pendingEl = document.getElementById('kpiFacPending');
    const totalEl = document.getElementById('kpiFacTotalDh');

    const paidSum = list
      .filter((i) => i.status === 'Payée')
      .reduce((acc, i) => acc + computeTtc(i), 0);
    const pendingSum = list
      .filter((i) => i.status !== 'Payée')
      .reduce((acc, i) => acc + computeTtc(i), 0);
    const totalSum = list.reduce((acc, i) => acc + computeTtc(i), 0);

    if (countEl) countEl.textContent = String(list.length);
    if (paidEl) paidEl.textContent = formatMAD(paidSum);
    if (pendingEl) pendingEl.textContent = formatMAD(pendingSum);
    if (totalEl) totalEl.textContent = formatMAD(totalSum);
  }

  function statusBadgeClass(status) {
    if (status === 'Payée') return 'status-active';
    if (status === 'En retard') return 'status-done';
    return 'status-pending';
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
    const ttc = computeTtc(item);
    const vatAmount = ttc - Number(item.amountHt || 0);
    detailsTitle.textContent = `Facture ${item.id}`;
    detailsBody.innerHTML = `
      <div class="detail-grid">
        <div class="detail-box"><small>Contrat associé</small><strong>${escapeHtml(item.locationRef)}</strong></div>
        <div class="detail-box"><small>Statut</small><strong>${escapeHtml(item.status)}</strong></div>
        <div class="detail-box"><small>Client</small><strong>${escapeHtml(item.client)}</strong></div>
        <div class="detail-box"><small>Agence</small><strong>${escapeHtml(item.agency)}</strong></div>
        <div class="detail-box"><small>Date d'émission</small><strong>${escapeHtml(item.issueDate)}</strong></div>
        <div class="detail-box"><small>Mode de règlement</small><strong>${escapeHtml(item.paymentMethod)}</strong></div>
        <div class="detail-box"><small>Montant HT / TVA (${Number(item.vatRate)}%)</small><strong>${formatMAD(item.amountHt)} / ${formatMAD(vatAmount)}</strong></div>
        <div class="detail-box"><small>Total TTC</small><strong>${formatMAD(ttc)}</strong></div>
      </div>
    `;
    detailsModal.hidden = false;
  }

  function closeDetailsModal() {
    if (detailsModal) detailsModal.hidden = true;
  }

  function openDeleteModal(item) {
    if (!deleteModal || !item) return;
    pendingDeleteId = item.id;
    deleteText.textContent = `Confirmer la suppression de la facture ${item.id} (${item.client} — ${formatMAD(computeTtc(item))}) ?`;
    deleteModal.hidden = false;
  }

  function closeDeleteModal() {
    pendingDeleteId = null;
    if (deleteModal) deleteModal.hidden = true;
  }

  /* --- 2. RENDU TABLEAU, MODALES & EXPORT CSV --- */
  function renderTable() {
    if (!tbody) return;
    const sorted = getFilteredAndSorted();
    updateKpis(sorted);
    updateSortIndicators();

    const pageSize = Math.max(1, Number(pageSizeSelect?.value || 10));
    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;

    const startIdx = (currentPage - 1) * pageSize;
    const endIdx = Math.min(sorted.length, startIdx + pageSize);
    const pageRows = sorted.slice(startIdx, endIdx);

    if (paginationInfo) {
      paginationInfo.textContent =
        sorted.length === 0
          ? 'Affichage 0–0 sur 0'
          : `Affichage ${startIdx + 1}–${endIdx} sur ${sorted.length}`;
    }
    if (pageBadge) pageBadge.textContent = `${currentPage} / ${totalPages}`;
    if (prevPageBtn) prevPageBtn.disabled = currentPage <= 1;
    if (nextPageBtn) nextPageBtn.disabled = currentPage >= totalPages;

    if (pageRows.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="8" style="text-align:center;color:#6c737b;padding:18px;">Aucune facture trouvée.</td></tr>';
      return;
    }

    tbody.innerHTML = pageRows
      .map((item) => {
        const ttc = computeTtc(item);
        return `
          <tr>
            <td><strong>${escapeHtml(item.id)}</strong></td>
            <td>${escapeHtml(item.locationRef)}</td>
            <td>${escapeHtml(item.client)}</td>
            <td>${escapeHtml(item.issueDate)}</td>
            <td>${escapeHtml(item.paymentMethod)}</td>
            <td><strong>${formatMAD(ttc)}</strong></td>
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
        locRefInput.value = target.locationRef;
        clientInput.value = target.client;
        agencySelect.value = target.agency;
        issueDateInput.value = clampDate(target.issueDate);
        amountHtInput.value = target.amountHt;
        vatRateSelect.value = String(target.vatRate ?? 20);
        paymentMethodSelect.value = target.paymentMethod;
        statusSelect.value = target.status;
        formTitle.textContent = `Modifier ${target.id}`;
        submitBtn.textContent = 'Mettre à jour';
        updateTtcPreview();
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
      'Numero_Facture',
      'Ref_Location',
      'Client',
      'Agence',
      'Date_Emission',
      'Montant_HT_DH',
      'TVA_Pct',
      'Total_TTC_DH',
      'Mode_Reglement',
      'Statut'
    ];
    const csvLines = [
      headers.join(';'),
      ...rows.map((r) => {
        const cols = [
          r.id,
          r.locationRef,
          r.client,
          r.agency,
          r.issueDate,
          r.amountHt,
          r.vatRate,
          computeTtc(r),
          r.paymentMethod,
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
    a.download = 'ares_factures_2026-12-11.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFormError();

    const locationRef = locRefInput.value.trim();
    const client = clientInput.value.trim();
    const rawDate = issueDateInput.value;
    const amountHt = Number(amountHtInput.value);
    const vatRate = Number(vatRateSelect.value || 0);

    if (locationRef.length < 3) {
      showFormError('Veuillez saisir une référence de location valide (ex : LOC-2026-084).');
      locRefInput.focus();
      return;
    }
    if (client.length < 2) {
      showFormError('Veuillez saisir un nom de client valide (au moins 2 caractères).');
      clientInput.focus();
      return;
    }
    if (!rawDate) {
      showFormError('Veuillez sélectionner une date d’émission.');
      issueDateInput.focus();
      return;
    }
    if (!Number.isFinite(amountHt) || amountHt < 50) {
      showFormError('Le montant HT doit être d’au moins 50 DH.');
      amountHtInput.focus();
      return;
    }

    const issueDate = clampDate(rawDate);
    const existingId = editIdInput.value;

    if (existingId) {
      items = items.map((i) =>
        i.id === existingId
          ? {
            ...i,
            locationRef,
            client,
            agency: agencySelect.value,
            issueDate,
            amountHt: Math.round(amountHt),
            vatRate,
            paymentMethod: paymentMethodSelect.value,
            status: statusSelect.value
          }
          : i
      );
    } else {
      const nextNum = 105 + items.length;
      items.unshift({
        id: `FAC-2026-${nextNum}`,
        locationRef,
        client,
        agency: agencySelect.value,
        issueDate,
        amountHt: Math.round(amountHt),
        vatRate,
        paymentMethod: paymentMethodSelect.value,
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

  amountHtInput?.addEventListener('input', updateTtcPreview);
  vatRateSelect?.addEventListener('change', updateTtcPreview);
  resetBtn?.addEventListener('click', resetForm);
  searchInput?.addEventListener('input', () => {
    currentPage = 1;
    renderTable();
  });
  statusFilter?.addEventListener('change', () => {
    currentPage = 1;
    renderTable();
  });
  methodFilter?.addEventListener('change', () => {
    currentPage = 1;
    renderTable();
  });
  topAgencyPill?.addEventListener('change', () => {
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

  document.getElementById('exportInvoicesCsvBtn')?.addEventListener('click', exportCsv);
  document.getElementById('facResetDateBtn')?.addEventListener('click', () => {
    issueDateInput.value = MAX_DATE_STR;
  });
  document.getElementById('dismissPrefillNotice')?.addEventListener('click', () => {
    const notice = document.getElementById('facPrefillNotice');
    if (notice) notice.hidden = true;
  });

  document.getElementById('closeFacDetailsModal')?.addEventListener('click', closeDetailsModal);
  document.getElementById('dismissFacDetailsBtn')?.addEventListener('click', closeDetailsModal);
  document.getElementById('printInvoiceBtn')?.addEventListener('click', () => window.print());
  detailsModal?.addEventListener('click', (e) => {
    if (e.target === detailsModal) closeDetailsModal();
  });

  document.getElementById('closeFacDeleteModal')?.addEventListener('click', closeDeleteModal);
  document.getElementById('cancelFacDeleteBtn')?.addEventListener('click', closeDeleteModal);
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
      const currentFile = window.location.pathname.split('/').pop() || 'factures.html';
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
  applyUrlPrefill();
  renderTable();
})();