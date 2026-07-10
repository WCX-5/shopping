// ============ 购物车渲染 ============
function renderCartItems() {
  const cart = CartStore.getCart();
  const itemsContainer = document.getElementById('cartItems');
  const emptyState = document.getElementById('cartEmpty');
  const wrapper = document.getElementById('cartTableWrapper');
  const footer = document.getElementById('cartFooter');
  const countEl = document.getElementById('cartItemCount');

  if (countEl) countEl.textContent = cart.length;

  if (cart.length === 0) {
    emptyState.classList.remove('hidden');
    wrapper.style.display = 'none';
    footer.classList.add('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  wrapper.style.display = 'block';
  footer.classList.remove('hidden');

  itemsContainer.innerHTML = cart.map(item => {
    const subtotal = item.price * item.quantity;
    return `
      <div class="cart-row ${item.selected ? 'selected' : ''}" data-item-id="${item.id}">
        <div class="cart-cell cart-cell-check">
          <label class="checkbox-wrapper">
            <input type="checkbox" class="item-checkbox" ${item.selected ? 'checked' : ''} data-item-id="${item.id}">
            <span class="checkbox-custom"></span>
          </label>
        </div>
        <div class="cart-cell cart-cell-product">
          <div class="cart-product-image">
            <img src="${item.image}" alt="${item.name}">
          </div>
          <div class="cart-product-info">
            <div class="cart-product-name">${item.name}</div>
            <span class="cart-product-category">${item.categoryName || '商品'}</span>
          </div>
        </div>
        <div class="cart-cell cart-cell-price">¥${item.price.toFixed(2)}</div>
        <div class="cart-cell cart-cell-quantity">
          <div class="quantity-control">
            <button class="quantity-btn" onclick="changeQuantity('${item.id}', -1)" ${item.quantity <= 1 ? 'disabled' : ''}>-</button>
            <input type="number" class="quantity-input" value="${item.quantity}" min="1" data-item-id="${item.id}" onchange="updateQuantityFromInput('${item.id}', this.value)">
            <button class="quantity-btn" onclick="changeQuantity('${item.id}', 1)" ${item.quantity >= 99 ? 'disabled' : ''}>+</button>
          </div>
        </div>
        <div class="cart-cell cart-cell-subtotal">¥${subtotal.toFixed(2)}</div>
        <div class="cart-cell cart-cell-action">
          <button class="btn-remove" onclick="removeItem('${item.id}')">删除</button>
        </div>
      </div>
    `;
  }).join('');

  document.querySelectorAll('.item-checkbox').forEach(checkbox => {
    checkbox.addEventListener('change', function() {
      const itemId = this.dataset.itemId;
      CartStore.toggleSelect(itemId);
      const cart = CartStore.getCart();
      const item = cart.find(i => i.id === itemId);
      const row = document.querySelector(`.cart-row[data-item-id="${itemId}"]`);
      if (row && item) {
        row.classList.toggle('selected', item.selected);
      }
      updateSelectionUI();
      calculateTotal();
    });
  });
}

// ============ 数量操作 ============
function changeQuantity(itemId, delta) {
  const cart = CartStore.getCart();
  const item = cart.find(i => i.id === itemId);
  if (!item) return;

  const newQuantity = item.quantity + delta;
  if (newQuantity < 1 || newQuantity > 99) return;

  CartStore.updateQuantity(itemId, newQuantity);
  renderCartItems();
  CartStore.updateBadge();
  calculateTotal();
}

function updateQuantityFromInput(itemId, value) {
  let quantity = parseInt(value);
  if (isNaN(quantity) || quantity < 1) {
    quantity = 1;
  }
  if (quantity > 99) {
    quantity = 99;
  }

  CartStore.updateQuantity(itemId, quantity);
  renderCartItems();
  CartStore.updateBadge();
  calculateTotal();
}

// ============ 删除操作 ============
function removeItem(itemId) {
  const cart = CartStore.getCart();
  const item = cart.find(i => i.id === itemId);
  const itemName = item ? item.name : '该商品';

  if (confirm(`确定要从购物车中移除 "${itemName}" 吗？`)) {
    CartStore.removeItem(itemId);
    renderCartItems();
    CartStore.updateBadge();
    calculateTotal();
    updateSelectionUI();
    Utils.showToast('已从购物车中移除', 'info');
  }
}

function removeSelected() {
  const cart = CartStore.getCart();
  const selectedItems = cart.filter(item => item.selected);

  if (selectedItems.length === 0) {
    Utils.showToast('请先选择要删除的商品', 'info');
    return;
  }

  if (confirm(`确定要删除选中的 ${selectedItems.length} 件商品吗？`)) {
    selectedItems.forEach(item => {
      CartStore.removeItem(item.id);
    });
    renderCartItems();
    CartStore.updateBadge();
    calculateTotal();
    updateSelectionUI();
    Utils.showToast(`已删除 ${selectedItems.length} 件商品`, 'success');
  }
}

function clearCart() {
  const cart = CartStore.getCart();
  if (cart.length === 0) {
    Utils.showToast('购物车已经是空的了', 'info');
    return;
  }

  if (confirm('确定要清空购物车吗？此操作不可恢复。')) {
    CartStore.clearCart();
    renderCartItems();
    CartStore.updateBadge();
    calculateTotal();
    updateSelectionUI();
    Utils.showToast('购物车已清空', 'success');
  }
}

// ============ 全选 ============
function toggleSelectAll(checked) {
  CartStore.selectAll(checked);
  renderCartItems();
  calculateTotal();
}

function updateSelectionUI() {
  const cart = CartStore.getCart();
  const total = cart.length;
  const selected = cart.filter(item => item.selected).length;
  const allSelected = total > 0 && selected === total;

  const checkboxTop = document.getElementById('selectAllCheckbox');
  const checkboxFooter = document.getElementById('selectAllCheckboxFooter');

  if (checkboxTop) checkboxTop.checked = allSelected;
  if (checkboxFooter) checkboxFooter.checked = allSelected;

  const selectedCountEl = document.getElementById('selectedCount');
  if (selectedCountEl) selectedCountEl.textContent = selected;
}

// ============ 计算总价 ============
function calculateTotal() {
  const cart = CartStore.getCart();
  const selectedItems = cart.filter(item => item.selected);
  const total = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const totalEl = document.getElementById('totalPrice');
  if (totalEl) {
    totalEl.textContent = total.toFixed(2);
  }

  const selectedCountEl = document.getElementById('selectedCount');
  if (selectedCountEl) {
    const itemCount = selectedItems.reduce((sum, item) => sum + item.quantity, 0);
    selectedCountEl.textContent = itemCount;
  }

  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) {
    checkoutBtn.disabled = selectedItems.length === 0;
  }
}

// ============ 结算操作 ============
function handleCheckout() {
  const selectedItems = CartStore.getSelectedItems();
  if (selectedItems.length === 0) {
    Utils.showToast('请选择要结算的商品', 'info');
    return;
  }

  if (!UserStore.isLoggedIn()) {
    Utils.showToast('请先登录后再结算', 'info');
    setTimeout(() => {
      window.location.href = 'login.html?redirect=cart';
    }, 1000);
    return;
  }

  const total = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = selectedItems.reduce((sum, item) => sum + item.quantity, 0);

  if (confirm(`确认结算 ${itemCount} 件商品，总计 ¥${total.toFixed(2)}？`)) {
    selectedItems.forEach(item => {
      CartStore.removeItem(item.id);
    });
    renderCartItems();
    CartStore.updateBadge();
    calculateTotal();
    updateSelectionUI();
    Utils.showToast(`订单提交成功！共 ¥${total.toFixed(2)}`, 'success');
  }
}

// ============ 页面初始化 ============
document.addEventListener('DOMContentLoaded', function() {
  initCommon('cart');
  renderCartItems();
  updateSelectionUI();
  calculateTotal();

  const selectAllTop = document.getElementById('selectAllCheckbox');
  if (selectAllTop) {
    selectAllTop.addEventListener('change', function() {
      toggleSelectAll(this.checked);
    });
  }

  const selectAllFooter = document.getElementById('selectAllCheckboxFooter');
  if (selectAllFooter) {
    selectAllFooter.addEventListener('change', function() {
      toggleSelectAll(this.checked);
    });
  }
});
