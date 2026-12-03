## Title
Changing a cart item's quantity does not recalculate its line total or the Order Summary

## Environment
- App version: broken (`techshop/broken-app`) — fixed in `techshop/fixed-app`
- Browser: Chromium (also reproduces in Firefox and WebKit)
- URL: http://localhost:3000/ (cart page)

## Steps to Reproduce
1. Serve the broken app on `http://localhost:3000` and log in.
2. Add 1 "Mechanical Keyboard" to the cart (Qty `1`) and open the Cart page.
3. Note the line total, Subtotal, and Total shown ($128.69 / $128.69 / $133.68).
4. Change that line's quantity spinbutton from `1` to `3` and tab away.
5. Observe the nav Cart badge, the line total, the Subtotal, and the Total.

## Expected Result
After changing the quantity to `3`, the line total should become 3× the unit price ($386.07), and the Subtotal ($386.07) / Total ($391.06) should recalculate to match.

## Actual Result
The nav Cart badge updates to "3", but the line total, Subtotal, and Total on screen remain exactly as they were at step 3 — unchanged from the Qty-`1` values.

## Severity
High — a logged-in customer can change a visible quantity and the app will continue displaying the old (wrong) price, a direct pricing-integrity bug on a core, frequently-used cart interaction.

## Evidence
- Root cause (source), `techshop/broken-app/app.js`, `updateCartItemQty()`:
  ```js
  function updateCartItemQty(productId, newQty) {
    const item = cart.find(i => i.product.id === productId);
    if (item) item.qty = parseInt(newQty);
    updateCartBadge();
  }
  ```
  This updates the underlying `cart` data and the badge counter (a separate, independent code path), but never calls `renderCart()` — so the DOM nodes for the line total, Subtotal, and Total are never re-rendered after a quantity edit.
- Trace: `test-results/cart-Cart-REGRESSION-CART--b1081-does-not-recalculate-totals-chromium/trace.zip` — test `[REGRESSION] CART-R2`.

## Self-check
Could a developer reproduce this from the steps alone? Yes — exact product, exact before/after quantities, and exact expected vs. actual dollar figures are given.
