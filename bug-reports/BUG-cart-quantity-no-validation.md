## Title
Quantity fields accept zero and negative values with no validation, producing negative money in the cart

## Environment
- App version: broken (`techshop/broken-app`) — fixed in `techshop/fixed-app`
- Browser: Chromium (also reproduces in Firefox and WebKit)
- URL: http://localhost:3000/ (catalog and cart pages)

## Steps to Reproduce
This defect has two independent entry points — both are missing the same validation, so both are included here rather than filed as separate tickets.

**Entry point 1 — Catalog Add to Cart:**
1. Serve the broken app on `http://localhost:3000` and log in.
2. On the "USB-C Hub 7-in-1" product card, set the Qty input to `-5`.
3. Click **Add to Cart**.
4. Open the Cart page.
5. Observe the nav Cart badge and the line's figures.

**Entry point 2 — Cart quantity edit:**
6. Add any product to the cart normally at Qty `1` (e.g. Mechanical Keyboard).
7. On the Cart page, change that line's quantity spinbutton directly to `0`, then to `-3`, tabbing away after each change.
8. Observe the nav Cart badge after each change.

## Expected Result
A quantity of `0` or below should be rejected, or clamped to a minimum of `1`, at both entry points.

## Actual Result
- Entry point 1: the nav Cart badge reads `-5`, and the Cart page shows a negative line total (`$-172.35`), negative Subtotal (`$-172.35`), and negative Total (`$-167.36`) for that product.
- Entry point 2: the nav Cart badge updates to `0` and then `-3` with no rejection or clamping at either step.

## Severity
High — produces mathematically invalid, customer-visible negative prices/totals in the cart. This is both a pricing-integrity bug and a potential abuse vector (a negative-quantity line could be used to offset the cost of other items in the same cart).

## Evidence
- Root cause (source), `techshop/broken-app/app.js`:
  - `buggyAddToCart()`: `const qty = parseInt(qtyInput.value);` — no range check before pushing into the cart.
  - `updateCartItemQty()`: `item.qty = parseInt(newQty);` — no range check on direct cart edits.
  - Neither the catalog's Qty `<input id="qty-${p.id}">` nor the cart's `<input class="cart-item-qty">` has a `min` attribute.
- Trace (entry point 1): `test-results/cart-Cart-REGRESSION-CART--68a89-duces-a-negative-cart-total-chromium/trace.zip` — test `[REGRESSION] CART-R1`.
- Trace (entry point 2): `test-results/cart-Cart-REGRESSION-CART--6175e-cepts-0-and-negative-values-chromium/trace.zip` — test `[REGRESSION] CART-N1/N2`.

## Self-check
Could a developer reproduce this from the steps alone? Yes — exact product, exact values, and exact resulting badge/total figures are all given for both entry points.
