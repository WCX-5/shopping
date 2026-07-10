// ============ 全局数据 ============
let products = [];
let users = [];
let categories = [];
let orders = [];

// ============ 页面初始化 ============
document.addEventListener('DOMContentLoaded', async function() {
  const user = UserStore.getUser();
  if (!user || user.role !== 'admin') {
    window.location.href = 'login.html';
    return;
  }

  document.getElementById('userName').textContent = user.nickname || user.username;

  await loadData();
  initNavigation();
  renderDashboard();
  renderProducts();
  renderOrders();
  renderUsers();
  renderCategories();
});

// ============ 加载数据 ============
async function loadData() {
  products = await DataLoader.loadProducts();
  users = await DataLoader.loadUsers();
  categories = await DataLoader.loadCategories();
  
  orders = generateMockOrders();
}

function generateMockOrders() {
  const statuses = ['pending', 'paid', 'shipped', 'completed'];
  const userIds = users.map(u => u.id);
  
  return Array.from({ length: 20 }, (_, i) => ({
    id: 'ORD' + String(20260601 + i).padStart(8, '0'),
    userId: userIds[Math.floor(Math.random() * userIds.length)],
    userName: users.find(u => u.id === userIds[Math.floor(Math.random() * userIds.length)])?.username || 'unknown',
    itemCount: Math.floor(Math.random() * 5) + 1,
    totalAmount: (Math.random() * 2000 + 50).toFixed(2),
    status: statuses[Math.floor(Math.random() * statuses.length)],
    createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  }));
}

// ============ 导航切换 ============
function initNavigation() {
  document.querySelectorAll('.admin-nav-item').forEach(item => {
    item.addEventListener('click', function() {
      document.querySelectorAll('.admin-nav-item').forEach(i => i.classList.remove('active'));
      this.classList.add('active');
      
      const menu = this.dataset.menu;
      document.querySelectorAll('.content-panel').forEach(panel => panel.classList.add('hidden'));
      document.getElementById(menu + '-panel').classList.remove('hidden');
      
      document.getElementById('pageTitle').textContent = getPageTitle(menu);
    });
  });
}

function getPageTitle(menu) {
  const titles = {
    dashboard: '数据概览',
    products: '商品管理',
    orders: '订单管理',
    users: '用户管理',
    categories: '分类管理'
  };
  return titles[menu] || '数据概览';
}

// ============ 渲染数据概览 ============
function renderDashboard() {
  const totalProducts = products.length;
  const totalOrders = orders.length;
  const totalUsers = users.length;
  const totalRevenue = orders.reduce((sum, o) => sum + parseFloat(o.totalAmount), 0);

  document.getElementById('statProducts').textContent = totalProducts;
  document.getElementById('statOrders').textContent = totalOrders;
  document.getElementById('statUsers').textContent = totalUsers;
  document.getElementById('statRevenue').textContent = '¥' + totalRevenue.toFixed(2);

  renderCategoryChart();
  renderTopProducts();
}

function renderCategoryChart() {
  const categoryMap = {};
  products.forEach(p => {
    if (!categoryMap[p.category]) {
      categoryMap[p.category] = 0;
    }
    categoryMap[p.category]++;
  });

  const sorted = Object.entries(categoryMap)
    .map(([id, count]) => ({
      id,
      name: categories.find(c => c.id === id)?.name || id,
      count,
      percentage: (count / products.length * 100).toFixed(1)
    }))
    .sort((a, b) => b.count - a.count);

  const colors = ['#FF6B35', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#6366F1'];
  
  document.getElementById('categoryChart').innerHTML = sorted.map((cat, i) => `
    <div class="category-bar-item">
      <span class="category-bar-label">${cat.name}</span>
      <div class="category-bar-wrapper">
        <div class="category-bar" style="width:${cat.percentage}%;background:${colors[i % colors.length]}">
          <span>${cat.count}(${cat.percentage}%)</span>
        </div>
      </div>
    </div>
  `).join('');
}

function renderTopProducts() {
  const top5 = [...products]
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5);

  document.getElementById('topProducts').innerHTML = top5.map((p, i) => `
    <div class="top-product-item">
      <span class="top-product-rank ${i < 3 ? 'top' + (i + 1) : ''}">${i + 1}</span>
      <div class="top-product-info">
        <div class="top-product-name">${p.name}</div>
        <div class="top-product-sales">销量: ${p.sales}</div>
      </div>
      <div class="top-product-price">¥${p.price}</div>
    </div>
  `).join('');
}

// ============ 商品管理 ============
function renderProducts() {
  const tbody = document.getElementById('productsTableBody');
  tbody.innerHTML = products.map(p => `
    <tr>
      <td><img src="${p.image}" alt="${p.name}"></td>
      <td><strong>${p.name}</strong></td>
      <td>${p.categoryName}</td>
      <td>¥${p.price}</td>
      <td>${p.stock}</td>
      <td>${p.sales}</td>
      <td>
        <button class="btn-action btn-edit" onclick="editProduct('${p.id}')">编辑</button>
        <button class="btn-action btn-delete" onclick="deleteProduct('${p.id}')">删除</button>
      </td>
    </tr>
  `).join('');
}

function searchProducts() {
  const keyword = document.getElementById('productSearch').value.toLowerCase();
  const filtered = products.filter(p => p.name.toLowerCase().includes(keyword));
  
  const tbody = document.getElementById('productsTableBody');
  tbody.innerHTML = filtered.map(p => `
    <tr>
      <td><img src="${p.image}" alt="${p.name}"></td>
      <td><strong>${p.name}</strong></td>
      <td>${p.categoryName}</td>
      <td>¥${p.price}</td>
      <td>${p.stock}</td>
      <td>${p.sales}</td>
      <td>
        <button class="btn-action btn-edit" onclick="editProduct('${p.id}')">编辑</button>
        <button class="btn-action btn-delete" onclick="deleteProduct('${p.id}')">删除</button>
      </td>
    </tr>
  `).join('');
}

function showAddProductModal() {
  document.getElementById('addProductForm').reset();
  populateCategorySelect();
  document.getElementById('addProductModal').style.display = 'flex';
}

function populateCategorySelect() {
  const select = document.getElementById('productCategory');
  select.innerHTML = categories.filter(c => c.id !== 'all').map(c => `
    <option value="${c.id}">${c.name}</option>
  `).join('');
}

function submitAddProduct(event) {
  event.preventDefault();
  
  const newProduct = {
    id: 'p' + String(Date.now()).slice(-3),
    name: document.getElementById('productName').value,
    description: document.getElementById('productDesc').value,
    price: parseFloat(document.getElementById('productPrice').value),
    originalPrice: parseFloat(document.getElementById('productOriginalPrice').value),
    category: document.getElementById('productCategory').value,
    categoryName: categories.find(c => c.id === document.getElementById('productCategory').value)?.name || '',
    stock: parseInt(document.getElementById('productStock').value),
    image: document.getElementById('productImage').value || 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600&h=600&fit=crop',
    sales: 0,
    rating: 0,
    isRecommended: false,
    createdAt: new Date().toISOString().split('T')[0]
  };

  products.push(newProduct);
  saveProducts();
  closeModal('addProductModal');
  renderProducts();
  renderDashboard();
  Utils.showToast('商品添加成功', 'success');
}

function editProduct(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  document.getElementById('productName').value = product.name;
  document.getElementById('productDesc').value = product.description;
  document.getElementById('productPrice').value = product.price;
  document.getElementById('productOriginalPrice').value = product.originalPrice;
  document.getElementById('productCategory').value = product.category;
  document.getElementById('productStock').value = product.stock;
  document.getElementById('productImage').value = product.image;
  
  populateCategorySelect();
  document.getElementById('addProductModal').style.display = 'flex';
}

function deleteProduct(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  if (confirm(`确定要删除商品 "${product.name}" 吗？`)) {
    products = products.filter(p => p.id !== productId);
    saveProducts();
    renderProducts();
    renderDashboard();
    Utils.showToast('商品删除成功', 'success');
  }
}

function saveProducts() {
  localStorage.setItem('admin_products', JSON.stringify(products));
}

// ============ 订单管理 ============
function renderOrders() {
  const tbody = document.getElementById('ordersTableBody');
  tbody.innerHTML = orders.map(order => `
    <tr>
      <td><strong>${order.id}</strong></td>
      <td>${order.userName}</td>
      <td>${order.itemCount}件</td>
      <td>¥${order.totalAmount}</td>
      <td><span class="status-badge status-${order.status}">${getStatusText(order.status)}</span></td>
      <td>${order.createdAt}</td>
      <td>
        <button class="btn-action btn-view" onclick="viewOrder('${order.id}')">查看</button>
        <button class="btn-action btn-edit" onclick="updateOrderStatus('${order.id}')">更新状态</button>
      </td>
    </tr>
  `).join('');
}

function getStatusText(status) {
  const texts = {
    pending: '待支付',
    paid: '已支付',
    shipped: '已发货',
    completed: '已完成'
  };
  return texts[status] || status;
}

function filterOrders() {
  const status = document.getElementById('orderStatusFilter').value;
  const filtered = status === 'all' ? orders : orders.filter(o => o.status === status);
  
  const tbody = document.getElementById('ordersTableBody');
  tbody.innerHTML = filtered.map(order => `
    <tr>
      <td><strong>${order.id}</strong></td>
      <td>${order.userName}</td>
      <td>${order.itemCount}件</td>
      <td>¥${order.totalAmount}</td>
      <td><span class="status-badge status-${order.status}">${getStatusText(order.status)}</span></td>
      <td>${order.createdAt}</td>
      <td>
        <button class="btn-action btn-view" onclick="viewOrder('${order.id}')">查看</button>
        <button class="btn-action btn-edit" onclick="updateOrderStatus('${order.id}')">更新状态</button>
      </td>
    </tr>
  `).join('');
}

function viewOrder(orderId) {
  const order = orders.find(o => o.id === orderId);
  if (order) {
    alert(`订单详情:\n订单号: ${order.id}\n用户: ${order.userName}\n金额: ¥${order.totalAmount}\n状态: ${getStatusText(order.status)}`);
  }
}

function updateOrderStatus(orderId) {
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  
  const statuses = ['pending', 'paid', 'shipped', 'completed'];
  const currentIndex = statuses.indexOf(order.status);
  const nextIndex = (currentIndex + 1) % statuses.length;
  order.status = statuses[nextIndex];
  
  renderOrders();
  Utils.showToast(`订单状态已更新为: ${getStatusText(order.status)}`, 'success');
}

// ============ 用户管理 ============
function renderUsers() {
  const tbody = document.getElementById('usersTableBody');
  tbody.innerHTML = users.map(user => `
    <tr>
      <td><strong>${user.username}</strong></td>
      <td>${user.nickname}</td>
      <td>${user.email || '-'}</td>
      <td><span class="role-${user.role}">${user.role === 'admin' ? '管理员' : '普通用户'}</span></td>
      <td>${user.createdAt}</td>
      <td>
        ${user.role !== 'admin' ? `<button class="btn-action btn-delete" onclick="deleteUser('${user.id}')">删除</button>` : ''}
      </td>
    </tr>
  `).join('');
}

function searchUsers() {
  const keyword = document.getElementById('userSearch').value.toLowerCase();
  const filtered = users.filter(u => u.username.toLowerCase().includes(keyword));
  
  const tbody = document.getElementById('usersTableBody');
  tbody.innerHTML = filtered.map(user => `
    <tr>
      <td><strong>${user.username}</strong></td>
      <td>${user.nickname}</td>
      <td>${user.email || '-'}</td>
      <td><span class="role-${user.role}">${user.role === 'admin' ? '管理员' : '普通用户'}</span></td>
      <td>${user.createdAt}</td>
      <td>
        ${user.role !== 'admin' ? `<button class="btn-action btn-delete" onclick="deleteUser('${user.id}')">删除</button>` : ''}
      </td>
    </tr>
  `).join('');
}

function deleteUser(userId) {
  const user = users.find(u => u.id === userId);
  if (!user || user.role === 'admin') return;
  
  if (confirm(`确定要删除用户 "${user.username}" 吗？`)) {
    users = users.filter(u => u.id !== userId);
    renderUsers();
    renderDashboard();
    Utils.showToast('用户删除成功', 'success');
  }
}

// ============ 分类管理 ============
function renderCategories() {
  const grid = document.getElementById('categoriesGrid');
  grid.innerHTML = categories.filter(c => c.id !== 'all').map(cat => {
    const count = products.filter(p => p.category === cat.id).length;
    return `
      <div class="category-card">
        <div class="category-card-icon">${cat.icon}</div>
        <div class="category-card-name">${cat.name}</div>
        <div class="category-card-count">${count} 件商品</div>
        <div class="category-card-actions">
          <button class="btn-action btn-edit" onclick="editCategory('${cat.id}')">编辑</button>
          <button class="btn-action btn-delete" onclick="deleteCategory('${cat.id}')">删除</button>
        </div>
      </div>
    `;
  }).join('');
}

function showAddCategoryModal() {
  document.getElementById('addCategoryForm').reset();
  document.getElementById('addCategoryModal').style.display = 'flex';
}

function submitAddCategory(event) {
  event.preventDefault();
  
  const newCategory = {
    id: 'cat_' + Date.now(),
    name: document.getElementById('categoryName').value,
    icon: document.getElementById('categoryIcon').value || '📦',
    count: 0
  };

  categories.push(newCategory);
  closeModal('addCategoryModal');
  renderCategories();
  Utils.showToast('分类添加成功', 'success');
}

function editCategory(categoryId) {
  const category = categories.find(c => c.id === categoryId);
  if (!category) return;
  
  document.getElementById('categoryName').value = category.name;
  document.getElementById('categoryIcon').value = category.icon;
  
  document.getElementById('addCategoryModal').style.display = 'flex';
}

function deleteCategory(categoryId) {
  const category = categories.find(c => c.id === categoryId);
  if (!category) return;
  
  const count = products.filter(p => p.category === categoryId).length;
  if (count > 0) {
    Utils.showToast('该分类下有商品，无法删除', 'error');
    return;
  }
  
  if (confirm(`确定要删除分类 "${category.name}" 吗？`)) {
    categories = categories.filter(c => c.id !== categoryId);
    renderCategories();
    Utils.showToast('分类删除成功', 'success');
  }
}

// ============ 通用函数 ============
function closeModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
}

function handleLogout() {
  if (confirm('确定要退出管理员登录吗？')) {
    UserStore.logout();
    window.location.href = 'login.html';
  }
}
