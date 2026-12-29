const { createApp, ref, onMounted } = Vue;

createApp({
  setup() {
    if (!Auth.requireAuth()) return {};

    const el = document.getElementById('app');
    const orderId = el.dataset.orderId;
    const paymentResult = ref(el.dataset.paymentResult || null);

    const order = ref(null);
    const loading = ref(true);
    const paying = ref(false);

    const statusMap = {
      pending: { label: '待付款', bg: '#E39A2D' },
      paid: { label: '已付款', bg: '#2E4A3A' },
      failed: { label: '付款失敗', bg: '#B4452F' },
    };

    const paymentMessages = {
      success: { text: '付款成功！感謝您的購買。', tone: 'success' },
      failed: { text: '付款失敗，請重試。', tone: 'error' },
      cancel: { text: '付款已取消。', tone: 'warn' },
      pending: { text: '付款處理中，請點擊「查詢付款狀態」確認結果。', tone: 'warn' },
    };

    const toneStyles = {
      success: 'background:#E8EDE4;color:#2E4A3A;',
      error: 'background:#F6E4E0;color:#B4452F;',
      warn: 'background:#FBF1DE;color:#8A5A12;'
    };

    async function checkPayment() {
      if (!order.value || paying.value) return;
      paying.value = true;
      try {
        const res = await apiFetch('/api/orders/' + order.value.id + '/check-payment', {
          method: 'POST'
        });
        order.value = res.data;
        if (res.data.status === 'paid') {
          paymentResult.value = 'success';
        } else {
          Notification.show(res.message || '尚未完成付款，請稍後再查詢', 'info');
        }
      } catch (e) {
        Notification.show(e?.data?.message || '查詢付款狀態失敗', 'error');
      } finally {
        paying.value = false;
      }
    }

    onMounted(async function () {
      try {
        const res = await apiFetch('/api/orders/' + orderId);
        order.value = res.data;

        if (paymentResult.value === 'pending' && order.value.status === 'pending') {
          await checkPayment();
        }
      } catch (e) {
        Notification.show('載入訂單失敗', 'error');
      } finally {
        loading.value = false;
      }
    });

    return { order, loading, paying, paymentResult, statusMap, paymentMessages, toneStyles, checkPayment };
  }
}).mount('#app');
