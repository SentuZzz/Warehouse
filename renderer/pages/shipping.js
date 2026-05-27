// ============================================================
// Отгрузка (shipping.js)
// ============================================================

let shipCurrentDocId = null;

function initShipping() {
  document.getElementById('ship-new-doc').addEventListener('click', shipCreateNew);
  document.getElementById('ship-add-line').addEventListener('click', shipAddLine);
  document.getElementById('ship-back').addEventListener('click', shipShowList);
  document.getElementById('ship-commit').addEventListener('click', shipCommit);
}

function refreshShippingPage() {
  shipShowList();
}

function shipShowList() {
  shipCurrentDocId = null;
  document.getElementById('ship-editor').classList.add('hidden');
  document.getElementById('ship-doc-list-panel').classList.remove('hidden');

  const docs = DB.documents.filter(d => d.operationType === 'Отгрузка');
  const tbody = document.getElementById('ship-doc-list');
  tbody.innerHTML = '';

  docs.forEach(doc => {
    const emp = getEmployee(doc.employeeId);
    const statusClass = doc.status === 'Проведён' ? 'committed' : 'draft';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${doc.id}</td>
      <td>${doc.date}</td>
      <td>${emp ? emp.fullName : '—'}</td>
      <td><span class="status-badge ${statusClass}">${doc.status}</span></td>
      <td><button class="btn btn-primary" onclick="shipOpenDoc(${doc.id})">Открыть</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function shipCreateNew() {
  if (!window.currentUser) return;
  const doc = createDocument('Отгрузка', window.currentUser.id);
  shipOpenDoc(doc.id);
  showToast('Документ отгрузки создан', 'info');
}

function shipOpenDoc(docId) {
  shipCurrentDocId = docId;
  const doc = DB.documents.find(d => d.id === docId);
  if (!doc) return;

  document.getElementById('ship-doc-list-panel').classList.add('hidden');
  document.getElementById('ship-editor').classList.remove('hidden');

  document.getElementById('ship-doc-id').textContent = doc.id;
  document.getElementById('ship-doc-date').textContent = doc.date;
  const statusEl = document.getElementById('ship-doc-status');
  statusEl.textContent = doc.status;
  statusEl.className = 'status-badge ' + (doc.status === 'Проведён' ? 'committed' : 'draft');

  populateProductSelect('ship-product-select');
  populateCellSelect('ship-cell-select');

  const isCommitted = doc.status === 'Проведён';
  document.getElementById('ship-commit').disabled = isCommitted;
  document.getElementById('ship-add-line').disabled = isCommitted;
  document.querySelector('#ship-editor .add-line-form').style.opacity = isCommitted ? '0.5' : '1';

  shipRenderLines();
}

function shipAddLine() {
  const doc = DB.documents.find(d => d.id === shipCurrentDocId);
  if (!doc || doc.status === 'Проведён') return;

  const productId = parseInt(document.getElementById('ship-product-select').value);
  const cellId = parseInt(document.getElementById('ship-cell-select').value);
  const expected = parseInt(document.getElementById('ship-expected').value);
  const actual = parseInt(document.getElementById('ship-actual').value);

  if (!productId || !cellId || !expected || expected <= 0) {
    showToast('Заполните все поля', 'error');
    return;
  }

  addDocumentLine(shipCurrentDocId, productId, cellId, actual || 0, expected);
  shipRenderLines();
  document.getElementById('ship-expected').value = '1';
  document.getElementById('ship-actual').value = '1';
  showToast('Позиция добавлена', 'success');
}

function shipRenderLines() {
  const lines = DB.documentLines.filter(l => l.documentId === shipCurrentDocId);
  const tbody = document.getElementById('ship-lines-body');
  const doc = DB.documents.find(d => d.id === shipCurrentDocId);
  const isCommitted = doc && doc.status === 'Проведён';
  tbody.innerHTML = '';

  lines.forEach((line, idx) => {
    const product = getProduct(line.productId);
    const cell = getCell(line.cellId);
    const match = line.actualQty === line.expectedQty;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td><code>${product ? product.sku : '—'}</code></td>
      <td>${product ? product.name : '—'}</td>
      <td><code>${cell ? cell.cellCode : '—'}</code></td>
      <td class="num-cell">${line.expectedQty}</td>
      <td class="num-cell">${line.actualQty}</td>
      <td class="${match ? 'match-ok' : 'match-warn'}">${match ? '<i data-lucide="check" class="icon-btn"></i>' : '<i data-lucide="alert-triangle" class="icon-btn"></i>'}</td>
      <td>${isCommitted ? '' : `<button class="btn btn-danger" onclick="shipRemoveLine(${line.lineId})"><i data-lucide="x" class="icon-btn"></i></button>`}</td>
    `;
    tbody.appendChild(tr);
  });

  refreshIcons();
}

function shipRemoveLine(lineId) {
  const idx = DB.documentLines.findIndex(l => l.lineId === lineId);
  if (idx !== -1) {
    DB.documentLines.splice(idx, 1);
    shipRenderLines();
  }
}

function shipCommit() {
  if (!shipCurrentDocId) return;
  const lines = DB.documentLines.filter(l => l.documentId === shipCurrentDocId);
  if (lines.length === 0) {
    showToast('Добавьте хотя бы одну позицию', 'error');
    return;
  }
  if (commitDocument(shipCurrentDocId)) {
    showToast('Документ проведён — остатки обновлены', 'success');
    shipOpenDoc(shipCurrentDocId);
  }
}
