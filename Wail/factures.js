/* ==========================================================================
   factures.js — Gestion CRUD et aperçu des factures (Wail)
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  const user = window.Layout.render({
    basePrefix: "../",
    activePage: "factures",
    pageTitle: "Facturation"
  });
  if (!user) return;

  window.Crud.bindModalClose("factureModal");
  window.Crud.bindModalClose("invoicePreviewModal");

  const searchInput = document.getElementById("searchFactureInput");
  const statusFilter = document.getElementById("filterFactureStatus");
  const form = document.getElementById("factureForm");
  const htInput = document.getElementById("facMontantHT");

  function updateTvaPreview() {
    const ht = Number(htInput.value) || 0;
    const tva = Math.round(ht * 0.2 * 100) / 100;
    document.getElementById("facTvaPreview").textContent = window.Crud.formatMoney(tva);
    document.getElementById("facTtcPreview").textContent = window.Crud.formatMoney(ht + tva);
  }
  htInput.addEventListener("input", updateTvaPreview);

  function populateSelects(clientId, locationId) {
    const clients = window.Stockage.getAll("clients");
    const locations = window.Stockage.getAll("locations");
    document.getElementById("facClientId").innerHTML = clients.map(function (c) {
      return '<option value="' + c.id + '">' + window.Crud.escapeHtml(c.prenom + " " + c.nom) + "</option>";
    }).join("");
    document.getElementById("facLocationId").innerHTML =
      '<option value="">Aucune</option>' +
      locations.map(function (l) {
        return '<option value="' + l.id + '">' + window.Crud.escapeHtml(l.id + " (" + l.montantTotal + " DH)") + "</option>";
      }).join("");
    if (clientId) document.getElementById("facClientId").value = clientId;
    if (locationId !== undefined) document.getElementById("facLocationId").value = locationId;
  }

  document.getElementById("facLocationId").addEventListener("change", function () {
    const locId = this.value;
    if (!locId) return;
    const loc = window.Stockage.getAll("locations").find(function (l) { return l.id === locId; });
    if (loc) {
      document.getElementById("facClientId").value = loc.clientId;
      htInput.value = loc.montantTotal;
      updateTvaPreview();
    }
  });

  function renderTable() {
    const factures = window.Stockage.getAll("factures");
    const clients = window.Stockage.getAll("clients");
    const q = searchInput.value.trim().toLowerCase();
    const st = statusFilter.value;

    const totalTTC = factures.reduce(function (s, f) { return s + Number(f.montantTTC || 0); }, 0);
    const paid = factures.filter(function (f) { return f.statut === "Payée"; }).reduce(function (s, f) { return s + Number(f.montantTTC || 0); }, 0);
    const pending = factures.filter(function (f) { return f.statut !== "Payée"; }).reduce(function (s, f) { return s + Number(f.montantTTC || 0); }, 0);

    document.getElementById("facturesKpis").innerHTML =
      '<div class="kpi-card"><div><div class="kpi-label">Total facturé TTC</div><div class="kpi-value">' + window.Crud.formatMoney(totalTTC) + '</div></div><div class="kpi-icon blue">🧾</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">Encaissé</div><div class="kpi-value">' + window.Crud.formatMoney(paid) + '</div></div><div class="kpi-icon green">✅</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">Reste à encaisser</div><div class="kpi-value">' + window.Crud.formatMoney(pending) + '</div></div><div class="kpi-icon amber">⏳</div></div>';

    const filtered = factures.filter(function (f) {
      if (st && f.statut !== st) return false;
      if (!q) return true;
      const cli = clients.find(function (c) { return c.id === f.clientId; });
      const text = [f.numero, f.locationId, cli ? cli.prenom + " " + cli.nom : "", f.statut].join(" ").toLowerCase();
      return text.indexOf(q) !== -1;
    });

    const tbody = document.getElementById("facturesTableBody");
    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="9" class="empty-state">Aucune facture trouvée.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(function (f) {
      const cli = clients.find(function (c) { return c.id === f.clientId; });
      return (
        "<tr>" +
        "<td><strong>" + window.Crud.escapeHtml(f.numero) + "</strong></td>" +
        "<td>" + window.Crud.escapeHtml(cli ? cli.prenom + " " + cli.nom : f.clientId) + "</td>" +
        "<td>" + window.Crud.escapeHtml(f.locationId || "—") + "</td>" +
        "<td>" + window.Crud.formatDate(f.dateEmission) + "</td>" +
        "<td>" + window.Crud.formatMoney(f.montantHT) + "</td>" +
        "<td>" + window.Crud.formatMoney(f.tva) + "</td>" +
        "<td><strong>" + window.Crud.formatMoney(f.montantTTC) + "</strong></td>" +
        "<td>" + window.Crud.getStatusBadge(f.statut) + "</td>" +
        '<td class="table-actions">' +
        '  <button type="button" class="btn btn-secondary btn-sm" data-preview="' + f.id + '">Aperçu</button>' +
        '  <button type="button" class="btn btn-secondary btn-sm" data-edit="' + f.id + '">Modifier</button>' +
        '  <button type="button" class="btn btn-danger btn-sm" data-delete="' + f.id + '">Suppr.</button>' +
        "</td>" +
        "</tr>"
      );
    }).join("");
  }

  document.getElementById("addFactureBtn").addEventListener("click", function () {
    form.reset();
    document.getElementById("factureId").value = "";
    document.getElementById("factureModalTitle").textContent = "Nouvelle facture";
    const count = window.Stockage.getAll("factures").length + 1;
    document.getElementById("facNumero").value = "FAC-2026-" + String(count).padStart(3, "0");
    document.getElementById("facDate").value = new Date().toISOString().slice(0, 10);
    populateSelects();
    htInput.value = "0";
    updateTvaPreview();
    window.Crud.openModal("factureModal");
  });

  document.getElementById("facturesTableBody").addEventListener("click", function (e) {
    const previewId = e.target.getAttribute("data-preview");
    const editId = e.target.getAttribute("data-edit");
    const delId = e.target.getAttribute("data-delete");

    if (previewId) {
      const f = window.Stockage.getAll("factures").find(function (x) { return x.id === previewId; });
      if (!f) return;
      const cli = window.Stockage.getAll("clients").find(function (c) { return c.id === f.clientId; });
      document.getElementById("invoicePreviewBody").innerHTML =
        '<div class="invoice-sheet">' +
        '  <div class="invoice-sheet-head">' +
        '    <div><h3 style="margin:0;">AutoFleet Manager</h3><small>Agence de location de véhicules</small></div>' +
        '    <div style="text-align:right;"><strong>' + window.Crud.escapeHtml(f.numero) + '</strong><div>Date : ' + window.Crud.formatDate(f.dateEmission) + '</div><div>' + window.Crud.getStatusBadge(f.statut) + '</div></div>' +
        '  </div>' +
        '  <p><strong>Client :</strong> ' + window.Crud.escapeHtml(cli ? cli.prenom + " " + cli.nom + " — " + cli.ville + " (" + cli.telephone + ")" : f.clientId) + '</p>' +
        '  <p><strong>Contrat de location :</strong> ' + window.Crud.escapeHtml(f.locationId || "Prestation directe") + '</p>' +
        '  <div class="invoice-sheet-totals">' +
        '    <div>Montant HT : <strong>' + window.Crud.formatMoney(f.montantHT) + '</strong></div>' +
        '    <div>TVA (20%) : <strong>' + window.Crud.formatMoney(f.tva) + '</strong></div>' +
        '    <div class="grand-total">Total TTC : ' + window.Crud.formatMoney(f.montantTTC) + '</div>' +
        '  </div>' +
        '</div>';
      window.Crud.openModal("invoicePreviewModal");
    } else if (editId) {
      const f = window.Stockage.getAll("factures").find(function (x) { return x.id === editId; });
      if (!f) return;
      document.getElementById("factureId").value = f.id;
      document.getElementById("factureModalTitle").textContent = "Modifier " + f.numero;
      document.getElementById("facNumero").value = f.numero;
      document.getElementById("facDate").value = f.dateEmission;
      populateSelects(f.clientId, f.locationId || "");
      htInput.value = f.montantHT;
      document.getElementById("facStatut").value = f.statut;
      updateTvaPreview();
      window.Crud.openModal("factureModal");
    } else if (delId) {
      if (confirm("Supprimer cette facture ?")) {
        window.Crud.deleteRecord("factures", delId);
        renderTable();
        window.Layout.showToast("Facture supprimée.", "warning");
      }
    }
  });

  document.getElementById("printInvoiceBtn").addEventListener("click", function () {
    window.print();
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const id = document.getElementById("factureId").value;
    const ht = Number(htInput.value) || 0;
    const tva = Math.round(ht * 0.2 * 100) / 100;
    const payload = {
      numero: document.getElementById("facNumero").value.trim(),
      dateEmission: document.getElementById("facDate").value,
      clientId: document.getElementById("facClientId").value,
      locationId: document.getElementById("facLocationId").value,
      montantHT: ht,
      tva: tva,
      montantTTC: ht + tva,
      statut: document.getElementById("facStatut").value
    };

    if (id) {
      window.Crud.updateRecord("factures", id, payload);
      window.Layout.showToast("Facture mise à jour.", "success");
    } else {
      window.Crud.createRecord("factures", "FAC", payload);
      window.Layout.showToast("Facture ajoutée.", "success");
    }
    window.Crud.closeModal("factureModal");
    renderTable();
  });

  document.getElementById("exportFacturesBtn").addEventListener("click", function () {
    const factures = window.Stockage.getAll("factures");
    const clients = window.Stockage.getAll("clients");
    const rows = factures.map(function (f) {
      const cli = clients.find(function (c) { return c.id === f.clientId; });
      return [f.numero, cli ? cli.prenom + " " + cli.nom : f.clientId, f.locationId, f.dateEmission, f.montantHT, f.tva, f.montantTTC, f.statut];
    });
    window.Crud.exportCsv("factures.csv", ["Numero", "Client", "Location", "Date", "HT", "TVA", "TTC", "Statut"], rows);
  });

  searchInput.addEventListener("input", renderTable);
  statusFilter.addEventListener("change", renderTable);
  renderTable();
});
