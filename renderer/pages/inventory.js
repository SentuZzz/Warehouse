// ============================================================
// Инвентаризация (inventory.js)
// ============================================================

let invCurrentDocId = null;

function initInventory() {
  document.getElementById('inv-new-doc').addEventListener('click', invCreateNew);
  document.getElementById('inv-load-stock').addEventListener('click', invLoadStock);
  document.getElementById('inv-back').addEventListener('click', invShowList);
  document.getElementById('inv-commit').addEventListener('click', invCommit);
}

function refreshInventoryPage() {
  invShowList();
}

function invShowList() {
  invCurrentDocId = null;
  document.getElementById('inv-editor').classList.add('hidden');
  document.getElementById('inv-doc-list-panel').classList.remove('hidden');
  document.getElementById('inv-summary').classList.add('hidden');

  const docs = DB.documents.filter(d => d.operationType === 'Инвентаризация');
  const tbody = document.getElementById('inv-doc-list');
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
      <td><button class="btn btn-primary" onclick="invOpenDoc(${doc.id})">Открыть</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function invCreateNew() {
  if (!window.currentUser) return;
  const doc = createDocument('Инвентаризация', window.currentUser.id);
  invOpenDoc(doc.id);
  showToast('Документ инвентаризации создан', 'info');
}

function invOpenDoc(docId) {
  invCurrentDocId = docId;
  const doc = DB.documents.find(d => d.id === docId);
  if (!doc) return;

  document.getElementById('inv-doc-list-panel').classList.add('hidden');
  document.getElementById('inv-editor').classList.remove('hidden');

  document.getElementById('inv-doc-id').textContent = doc.id;
  document.getElementById('inv-doc-date').textContent = doc.date;
  const statusEl = document.getElementById('inv-doc-status');
  statusEl.textContent = doc.status;
  statusEl.className = 'status-badge ' + (doc.status === 'Проведён' ? 'committed' : 'draft');

  const isCommitted = doc.status === 'Проведён';
  document.getElementById('inv-commit').disabled = isCommitted;
  document.getElementById('inv-load-stock').disabled = isCommitted;
  document.querySelector('#inv-editor .add-line-form').style.opacity = isCommitted ? '0.5' : '1';

  invRenderLines();
}

function invLoadStock() {
  const doc = DB.documents.find(d => d.id === invCurrentDocId);
  if (!doc || doc.status === 'Проведён') return;

  // Удалить старые строки документа
  DB.documentLines = DB.documentLines.filter(l => l.documentId !== invCurrentDocId);

  const zone = document.getElementById('inv-zone-select').value;
  const stockItems = getStockForZone(zone);

  stockItems.forEach(item => {
    addDocumentLine(invCurrentDocId, item.productId, item.cellId, item.quantity, item.quantity);
  });

  invRenderLines();
  showToast(`Загружено ${stockItems.length} позиций`, 'info');
}

function invRenderLines() {
  const lines = DB.documentLines.filter(l => l.documentId === invCurrentDocId);
  const tbody = document.getElementById('inv-lines-body');
  const doc = DB.documents.find(d => d.id === invCurrentDocId);
  const isCommitted = doc && doc.status === 'Проведён';
  tbody.innerHTML = '';

  let diffCount = 0;

  lines.forEach((line, idx) => {
    const product = getProduct(line.productId);
    const cell = getCell(line.cellId);
    const delta = line.actualQty - line.expectedQty;
    if (delta !== 0) diffCount++;

    let deltaClass = 'delta-zero';
    let deltaText = '0';
    if (delta > 0) { deltaClass = 'delta-pos'; deltaText = '+' + delta; }
    if (delta < 0) { deltaClass = 'delta-neg'; deltaText = String(delta); }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td><code>${product ? product.sku : '—'}</code></td>
      <td>${product ? product.name : '—'}</td>
      <td><code>${cell ? cell.cellCode : '—'}</code></td>
      <td class="num-cell">${line.expectedQty}</td>
      <td class="num-cell">${isCommitted
        ? line.actualQty
        : `<input type="number" class="inline-input" value="${line.actualQty}" data-line-id="${line.lineId}" onchange="invUpdateActual(this)">`
      }</td>
      <td class="num-cell ${deltaClass}">${deltaText}</td>
    `;
    tbody.appendChild(tr);
  });

  // Итого
  if (lines.length > 0) {
    document.getElementById('inv-summary').classList.remove('hidden');
    document.getElementById('inv-diff-count').textContent = diffCount;
    document.getElementById('inv-total-count').textContent = lines.length;
  } else {
    document.getElementById('inv-summary').classList.add('hidden');
  }
}

function invUpdateActual(input) {
  const lineId = parseInt(input.dataset.lineId);
  const newVal = parseInt(input.value) || 0;
  const line = DB.documentLines.find(l => l.lineId === lineId);
  if (line) {
    line.actualQty = newVal;
    invRenderLines();
  }
}

function invCommit() {
  if (!invCurrentDocId) return;
  const lines = DB.documentLines.filter(l => l.documentId === invCurrentDocId);
  if (lines.length === 0) {
    showToast('Загрузите остатки', 'error');
    return;
  }
  if (commitDocument(invCurrentDocId)) {
    showToast('Инвентаризация завершена — остатки скорректированы', 'success');
    invOpenDoc(invCurrentDocId);
  }
}
