// ============================================================
// Управление пользователями — только Администратор (users.js)
// ============================================================

function initUsers() {
  document.getElementById('users-add-btn').addEventListener('click', usersShowAddForm);
  document.getElementById('users-edit-cancel').addEventListener('click', usersHideEditor);
  document.getElementById('users-edit-save').addEventListener('click', usersSaveForm);
}

function refreshUsersPage() {
  usersHideEditor();
  usersRenderTable();
}

function usersRenderTable() {
  const tbody = document.getElementById('users-table-body');
  tbody.innerHTML = '';

  DB.employees.forEach(emp => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${emp.id}</td>
      <td>${emp.fullName}</td>
      <td><code>${emp.login}</code></td>
      <td>${emp.role}</td>
      <td>
        <button class="btn btn-primary" onclick="usersEditRow(${emp.id})" style="margin-right:4px">
          <i data-lucide="pencil" class="icon-btn"></i> Изменить
        </button>
        <button class="btn btn-danger" onclick="usersDeleteRow(${emp.id})">
          <i data-lucide="trash-2" class="icon-btn"></i> Удалить
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  refreshIcons();
}

function usersShowAddForm() {
  document.getElementById('users-editor').classList.remove('hidden');
  document.getElementById('users-editor-title').textContent = 'Новый пользователь';
  document.getElementById('users-edit-id').value = '';
  document.getElementById('users-edit-name').value = '';
  document.getElementById('users-edit-login').value = '';
  document.getElementById('users-edit-password').value = '';
  document.getElementById('users-edit-role').value = 'Кладовщик';
  refreshIcons();
}

function usersEditRow(empId) {
  const emp = DB.employees.find(e => e.id === empId);
  if (!emp) return;

  document.getElementById('users-editor').classList.remove('hidden');
  document.getElementById('users-editor-title').textContent = 'Редактирование пользователя';
  document.getElementById('users-edit-id').value = emp.id;
  document.getElementById('users-edit-name').value = emp.fullName;
  document.getElementById('users-edit-login').value = emp.login;
  document.getElementById('users-edit-password').value = emp.password;
  document.getElementById('users-edit-role').value = emp.role;
  refreshIcons();
}

function usersHideEditor() {
  document.getElementById('users-editor').classList.add('hidden');
}

function usersSaveForm() {
  const idStr = document.getElementById('users-edit-id').value;
  const name = document.getElementById('users-edit-name').value.trim();
  const login = document.getElementById('users-edit-login').value.trim();
  const password = document.getElementById('users-edit-password').value.trim();
  const role = document.getElementById('users-edit-role').value;

  if (!name || !login || !password) {
    showToast('Заполните все поля', 'error');
    return;
  }

  if (idStr) {
    // Редактирование
    const empId = parseInt(idStr);
    const emp = DB.employees.find(e => e.id === empId);
    if (emp) {
      // Проверить уникальность логина
      const dup = DB.employees.find(e => e.login === login && e.id !== empId);
      if (dup) {
        showToast('Этот логин уже занят', 'error');
        return;
      }
      emp.fullName = name;
      emp.login = login;
      emp.password = password;
      emp.role = role;

      // Если редактируем текущего пользователя — обновить сессию
      if (window.currentUser && window.currentUser.id === empId) {
        window.currentUser = emp;
        document.getElementById('user-name').textContent = emp.fullName;
        document.getElementById('user-role').textContent = emp.role;
      }

      showToast('Пользователь обновлён', 'success');
    }
  } else {
    // Новый пользователь
    const dup = DB.employees.find(e => e.login === login);
    if (dup) {
      showToast('Этот логин уже занят', 'error');
      return;
    }
    const maxId = Math.max(...DB.employees.map(e => e.id), 0);
    DB.employees.push({
      id: maxId + 1,
      role: role,
      fullName: name,
      login: login,
      password: password
    });
    showToast('Пользователь добавлен', 'success');
  }

  usersHideEditor();
  usersRenderTable();
}

function usersDeleteRow(empId) {
  // Нельзя удалить самого себя
  if (window.currentUser && window.currentUser.id === empId) {
    showToast('Нельзя удалить самого себя', 'error');
    return;
  }

  const idx = DB.employees.findIndex(e => e.id === empId);
  if (idx !== -1) {
    DB.employees.splice(idx, 1);
    showToast('Пользователь удалён', 'info');
    usersRenderTable();
  }
}
