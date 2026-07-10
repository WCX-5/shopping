// ============ 购物车状态管理 ============
const CartStore = {
  STORAGE_KEY: 'ecommerce_cart',

  getCart() {
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveCart(cart) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(cart));
  },

  addItem(product, quantity = 1) {
    const cart = this.getCart();
    const existingIndex = cart.findIndex(item => item.id === product.id);

    if (existingIndex >= 0) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        categoryName: product.categoryName,
        quantity: quantity,
        selected: true
      });
    }

    this.saveCart(cart);
    this.updateBadge();
    return cart;
  },

  updateQuantity(productId, quantity) {
    const cart = this.getCart();
    const item = cart.find(item => item.id === productId);
    if (item) {
      if (quantity <= 0) {
        return this.removeItem(productId);
      }
      item.quantity = quantity;
      this.saveCart(cart);
    }
    return cart;
  },

  removeItem(productId) {
    let cart = this.getCart();
    cart = cart.filter(item => item.id !== productId);
    this.saveCart(cart);
    this.updateBadge();
    return cart;
  },

  clearCart() {
    this.saveCart([]);
    this.updateBadge();
  },

  toggleSelect(productId) {
    const cart = this.getCart();
    const item = cart.find(item => item.id === productId);
    if (item) {
      item.selected = !item.selected;
      this.saveCart(cart);
    }
    return cart;
  },

  selectAll(selected) {
    const cart = this.getCart();
    cart.forEach(item => {
      item.selected = selected;
    });
    this.saveCart(cart);
    return cart;
  },

  getSelectedItems() {
    return this.getCart().filter(item => item.selected);
  },

  getTotalCount() {
    return this.getCart().reduce((sum, item) => sum + item.quantity, 0);
  },

  updateBadge() {
    const badge = document.querySelector('.nav-cart-badge');
    if (badge) {
      const count = this.getTotalCount();
      if (count > 0) {
        badge.textContent = count > 99 ? '99+' : count;
        badge.style.display = 'flex';
      } else {
        badge.style.display = 'none';
      }
    }
  }
};

// ============ 用户状态管理 ============
const UserStore = {
  STORAGE_KEY: 'ecommerce_user',

  getUser() {
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  },

  setUser(user) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
    this.updateNavUser();
  },

  logout() {
    localStorage.removeItem(this.STORAGE_KEY);
    this.updateNavUser();
  },

  isLoggedIn() {
    return !!this.getUser();
  },

  updateNavUser() {
    const userEl = document.querySelector('.nav-user');
    const loginEl = document.querySelector('.nav-login-link');
    const adminEl = document.querySelector('.nav-admin-link');
    const user = this.getUser();

    if (user) {
      if (userEl) {
        userEl.style.display = 'flex';
        const textEl = userEl.querySelector('.nav-user-text');
        if (textEl) textEl.textContent = user.nickname || user.username;
      }
      if (loginEl) loginEl.style.display = 'none';
      if (adminEl) {
        adminEl.style.display = user.role === 'admin' ? 'inline-flex' : 'none';
      }
    } else {
      if (userEl) userEl.style.display = 'none';
      if (loginEl) loginEl.style.display = 'inline-flex';
      if (adminEl) adminEl.style.display = 'none';
    }
  }
};

// ============ 数据加载 ============
const DataLoader = {
  async loadJSON(file) {
    try {
      const response = await fetch(file);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`加载数据失败: ${file}`, error);
      return [];
    }
  },

  async loadProducts() {
    return await this.loadJSON('data/products.json');
  },

  async loadCategories() {
    return await this.loadJSON('data/categories.json');
  },

  async loadUsers() {
    return await this.loadJSON('data/users.json');
  }
};

// ============ 工具函数 ============
const Utils = {
  formatPrice(price) {
    return '¥' + Number(price).toFixed(2);
  },

  formatNumber(num) {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + '万';
    }
    return num.toString();
  },

  showToast(message, type = 'info', duration = 2000) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 10);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  setActiveNav(pageId) {
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
      if (link.dataset.page === pageId) {
        link.classList.add('active');
      }
    });
  }
};

// ============ 公共初始化 ============
function initCommon(pageId) {
  Utils.setActiveNav(pageId);
  CartStore.updateBadge();
  UserStore.updateNavUser();

  const userEl = document.querySelector('.nav-user');
  if (userEl) {
    userEl.addEventListener('click', function() {
      if (confirm('确定要退出登录吗？')) {
        UserStore.logout();
        Utils.showToast('已退出登录', 'success');
      }
    });
  }
}
