// ============================================================
// Приёмка (receiving.js)
// ============================================================

let recvCurrentDocId = null;

function initReceiving() {
  document.getElementById('recv-new-doc').addEventListener('click', recvCreateNew);
  document.getElementById('recv-add-line').addEventListener('click', recvAddLine);
  document.getElementById('recv-back').addEventListener('click', recvShowList);
  document.getElementById('recv-commit').addEventListener('click', recvCommit);
}

function refreshReceivingPage() {
  recvShowList();
}

function recvShowList() {
  recvCurrentDocId = null;
  document.getElementById('recv-editor').classList.add('hidden');
  document.getElementById('recv-doc-list-panel').classList.remove('hidden');

  const docs = DB.documents.filter(d => d.operationType === 'Приёмка');
  const tbody = document.getElementById('recv-doc-list');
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
      <td><button class="btn btn-primary" onclick="recvOpenDoc(${doc.id})" ${doc.status === 'Проведён' ? '' : ''}>Открыть</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function recvCreateNew() {
  if (!window.currentUser) return;
  const doc = createDocument('Приёмка', window.currentUser.id);
  recvOpenDoc(doc.id);
  showToast('Документ приёмки создан', 'info');
}

function recvOpenDoc(docId) {
  recvCurrentDocId = docId;
  const doc = DB.documents.find(d => d.id === docId);
  if (!doc) return;

  document.getElementById('recv-doc-list-panel').classList.add('hidden');
  document.getElementById('recv-editor').classList.remove('hidden');

  document.getElementById('recv-doc-id').textContent = doc.id;
  document.getElementById('recv-doc-date').textContent = doc.date;
  const statusEl = document.getElementById('recv-doc-status');
  statusEl.textContent = doc.status;
  statusEl.className = 'status-badge ' + (doc.status === 'Проведён' ? 'committed' : 'draft');

  // Заполнить селекты
  populateProductSelect('recv-product-select');
  populateCellSelect('recv-cell-select');

  // Показать/скрыть кнопки для проведённого документа
  const isCommitted = doc.status === 'Проведён';
  document.getElementById('recv-commit').disabled = isCommitted;
  document.getElementById('recv-add-line').disabled = isCommitted;
  document.querySelector('#recv-editor .add-line-form').style.opacity = isCommitted ? '0.5' : '1';

  recvRenderLines();
}

function recvAddLine() {
  const doc = DB.documents.find(d => d.id === recvCurrentDocId);
  if (!doc || doc.status === 'Проведён') return;

  const productId = parseInt(document.getElementById('recv-product-select').value);
  const cellId = parseInt(document.getElementById('recv-cell-select').value);
  const qty = parseInt(document.getElementById('recv-qty').value);

  if (!productId || !cellId || !qty || qty <= 0) {
    showToast('Заполните все поля', 'error');
    return;
  }

  addDocumentLine(recvCurrentDocId, productId, cellId, qty, qty);
  recvRenderLines();
  document.getElementById('recv-qty').value = '1';
  showToast('Позиция добавлена', 'success');
}

function recvRenderLines() {
  const lines = DB.documentLines.filter(l => l.documentId === recvCurrentDocId);
  const tbody = document.getElementById('recv-lines-body');
  const doc = DB.documents.find(d => d.id === recvCurrentDocId);
  const isCommitted = doc && doc.status === 'Проведён';
  tbody.innerHTML = '';

  lines.forEach((line, idx) => {
    const product = getProduct(line.productId);
    const cell = getCell(line.cellId);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td><code>${product ? product.sku : '—'}</code></td>
      <td>${product ? product.name : '—'}</td>
      <td><code>${cell ? cell.cellCode : '—'}</code></td>
      <td class="num-cell">${line.actualQty}</td>
      <td>${isCommitted ? '' : `<button class="btn btn-danger" onclick="recvRemoveLine(${line.lineId})"><i data-lucide="x" class="icon-btn"></i></button>`}</td>
    `;
    tbody.appendChild(tr);
  });

  refreshIcons();
}

function recvRemoveLine(lineId) {
  const idx = DB.documentLines.findIndex(l => l.lineId === lineId);
  if (idx !== -1) {
    DB.documentLines.splice(idx, 1);
    recvRenderLines();
  }
}

function recvCommit() {
  if (!recvCurrentDocId) return;
  const lines = DB.documentLines.filter(l => l.documentId === recvCurrentDocId);
  if (lines.length === 0) {
    showToast('Добавьте хотя бы одну позицию', 'error');
    return;
  }
  if (commitDocument(recvCurrentDocId)) {
    showToast('Документ проведён — остатки обновлены', 'success');
    recvOpenDoc(recvCurrentDocId);
  }
}
