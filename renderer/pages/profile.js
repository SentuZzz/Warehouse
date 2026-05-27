// ============================================================
// Профиль пользователя (profile.js)
// ============================================================

function initProfile() {
  document.getElementById('profile-save').addEventListener('click', profileSave);
}

function refreshProfilePage() {
  const user = window.currentUser;
  if (!user) return;

  document.getElementById('profile-fullname').value = user.fullName;
  document.getElementById('profile-login').value = user.login;
  document.getElementById('profile-role').value = user.role;
  document.getElementById('profile-password').value = '';
}

function profileSave() {
  const user = window.currentUser;
  if (!user) return;

  const newName = document.getElementById('profile-fullname').value.trim();
  const newLogin = document.getElementById('profile-login').value.trim();
  const newPassword = document.getElementById('profile-password').value.trim();

  if (!newName || !newLogin) {
    showToast('ФИО и логин не могут быть пустыми', 'error');
    return;
  }

  // Проверить уникальность логина
  const duplicate = DB.employees.find(e => e.login === newLogin && e.id !== user.id);
  if (duplicate) {
    showToast('Этот логин уже занят', 'error');
    return;
  }

  // Обновить данные в моковой БД
  const emp = DB.employees.find(e => e.id === user.id);
  if (emp) {
    emp.fullName = newName;
    emp.login = newLogin;
    if (newPassword) {
      emp.password = newPassword;
    }

    // Обновить данные сессии
    window.currentUser = emp;
    document.getElementById('user-name').textContent = emp.fullName;
  }

  showToast('Профиль обновлён', 'success');
}
