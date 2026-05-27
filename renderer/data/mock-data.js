// ============================================================
// МОКОВЫЕ ДАННЫЕ — Схема 3NF (in-memory)
// ============================================================

const DB = {
  // ── Сотрудники ──
  employees: [
    { id: 1, role: 'Администратор', fullName: 'Петров Алексей Иванович', login: 'admin', password: 'admin' },
    { id: 2, role: 'Кладовщик', fullName: 'Иванова Мария Сергеевна', login: 'ivanova', password: '1234' },
    { id: 3, role: 'Менеджер', fullName: 'Сидоров Дмитрий Павлович', login: 'sidorov', password: '1234' }
  ],

  // ── Товары ──
  products: [
    { id: 1,  category: 'Крепёж',        sku: 'ART-00101', name: 'Болт М8×40',           unit: 'шт' },
    { id: 2,  category: 'Крепёж',        sku: 'ART-00102', name: 'Гайка М8',              unit: 'шт' },
    { id: 3,  category: 'Крепёж',        sku: 'ART-00103', name: 'Шайба М8',              unit: 'шт' },
    { id: 4,  category: 'Крепёж',        sku: 'ART-00104', name: 'Винт М6×30',            unit: 'шт' },
    { id: 5,  category: 'Инструмент',    sku: 'ART-00201', name: 'Дрель аккумуляторная',  unit: 'шт' },
    { id: 6,  category: 'Инструмент',    sku: 'ART-00202', name: 'Шуруповёрт 18В',        unit: 'шт' },
    { id: 7,  category: 'Электрика',     sku: 'ART-00301', name: 'Кабель ВВГнг 3×2.5',    unit: 'м' },
    { id: 8,  category: 'Электрика',     sku: 'ART-00302', name: 'Автомат 16А',            unit: 'шт' },
    { id: 9,  category: 'Сантехника',    sku: 'ART-00401', name: 'Труба ППР 25мм',         unit: 'м' },
    { id: 10, category: 'Сантехника',    sku: 'ART-00402', name: 'Кран шаровой 1/2"',      unit: 'шт' },
    { id: 11, category: 'Расходники',    sku: 'ART-00501', name: 'Перчатки рабочие',       unit: 'пар' },
    { id: 12, category: 'Расходники',    sku: 'ART-00502', name: 'Скотч упаковочный',      unit: 'шт' }
  ],

  // ── Ячейки хранения ──
  storageCells: [
    { id: 1,  cellCode: 'A-01-01', zone: 'A' },
    { id: 2,  cellCode: 'A-01-02', zone: 'A' },
    { id: 3,  cellCode: 'A-01-03', zone: 'A' },
    { id: 4,  cellCode: 'A-02-01', zone: 'A' },
    { id: 5,  cellCode: 'B-01-01', zone: 'B' },
    { id: 6,  cellCode: 'B-01-02', zone: 'B' },
    { id: 7,  cellCode: 'B-02-01', zone: 'B' },
    { id: 8,  cellCode: 'C-01-01', zone: 'C' },
    { id: 9,  cellCode: 'C-01-02', zone: 'C' },
    { id: 10, cellCode: 'C-02-01', zone: 'C' }
  ],

  // ── Остатки (Stock) ──
  stock: [
    { productId: 1,  cellId: 1,  quantity: 500 },
    { productId: 2,  cellId: 1,  quantity: 320 },
    { productId: 3,  cellId: 2,  quantity: 150 },
    { productId: 4,  cellId: 3,  quantity: 240 },
    { productId: 5,  cellId: 5,  quantity: 12 },
    { productId: 6,  cellId: 5,  quantity: 8 },
    { productId: 7,  cellId: 6,  quantity: 450 },
    { productId: 8,  cellId: 7,  quantity: 36 },
    { productId: 9,  cellId: 8,  quantity: 200 },
    { productId: 10, cellId: 8,  quantity: 45 },
    { productId: 11, cellId: 9,  quantity: 100 },
    { productId: 12, cellId: 10, quantity: 60 }
  ],

  // ── Документы ──
  documents: [
    { id: 1, operationType: 'Приёмка',    employeeId: 2, date: '2026-05-10', status: 'Проведён' },
    { id: 2, operationType: 'Отгрузка',   employeeId: 2, date: '2026-05-11', status: 'Проведён' },
    { id: 3, operationType: 'Приёмка',     employeeId: 2, date: '2026-05-12', status: 'Черновик' }
  ],

  // ── Строки документов ──
  documentLines: [
    { lineId: 1, documentId: 1, productId: 1, cellId: 1, actualQty: 200, expectedQty: 200 },
    { lineId: 2, documentId: 1, productId: 2, cellId: 1, actualQty: 100, expectedQty: 100 },
    { lineId: 3, documentId: 2, productId: 5, cellId: 5, actualQty: 3,   expectedQty: 5 },
    { lineId: 4, documentId: 3, productId: 7, cellId: 6, actualQty: 50,  expectedQty: 50 }
  ],

  _nextDocId: 4,
  _nextLineId: 5
};

// ============================================================
// ХЕЛПЕРЫ
// ============================================================

function getProduct(id) {
  return DB.products.find(p => p.id === id);
}

function getCell(id) {
  return DB.storageCells.find(c => c.id === id);
}

function getEmployee(id) {
  return DB.employees.find(e => e.id === id);
}

function findProductBySku(sku) {
  return DB.products.find(p => p.sku.toLowerCase() === sku.toLowerCase());
}

function getStockView() {
  return DB.stock.map(s => {
    const product = getProduct(s.productId);
    const cell = getCell(s.cellId);
    return {
      productId: s.productId,
      cellId: s.cellId,
      sku: product ? product.sku : '—',
      name: product ? product.name : '—',
      category: product ? product.category : '—',
      unit: product ? product.unit : '—',
      cellCode: cell ? cell.cellCode : '—',
      zone: cell ? cell.zone : '—',
      quantity: s.quantity
    };
  });
}

function searchStock(query, filterType) {
  const q = query.toLowerCase().trim();
  if (!q) return getStockView();
  return getStockView().filter(item => {
    switch (filterType) {
      case 'name': return item.name.toLowerCase().includes(q);
      case 'sku': return item.sku.toLowerCase().includes(q);
      case 'cell': return item.cellCode.toLowerCase().includes(q);
      default: return true;
    }
  });
}

function createDocument(type, employeeId) {
  const doc = {
    id: DB._nextDocId++,
    operationType: type,
    employeeId: employeeId,
    date: new Date().toISOString().slice(0, 10),
    status: 'Черновик'
  };
  DB.documents.push(doc);
  return doc;
}

function addDocumentLine(documentId, productId, cellId, actualQty, expectedQty) {
  const line = {
    lineId: DB._nextLineId++,
    documentId,
    productId,
    cellId,
    actualQty: actualQty || 0,
    expectedQty: expectedQty || 0
  };
  DB.documentLines.push(line);
  return line;
}

function commitDocument(docId) {
  const doc = DB.documents.find(d => d.id === docId);
  if (!doc || doc.status === 'Проведён') return false;

  const lines = DB.documentLines.filter(l => l.documentId === docId);

  lines.forEach(line => {
    let stockItem = DB.stock.find(s => s.productId === line.productId && s.cellId === line.cellId);

    if (doc.operationType === 'Приёмка') {
      if (stockItem) {
        stockItem.quantity += line.actualQty;
      } else {
        DB.stock.push({ productId: line.productId, cellId: line.cellId, quantity: line.actualQty });
      }
    } else if (doc.operationType === 'Отгрузка') {
      if (stockItem) {
        stockItem.quantity = Math.max(0, stockItem.quantity - line.actualQty);
      }
    } else if (doc.operationType === 'Инвентаризация') {
      if (stockItem) {
        stockItem.quantity = line.actualQty;
      }
    }
  });

  doc.status = 'Проведён';
  return true;
}

function getStockForZone(zone) {
  return DB.stock
    .map(s => {
      const cell = getCell(s.cellId);
      if (!cell) return null;
      if (zone && zone !== 'all' && cell.zone !== zone) return null;
      const product = getProduct(s.productId);
      return {
        productId: s.productId,
        cellId: s.cellId,
        sku: product ? product.sku : '—',
        name: product ? product.name : '—',
        cellCode: cell.cellCode,
        quantity: s.quantity
      };
    })
    .filter(Boolean);
}
