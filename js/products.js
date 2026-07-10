// ============ 状态 ============
let allProducts = [];
let allCategories = [];
let currentCategory = 'all';
let currentSort = 'default';
let currentMinPrice = null;
let currentMaxPrice = null;

// ============ URL 参数解析 ============
function getUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const category = params.get('category');
  const sort = params.get('sort');
  if (category) currentCategory = category;
  if (sort) currentSort = sort;
}

// ============ 分类渲染 ============
function renderCategories() {
  const container = document.getElementById('categoryList');
  if (!container) return;

  container.innerHTML = allCategories.map(cat => `
    <li class="category-item-side ${cat.id === currentCategory ? 'active' : ''}" onclick="selectCategory('${cat.id}')">
      <span class="category-name-side">
        <span class="category-icon-side">${cat.icon}</span>
        ${cat.name}
      </span>
      <span class="category-count-side">${cat.count}</span>
    </li>
  `).join('');
}

function selectCategory(categoryId) {
  currentCategory = categoryId;
  renderCategories();
  renderProducts();
  updatePageTitle();

  const url = new URL(window.location);
  if (categoryId === 'all') {
    url.searchParams.delete('category');
  } else {
    url.searchParams.set('category', categoryId);
  }
  window.history.replaceState({}, '', url);
}

function updatePageTitle() {
  const titleEl = document.getElementById('pageTitle');
  const subtitleEl = document.getElementById('pageSubtitle');
  const cat = allCategories.find(c => c.id === currentCategory);
  if (cat) {
    titleEl.textContent = cat.name;
    const descMap = {
      'all': '精挑细选，品质保障',
      'digital': '潮流数码，科技改变生活',
      'fashion': '时尚潮流，彰显个性',
      'home': '温馨家居，舒适生活',
      'food': '新鲜好物，健康美味',
      'toy': '品质母婴，呵护成长',
      'book': '图书文娱，充实自我'
    };
    subtitleEl.textContent = descMap[currentCategory] || '精挑细选，品质保障';
  }
}

// ============ 排序按钮 ============
function initSortButtons() {
  const sortBtns = document.querySelectorAll('.sort-btn');
  sortBtns.forEach(btn => {
    if (btn.dataset.sort === currentSort) btn.classList.add('active');
    btn.addEventListener('click', () => {
      sortBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentSort = btn.dataset.sort;
      renderProducts();
    });
  });
}

// ============ 价格筛选 ============
function applyPriceFilter() {
  const minInput = document.getElementById('minPrice');
  const maxInput = document.getElementById('maxPrice');
  const min = minInput.value ? parseFloat(minInput.value) : null;
  const max = maxInput.value ? parseFloat(maxInput.value) : null;

  if (min !== null && max !== null && min > max) {
    Utils.showToast('最低价格不能高于最高价格', 'error');
    return;
  }

  currentMinPrice = min;
  currentMaxPrice = max;
  renderProducts();
  if (min !== null || max !== null) {
    Utils.showToast('价格筛选已应用', 'info');
  }
}

function resetFilters() {
  currentCategory = 'all';
  currentSort = 'default';
  currentMinPrice = null;
  currentMaxPrice = null;

  const minInput = document.getElementById('minPrice');
  const maxInput = document.getElementById('maxPrice');
  if (minInput) minInput.value = '';
  if (maxInput) maxInput.value = '';

  document.querySelectorAll('.sort-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.sort === 'default');
  });

  renderCategories();
  renderProducts();
  updatePageTitle();

  const url = new URL(window.location);
  url.searchParams.delete('category');
  url.searchParams.delete('sort');
  window.history.replaceState({}, '', url);

  Utils.showToast('已重置所有筛选条件', 'info');
}

// ============ 商品渲染 ============
function renderProductCard(product) {
  const discount = Math.round((1 - product.price / product.originalPrice) * 100);
  return `
    <div class="product-card" data-product-id="${product.id}">
      <div class="product-card-image">
        ${discount > 0 ? `<span class="product-tag">-${discount}%</span>` : ''}
        <img src="${product.image}" alt="${product.name}" loading="lazy">
      </div>
      <div class="product-card-body">
        <div class="product-card-category">${product.categoryName}</div>
        <h3 class="product-card-name">${product.name}</h3>
        <div class="product-card-meta">
          <div class="product-rating">
            <span>&#9733;</span>
            <span>${product.rating}</span>
            <span class="product-rating-count">(${Utils.formatNumber(product.sales)}人评价)</span>
          </div>
          <span class="product-sales">已售${Utils.formatNumber(product.sales)}</span>
        </div>
        <div class="product-card-price-row">
          <div class="product-price-group">
            <span class="product-price"><span class="product-price-symbol">¥</span>${product.price.toFixed(2)}</span>
            <span class="product-original-price">¥${product.originalPrice.toFixed(2)}</span>
          </div>
          <button class="btn-add-cart" onclick="handleAddToCart('${product.id}')">加入购物车</button>
        </div>
      </div>
    </div>
  `;
}

function filterAndSortProducts() {
  let filtered = [...allProducts];

  if (currentCategory !== 'all') {
    filtered = filtered.filter(p => p.category === currentCategory);
  }

  if (currentMinPrice !== null) {
    filtered = filtered.filter(p => p.price >= currentMinPrice);
  }
  if (currentMaxPrice !== null) {
    filtered = filtered.filter(p => p.price <= currentMaxPrice);
  }

  switch (currentSort) {
    case 'price_asc':
      filtered.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      filtered.sort((a, b) => b.price - a.price);
      break;
    case 'sales_desc':
      filtered.sort((a, b) => b.sales - a.sales);
      break;
    case 'new':
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    default:
      filtered.sort((a, b) => (b.isRecommended ? 1 : 0) - (a.isRecommended ? 1 : 0));
  }

  return filtered;
}

function renderProducts() {
  const products = filterAndSortProducts();
  const grid = document.getElementById('productGrid');
  const empty = document.getElementById('emptyState');
  const countEl = document.getElementById('productCount');

  if (countEl) countEl.textContent = products.length;

  if (products.length > 0) {
    grid.innerHTML = products.map(renderProductCard).join('');
    grid.style.display = 'grid';
    empty.classList.add('hidden');
  } else {
    grid.innerHTML = '';
    grid.style.display = 'none';
    empty.classList.remove('hidden');
  }
}

function handleAddToCart(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (product) {
    CartStore.addItem(product, 1);
    Utils.showToast(`已添加 "${product.name}" 到购物车`, 'success');
  }
}

// ============ 页面初始化 ============
document.addEventListener('DOMContentLoaded', async function() {
  initCommon('products');
  getUrlParams();

  const [products, categories] = await Promise.all([
    DataLoader.loadProducts(),
    DataLoader.loadCategories()
  ]);

  allProducts = products;
  allCategories = categories.length > 0 ? categories : [
    { id: 'all', name: '全部商品', icon: '\u2606', count: products.length },
    { id: 'digital', name: '数码电子', icon: '\uD83D\uDCF1', count: products.filter(p => p.category === 'digital').length },
    { id: 'fashion', name: '服饰鞋包', icon: '\uD83D\uDC5F', count: products.filter(p => p.category === 'fashion').length },
    { id: 'home', name: '家居生活', icon: '\uD83C\uDFE0', count: products.filter(p => p.category === 'home').length },
    { id: 'food', name: '食品生鲜', icon: '\uD83C\uDF4E', count: products.filter(p => p.category === 'food').length },
    { id: 'toy', name: '母婴玩具', icon: '\uD83E\uDDE8', count: products.filter(p => p.category === 'toy').length },
    { id: 'book', name: '图书文娱', icon: '\uD83D\uDCDA', count: products.filter(p => p.category === 'book').length }
  ];

  if (allCategories.length > 0 && allCategories[0].id !== 'all') {
    allCategories[0].count = products.length;
  }

  renderCategories();
  initSortButtons();
  updatePageTitle();
  renderProducts();
});
