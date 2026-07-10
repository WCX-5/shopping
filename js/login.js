// ============ 预设用户数据 ============
const MOCK_USERS = [
  { username: 'admin', password: '123456', nickname: '管理员', role: 'admin' },
  { username: 'testuser', password: 'test123', nickname: '测试用户', role: 'user' }
];

// ============ 状态变量 ============
let isSubmitting = false;

// ============ 表单验证 ============
function validateUsername(username) {
  if (!username || username.trim() === '') {
    return '请输入用户名';
  }
  if (username.trim().length < 3) {
    return '用户名至少3个字符';
  }
  if (username.trim().length > 20) {
    return '用户名最多20个字符';
  }
  return '';
}

function validatePassword(password) {
  if (!password || password === '') {
    return '请输入密码';
  }
  if (password.length < 6) {
    return '密码至少6个字符';
  }
  if (password.length > 30) {
    return '密码最多30个字符';
  }
  return '';
}

function showError(fieldId, message) {
  const group = document.getElementById(fieldId + 'Group');
  const errorEl = document.getElementById(fieldId + 'Error');

  if (message) {
    group.classList.add('has-error');
    errorEl.textContent = message;
  } else {
    group.classList.remove('has-error');
    errorEl.textContent = '';
  }
}

function clearAllErrors() {
  ['username', 'password'].forEach(field => showError(field, ''));
}

// ============ 模拟登录请求 ============
function mockLoginRequest(username, password) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = MOCK_USERS.find(
        u => u.username === username.trim() && u.password === password
      );

      if (user) {
        resolve({
          username: user.username,
          nickname: user.nickname,
          role: user.role,
          token: 'mock_token_' + Date.now()
        });
      } else {
        reject(new Error('用户名或密码错误'));
      }
    }, 800);
  });
}

// ============ 处理登录提交 ============
async function handleLoginSubmit(e) {
  e.preventDefault();

  if (isSubmitting) return;

  const usernameEl = document.getElementById('username');
  const passwordEl = document.getElementById('password');
  const username = usernameEl.value.trim();
  const password = passwordEl.value;

  clearAllErrors();

  const usernameError = validateUsername(username);
  const passwordError = validatePassword(password);

  let hasError = false;
  if (usernameError) {
    showError('username', usernameError);
    hasError = true;
  }
  if (passwordError) {
    showError('password', passwordError);
    hasError = true;
  }

  if (hasError) return;

  isSubmitting = true;
  const submitBtn = document.getElementById('submitBtn');
  const btnText = document.getElementById('btnText');
  submitBtn.disabled = true;
  btnText.textContent = '登录中...';

  try {
    const userData = await mockLoginRequest(username, password);
    UserStore.setUser(userData);
    UserStore.updateNavUser();

    Utils.showToast(`欢迎回来，${userData.nickname || userData.username}！`, 'success');

    const params = new URLSearchParams(window.location.search);
    const redirect = params.get('redirect');

    setTimeout(() => {
      if (userData.role === 'admin') {
        window.location.href = 'admin.html';
      } else if (redirect === 'cart') {
        window.location.href = 'cart.html';
      } else if (redirect) {
        window.location.href = redirect;
      } else {
        window.location.href = 'index.html';
      }
    }, 1000);

  } catch (error) {
    isSubmitting = false;
    submitBtn.disabled = false;
    btnText.textContent = '登录';
    showError('password', error.message || '登录失败，请重试');
    Utils.showToast(error.message || '登录失败', 'error');
  }
}

// ============ 密码显示/隐藏切换 ============
function setupPasswordToggle() {
  const toggleBtn = document.getElementById('togglePassword');
  const passwordInput = document.getElementById('password');
  const icon = document.getElementById('passwordToggleIcon');

  if (toggleBtn && passwordInput) {
    toggleBtn.addEventListener('click', function() {
      const isPassword = passwordInput.type === 'password';
      passwordInput.type = isPassword ? 'text' : 'password';
      icon.textContent = isPassword ? '\u{1F441}\u{FE0F}\u{200D}\u{1F5E8}\u{FE0F}' : '\u{1F441}';
      toggleBtn.setAttribute('aria-label', isPassword ? '隐藏密码' : '显示密码');
    });
  }
}

// ============ 实时验证 ============
function setupRealTimeValidation() {
  const usernameEl = document.getElementById('username');
  const passwordEl = document.getElementById('password');

  let usernameTimeout;
  usernameEl.addEventListener('input', function() {
    clearTimeout(usernameTimeout);
    usernameTimeout = setTimeout(() => {
      const error = validateUsername(this.value.trim());
      showError('username', error);
    }, 300);
  });

  usernameEl.addEventListener('blur', function() {
    const error = validateUsername(this.value.trim());
    showError('username', error);
  });

  let passwordTimeout;
  passwordEl.addEventListener('input', function() {
    clearTimeout(passwordTimeout);
    passwordTimeout = setTimeout(() => {
      const error = validatePassword(this.value);
      showError('password', error);
    }, 300);
  });

  passwordEl.addEventListener('blur', function() {
    const error = validatePassword(this.value);
    showError('password', error);
  });
}

// ============ 页面初始化 ============
document.addEventListener('DOMContentLoaded', function() {
  initCommon('login');

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLoginSubmit);
  }

  setupPasswordToggle();
  setupRealTimeValidation();

  const params = new URLSearchParams(window.location.search);
  if (params.get('redirect') === 'cart') {
    Utils.showToast('请先登录后再结算', 'info');
  }
});
