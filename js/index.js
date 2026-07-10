// ============ 轮播广告 ============
const Carousel = {
  currentIndex: 0,
  slides: [],
  dots: [],
  autoTimer: null,
  interval: 5000,

  init() {
    this.slides = document.querySelectorAll('.carousel-slide');
    this.dots = document.querySelectorAll('.carousel-dot');
    if (this.slides.length === 0) return;

    this.createDots();
    this.goTo(0);
    this.bindEvents();
    this.startAutoPlay();
  },

  createDots() {
    const dotsContainer = document.getElementById('carouselDots');
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    for (let i = 0; i < this.slides.length; i++) {
      const dot = document.createElement('span');
      dot.className = 'carousel-dot';
      dot.addEventListener('click', () => {
        this.goTo(i);
        this.restartAutoPlay();
      });
      dotsContainer.appendChild(dot);
    }
    this.dots = dotsContainer.querySelectorAll('.carousel-dot');
  },

  goTo(index) {
    if (index < 0) index = this.slides.length - 1;
    if (index >= this.slides.length) index = 0;
    this.currentIndex = index;

    this.slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === index);
    });
    this.dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  },

  next() {
    this.goTo(this.currentIndex + 1);
  },

  prev() {
    this.goTo(this.currentIndex - 1);
  },

  bindEvents() {
    const prevBtn = document.querySelector('.carousel-prev');
    const nextBtn = document.querySelector('.carousel-next');

    if (prevBtn) prevBtn.addEventListener('click', () => { this.prev(); this.restartAutoPlay(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { this.next(); this.restartAutoPlay(); });

    const carousel = document.getElementById('carousel');
    if (carousel) {
      carousel.addEventListener('mouseenter', () => this.stopAutoPlay());
      carousel.addEventListener('mouseleave', () => this.startAutoPlay());
    }
  },

  startAutoPlay() {
    this.stopAutoPlay();
    if (this.slides.length > 1) {
      this.autoTimer = setInterval(() => this.next(), this.interval);
    }
  },

  stopAutoPlay() {
    if (this.autoTimer) {
      clearInterval(this.autoTimer);
      this.autoTimer = null;
    }
  },

  restartAutoPlay() {
    this.startAutoPlay();
  }
};

// ============ 商品卡片渲染 ============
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

let allProducts = [];

async function initRecommend() {
  allProducts = await DataLoader.loadProducts();

  const recommended = allProducts.filter(p => p.isRecommended).slice(0, 8);
  const container = document.getElementById('recommendProducts');
  if (container) {
    if (recommended.length > 0) {
      container.innerHTML = recommended.map(renderProductCard).join('');
    } else {
      container.innerHTML = '<div class="empty-state">暂无推荐商品</div>';
    }
  }

  const newest = [...allProducts]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 8);
  const newContainer = document.getElementById('newProducts');
  if (newContainer) {
    if (newest.length > 0) {
      newContainer.innerHTML = newest.map(renderProductCard).join('');
    } else {
      newContainer.innerHTML = '<div class="empty-state">暂无新品</div>';
    }
  }
}

async function initCategories() {
  const categories = await DataLoader.loadCategories();
  const container = document.getElementById('categoryList');
  if (container) {
    container.innerHTML = categories.map(cat => `
      <a href="products.html?category=${cat.id}" class="category-item">
        <div class="category-icon">${cat.icon}</div>
        <div class="category-name">${cat.name}</div>
        <div class="category-count">${cat.count}件商品</div>
      </a>
    `).join('');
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
document.addEventListener('DOMContentLoaded', function() {
  initCommon('home');
  Carousel.init();
  initCategories();
  initRecommend();
});
