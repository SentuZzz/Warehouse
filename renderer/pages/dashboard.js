// ============================================================
// Дашборд — Остатки и поиск (dashboard.js)
// ============================================================

function initDashboard() {
  const searchInput = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-btn');

  searchBtn.addEventListener('click', () => renderStockTable());
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') renderStockTable();
  });

  renderStockTable();
}

function renderStockTable() {
  const query = document.getElementById('search-input').value;
  const filterRadio = document.querySelector('input[name="search-filter"]:checked');
  const filterType = filterRadio ? filterRadio.value : 'name';

  const results = searchStock(query, filterType);
  const tbody = document.getElementById('stock-table-body');
  tbody.innerHTML = '';

  results.forEach((item, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td><code>${item.sku}</code></td>
      <td>${item.name}</td>
      <td>${item.category}</td>
      <td>${item.unit}</td>
      <td><code>${item.cellCode}</code></td>
      <td>${item.zone}</td>
      <td class="num-cell">${item.quantity}</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('stock-count').textContent = `Показано: ${results.length}`;
}
