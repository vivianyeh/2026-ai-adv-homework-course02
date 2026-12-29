document.addEventListener('DOMContentLoaded', function () {
  const authNav = document.getElementById('auth-nav');
  const cartBadge = document.getElementById('cart-badge');
  const ordersLink = document.getElementById('orders-link');
  const ordersLinkM = document.getElementById('orders-link-m');

  if (authNav) {
    if (Auth.isLoggedIn()) {
      const user = Auth.getUser();
      let html = '';
      if (Auth.isAdmin()) {
        html += '<a href="/admin/products" class="text-stem hover:text-marigold-dark font-medium">後台</a>';
      }
      html += '<span class="text-text-secondary hidden sm:inline">' + (user?.name || '') + '</span>';
      html += '<button onclick="Auth.logout()" class="text-text-muted hover:text-stem transition-colors">登出</button>';
      authNav.innerHTML = html;
    } else {
      authNav.innerHTML = '<a href="/login" class="btn-primary !py-2 !px-5 text-[13px]">登入</a>';
    }
  }

  const showOrders = Auth.isLoggedIn();
  if (ordersLink) ordersLink.style.display = showOrders ? '' : 'none';
  if (ordersLinkM) ordersLinkM.style.display = showOrders ? '' : 'none';

  if (cartBadge) {
    apiFetch('/api/cart').then(function (res) {
      if (res && res.data && res.data.items && res.data.items.length > 0) {
        cartBadge.textContent = res.data.items.length;
        cartBadge.style.display = 'inline-flex';
      }
    }).catch(function () {});
  }
});
