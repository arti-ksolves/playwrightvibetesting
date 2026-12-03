## Title
Discount badge percentage does not match the actual discounted price shown

## Environment
- App version: broken (`techshop/broken-app`) — fixed in `techshop/fixed-app`
- Browser: Chromium (also reproduces in Firefox and WebKit — same bug, confirmed via the automated suite's cross-browser run; see Evidence)
- URL: http://localhost:3000/ ("Our Products" catalog page)

## Steps to Reproduce
1. Serve the broken TechShop app on `http://localhost:3000` (`npx serve techshop/broken-app -l 3000`).
2. Navigate to `http://localhost:3000` and log in with `demo@techshop.com` / `password123` (or click "Browse as Guest" — login is not required to view the catalog).
3. On the "Our Products" page, locate the "Mechanical Keyboard" product card.
4. Note its discount badge text ("10% OFF") and its original price ($129.99).
5. Note its displayed discounted price ($128.69).

## Expected Result
With a "10% OFF" badge on a $129.99 original price, the discounted price shown should be $116.99 (129.99 × (1 − 10/100)).

## Actual Result
The discounted price shown is $128.69 — a reduction of roughly 1%, not the advertised 10%. The same pattern (actual discount ≈ 1/10th of the advertised percentage) is present on all 4 catalog products: Wireless Headphones "20% OFF" shows $88.19 instead of $71.99; USB-C Hub 7-in-1 "15% OFF" shows $34.47 instead of $29.74; Webcam HD 1080p "25% OFF" shows $58.49 instead of $44.99.

## Severity
High — every advertised discount on every product in the catalog is wrong by roughly 10x, directly misrepresenting price to every customer on the storefront's primary page. This is a pricing-integrity defect (customers are shown a bigger discount than they actually receive), not a cosmetic one, and it also silently propagates into the Cart's displayed unit prices and totals.

## Evidence
- Trace: `test-results/catalog-Catalog-REGRESSION-c912a-ertised-discount-percentage-chromium/trace.zip` (open with `npx playwright show-trace test-results/catalog-Catalog-REGRESSION-c912a-ertised-discount-percentage-chromium/trace.zip`)
- Failing assertion (from the trace/test run): `Expected: "$116.99"`, `Received: "$128.69"` on `locator('.product-card').filter({ hasText: 'Mechanical Keyboard' }).locator('.price-discounted')`
- Root cause (confirmed via source inspection): `techshop/broken-app/app.js`, `calcDiscountedBuggy()`:
  ```js
  function calcDiscountedBuggy(price, discountPct) {
    return (price * (1 - discountPct / 1000)).toFixed(2);
  }
  ```
  Divides by `1000` instead of `100`.
- Automated regression test: `tests/catalog.spec.ts` → `[REGRESSION] CATALOG-RC1: Discounted price matches the advertised discount percentage`. This is the acceptance test for the fix — it currently fails against the broken build and is expected to pass once `calcDiscountedBuggy` is corrected.

## Self-check
Could a developer reproduce this from the steps alone? Yes — the steps name the exact product, the exact badge text, the exact original and discounted prices, and the trace/test give the exact failing locator and root-cause source line to confirm it.
