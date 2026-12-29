const Notification = {
  _timeout: null,

  show(message, type = 'info') {
    const el = document.getElementById('notification-toast');
    if (!el) return;

    const colors = {
      success: 'background:#2E4A3A;color:#fff;',
      error: 'background:#B4452F;color:#fff;',
      warning: 'background:#E39A2D;color:#1F2A22;',
      info: 'background:#1F2A22;color:#fff;'
    };

    el.className = 'toast';
    el.style.cssText = (colors[type] || colors.info) + 'display:block;opacity:1;';
    el.textContent = message;

    if (this._timeout) clearTimeout(this._timeout);
    this._timeout = setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => { el.style.display = 'none'; }, 300);
    }, 3000);
  }
};
