// ============================================================
// Главный модуль (app.js) — роутинг, роли и инициализация
// ============================================================

// ── Карта доступа по ролям ──
const ROLE_PERMISSIONS = {
  'Администратор': ['dashboard', 'receiving', 'shipping', 'inventory', 'users', 'profile'],
  'Кладовщик':     ['dashboard', 'receiving', 'shipping', 'profile'],
  'Менеджер':      ['dashboard', 'receiving', 'profile']
};

// ── Обновить видимость пунктов меню по роли ──
function applyRolePermissions() {
  const user = window.currentUser;
  if (!user) return;

  const allowed = ROLE_PERMISSIONS[user.role] || ['dashboard', 'profile'];

  document.querySelectorAll('.nav-item').forEach(item => {
    const page = item.dataset.page;
    if (allowed.includes(page)) {
      item.style.display = '';
    } else {
      item.style.display = 'none';
    }
  });
}

// ── Навигация ──
function navigateTo(pageName) {
  // Проверка доступа
  const user = window.currentUser;
  if (user) {
    const allowed = ROLE_PERMISSIONS[user.role] || ['dashboard', 'profile'];
    if (!allowed.includes(pageName)) {
      showToast('Нет доступа к этому разделу', 'error');
      return;
    }
  }

  // Скрыть все страницы
  document.querySelectorAll('.page').forEach(p => {
    p.classList.remove('active');
    p.classList.add('hidden');
  });

  // Показать целевую
  const target = document.getElementById('page-' + pageName);
  if (target) {
    target.classList.remove('hidden');
    target.classList.add('active');
  }

  // Обновить подсветку навигации
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === pageName);
  });

  // Обновить содержимое страницы
  switch (pageName) {
    case 'dashboard':
      renderStockTable();
      break;
    case 'receiving':
      refreshReceivingPage();
      break;
    case 'shipping':
      refreshShippingPage();
      break;
    case 'inventory':
      refreshInventoryPage();
      break;
    case 'profile':
      refreshProfilePage();
      break;
    case 'users':
      refreshUsersPage();
      break;
  }

  // Отрисовать Lucide-иконки в динамическом контенте
  refreshIcons();
}

// ── Хелперы для заполнения селектов ──
function populateProductSelect(selectId) {
  const select = document.getElementById(selectId);
  select.innerHTML = '<option value="">— Выбрать товар —</option>';
  DB.products.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = `${p.sku} — ${p.name}`;
    select.appendChild(opt);
  });
}

function populateCellSelect(selectId) {
  const select = document.getElementById(selectId);
  select.innerHTML = '<option value="">— Выбрать ячейку —</option>';
  DB.storageCells.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = `${c.cellCode} (${c.zone})`;
    select.appendChild(opt);
  });
}

// ── Обновление иконок после динамического рендера ──
function refreshIcons() {
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

// ── Toast-уведомления ──
function showToast(message, type) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = 'toast ' + (type || 'info');
  toast.classList.remove('hidden');

  setTimeout(() => {
    toast.classList.add('hidden');
  }, 2500);
}

// ── Инициализация при загрузке ──
document.addEventListener('DOMContentLoaded', () => {
  // Инициализация модулей
  initLogin();
  initDashboard();
  initReceiving();
  initShipping();
  initInventory();
  initProfile();
  initUsers();

  // Навигация по боковой панели
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(item.dataset.page);
    });
  });

  // Клик по аватару/имени → профиль
  document.getElementById('user-info-btn').addEventListener('click', () => {
    navigateTo('profile');
  });

  // Кнопка выхода
  document.getElementById('logout-btn').addEventListener('click', onLogout);
});
