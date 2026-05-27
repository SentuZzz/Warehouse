// ============================================================
// Авторизация (login.js)
// ============================================================

function initLogin() {
  const form = document.getElementById('login-form');
  const loginInput = document.getElementById('login-input');
  const passwordInput = document.getElementById('password-input');
  const errorDiv = document.getElementById('login-error');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const login = loginInput.value.trim();
    const password = passwordInput.value.trim();

    const user = DB.employees.find(
      emp => emp.login === login && emp.password === password
    );

    if (user) {
      errorDiv.classList.add('hidden');
      loginInput.value = '';
      passwordInput.value = '';
      onLoginSuccess(user);
    } else {
      errorDiv.classList.remove('hidden');
      passwordInput.value = '';
      passwordInput.focus();
    }
  });
}

function onLoginSuccess(user) {
  window.currentUser = user;

  document.getElementById('user-name').textContent = user.fullName;
  document.getElementById('user-role').textContent = user.role;

  document.getElementById('login-screen').classList.remove('active');
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');

  applyRolePermissions();
  navigateTo('dashboard');
}

function onLogout() {
  window.currentUser = null;

  document.getElementById('app-shell').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
  document.getElementById('login-screen').classList.add('active');
  document.getElementById('login-input').focus();
}
