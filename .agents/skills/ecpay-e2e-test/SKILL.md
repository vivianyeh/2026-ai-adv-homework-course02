---
name: ecpay-e2e-test
description: Run the flower shop's end-to-end 綠界 payment test with Playwright — log in, add to cart, checkout, pay via 網路ATM (台灣土地銀行), and verify the order lands as paid. Use when asked to run the E2E test, test the payment/金流 flow, or verify an order completes.
---

# 綠界金流 E2E 測試

Drive the real browser with the **Playwright** MCP through the full purchase→payment flow and prove the order lands as `paid`. Capture a screenshot at every milestone and attach them all in the final report.

## Preconditions

- Site live at `http://localhost:3001`. If not, start it detached and wait for `200`:
  `nohup npm run dev:server > /tmp/huayang-server.log 2>&1 &`, then poll `curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/`.
- Test account (seeded admin): `admin@hexschool.com` / `12345678`.
- Playwright MCP connected.

## Run in an isolated context

Open one incognito-style context so no prior session leaks in: `browser_tabs` → `action:"new"`, `isolatedContext:"e2e-test"`, `url:"http://localhost:3001/"`. Reuse it for every step.

If all tabs are gone (browser/MCP restarted), re-create the context and start over from step 1.

## Screenshot pipeline (read before step 1)

The Playwright MCP server runs in an **isolated filesystem**: `browser_take_screenshot` with a `filename` saves to the MCP server's disk, **not** this project. Never rely on it. Instead, ship screenshots back over HTTP:

1. Start the receiver (skip if port 3999 already answers):
   `nohup node scripts/e2e/shot-receiver.js > /tmp/shot-receiver.log 2>&1 &`
   Verify: `curl -s -X POST "http://localhost:3999/save?name=probe.png" -d "$(printf '\\x89PNG' | base64 -w0)"` → `ok 8`, then delete `docs/e2e/probe.png`.
2. Take each milestone screenshot with `browser_run_code_unsafe`. The VM sandbox has **no** `require` and no dynamic `import`, but global `fetch` works:

   ```js
   async (page) => {
     const buf = await page.screenshot({ type: 'png' }); // add fullPage: true for 06
     const b64 = buf.toString('base64');
     const r = await fetch('http://localhost:3999/save?name=01-login.png', {
       method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: b64
     });
     return 'status=' + r.status; // must be 200
   }
   ```

3. Verify the file actually landed: `ls docs/e2e/`.

## Steps

Each step ends on its **done-when**; take the named screenshot at that moment (save under `docs/e2e/`).

1. **Login** → `/login`, fill Email + 密碼, click 登入.
   *Done when* the header shows 後台 / 登出. → `01-login.png`
2. **Add to cart** → open any product page, click 加入購物車.
   *Done when* the cart badge increments and a 已加入購物車 toast shows. → `02-cart.png`
3. **Checkout** → `/checkout`, fill 收件人姓名 / Email / 收件地址, click 確認送出訂單.
   *Done when* the browser lands on `payment-stage.ecpay.com.tw` (綠界 選擇支付方式). → `03-checkout.png`
4. **Pay via 網路ATM**
   - Click the **網路ATM** (WebATM) method.
   - In 選擇銀行, select **台灣土地銀行**.
   - Click 前往付款, then dismiss the 跳轉銀行 reminder (關閉).
   - Wait for the redirect to the Land Bank mock page (`pay-stage.ecpay.com.tw/MockMPPost/LandWebAtm`), click **Save**.
   *Done when* the 綠界 page title reads 付款成功. → `04-webatm-landbank.png` (method + bank) and `05-payment-success.png`
5. **Return & verify** → click 返回商店.
   *Done when* the order detail shows the **已付款** badge + 付款成功 banner. → `06-order-paid.png` (full page)
6. **Confirm in DB** → `GET /api/orders/<id>` with the admin token; `status` must be `paid`.

## Screenshots (required)

Every milestone above must be captured **via the screenshot pipeline** (so the file lands in `docs/e2e/` of this project) and **attached** in the final report via `attach_file` (path relative to the project root, e.g. `docs/e2e/01-login.png`) so the user sees them inline. A run with no attached screenshots is incomplete.

## Report

Close with a table — step → pass/fail — plus the order number, amount, payment method (網路ATM / 台灣土地銀行), and final `status`. Then list the attached screenshots.
