/* ==========================================================================
   crud.js — Utilitaires CRUD réutilisables (modales, filtres, formatage, CSV)
   Auteur : Wail
   ========================================================================== */
(function (global) {
  function openModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) el.classList.add("open");
  }

  function closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) el.classList.remove("open");
  }

  function bindModalClose(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.hasAttribute("data-close-modal")) {
        closeModal(modalId);
      }
    });
  }

  function formatMoney(amount) {
    const num = Number(amount) || 0;
    return num.toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " DH";
  }

  function formatDate(isoDate) {
    if (!isoDate) return "—";
    const d = new Date(isoDate + "T00:00:00");
    if (isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
  }

  function daysBetween(startIso, endIso) {
    const s = new Date(startIso + "T00:00:00");
    const e = new Date(endIso + "T00:00:00");
    if (isNaN(s.getTime()) || isNaN(e.getTime())) return 0;
    const diff = Math.round((e - s) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getStatusBadge(status) {
    const map = {
      "Disponible": "badge-success",
      "Payée": "badge-success",
      "Terminée": "badge-success",
      "Fidèle": "badge-success",
      "VIP": "badge-info",
      "Actif": "badge-info",
      "Louée": "badge-info",
      "En cours": "badge-info",
      "En mission": "badge-info",
      "Réservée": "badge-warning",
      "Planifiée": "badge-warning",
      "En attente": "badge-warning",
      "En maintenance": "badge-warning",
      "En retard": "badge-danger",
      "Annulée": "badge-danger",
      "Indisponible": "badge-danger"
    };
    const cls = map[status] || "badge-neutral";
    return '<span class="badge ' + cls + '">' + escapeHtml(status) + "</span>";
  }

  function exportCsv(filename, headers, rows) {
    const escapeCell = function (val) {
      const s = String(val == null ? "" : val).replace(/"/g, '""');
      return '"' + s + '"';
    };
    const lines = [headers.map(escapeCell).join(";")];
    rows.forEach(function (row) {
      lines.push(row.map(escapeCell).join(";"));
    });
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function createRecord(collection, prefixCode, item) {
    const list = global.Stockage.getAll(collection);
    const record = Object.assign({ id: global.Stockage.nextId(collection, prefixCode) }, item);
    list.unshift(record);
    global.Stockage.saveAll(collection, list);
    return record;
  }

  function updateRecord(collection, id, patch) {
    const list = global.Stockage.getAll(collection);
    const idx = list.findIndex(function (x) { return x.id === id; });
    if (idx === -1) return null;
    list[idx] = Object.assign({}, list[idx], patch);
    global.Stockage.saveAll(collection, list);
    return list[idx];
  }

  function deleteRecord(collection, id) {
    const list = global.Stockage.getAll(collection);
    const next = list.filter(function (x) { return x.id !== id; });
    global.Stockage.saveAll(collection, next);
    return next.length !== list.length;
  }

  global.Crud = {
    openModal: openModal,
    closeModal: closeModal,
    bindModalClose: bindModalClose,
    formatMoney: formatMoney,
    formatDate: formatDate,
    daysBetween: daysBetween,
    escapeHtml: escapeHtml,
    getStatusBadge: getStatusBadge,
    exportCsv: exportCsv,
    createRecord: createRecord,
    updateRecord: updateRecord,
    deleteRecord: deleteRecord
  };
})(window);
