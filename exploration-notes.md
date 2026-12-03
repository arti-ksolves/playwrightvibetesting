# Exploration Notes

## Login

### Flows

1. Navigate to `http://localhost:3000` (login form is the landing page; no auth session persists across reloads).
2. Enter an email/username into the **Username** field (placeholder "Enter username"). Accepted value in testing: `demo@techshop.com`.
3. Enter a password into the **Password** field (placeholder "Enter password"). Accepted value in testing: `password123`.
4. Click **Sign In**.
5. On success, the app renders the **Our Products** listing in place (URL stays `http://localhost:3000/` — this is a client-side state change, not a real navigation).

There is also a **Browse as Guest** button on the same screen as an alternate entry path (not exercised in this pass).

### Selectors

| Element | Recommended locator | Notes |
|---|---|---|
| Username/email field | `page.getByLabel('Username')` | Has a proper `<label for="login-user">`; `getByRole('textbox', { name: 'Username' })` also works. Field is labeled "Username" even though the only valid value shown is an email address. |
| Password field | `page.getByLabel('Password')` | Has a proper `<label for="login-pass">`; `getByRole('textbox', { name: 'Password' })` also works. **Caution:** underlying `<input>` is `type="text"`, not `type="password"` — see Surprises. |
| Sign In button | `page.getByRole('button', { name: 'Sign In' })` | |
| Error message | *(none found)* | No error/validation message element appeared for empty-field or wrong-password submissions in this exploration — see Surprises. |

### Surprises

- **Password field is not masked.** Did: typed `password123` into the Password field. Expected: characters masked (dots/asterisks) like a normal password input. Actual: the input's DOM `type` attribute is `"text"`, and the password is rendered fully visible in plain text (confirmed via screenshot and DOM inspection). Bug candidate: password input should be `type="password"`.
- **Empty-field submission logs you in.** Did: clicked "Sign In" with both Username and Password left blank. Expected: a validation error, staying on the login form. Actual: the app immediately treated it as a successful login and rendered the Our Products page — no error shown. Bug candidate: missing required-field validation (client- and/or server-side).
- **Wrong password logs you in.** Did: entered the correct username (`demo@techshop.com`) with an incorrect password (`wrongpassword`). Expected: an "invalid credentials" error, staying on the login form. Actual: identical success behavior as a correct login — navigated to Our Products with no error. Bug candidate: login does not appear to validate the password (or any credentials) at all.
- **Page `<title>` is "Untitled".** Minor: the document title never changes from "Untitled" on the login page or after login.

## Catalog

### Flows

1. Navigate to `http://localhost:3000` (or click the **Products** nav link). The product grid ("Our Products") renders with 4 items: Wireless Headphones, USB-C Hub 7-in-1, Mechanical Keyboard, Webcam HD 1080p.
2. Each product card shows: name, description, original price, discounted price, a "X% OFF" badge, a Qty input (default `1`), and an **Add to Cart** button. There is no stock-status indicator on any card.
3. The **Products** nav link and the catalog grid are reachable without being logged in at all (see Surprises).

### Selectors

| Element | Recommended locator | Notes |
|---|---|---|
| Products nav link | `page.getByText('Products', { exact: true })` | No distinct role; it's a plain nav item, not a link/button element. |
| Product card (scope) | `page.locator('.product-card').filter({ hasText: 'Wireless Headphones' })` | Cards have no accessible name/role; scope by product name text, then query within. |
| Qty input (per product) | Scope to the card, then `.locator('input.qty-input')`, e.g. `page.locator('#qty-1')` | `<label>Qty:</label>` exists but has **no `for` attribute** and is not linked to the input — `getByLabel('Qty')` will NOT work and is also ambiguous across all 4 cards. IDs are hardcoded per product (`qty-1`..`qty-4`), tied to product id order. |
| Add to Cart button (per product) | Scope to the card, then `.getByRole('button', { name: 'Add to Cart' })` | All 4 buttons share the identical accessible name "Add to Cart" — must scope by card/product name or use `.nth(index)` (fragile). |

### Surprises

- **Discount badge math is wrong by 10x.** Did: compared each card's listed "X% OFF" badge against the original vs. discounted price. Expected: e.g. "20% OFF" on $89.99 → ~$71.99. Actual: discounted price was $88.19 (only ~2% off). Same pattern on all 4 products (15%→~1.5%, 10%→~1%, 25%→~2.5%). Confirmed root cause by inspecting `app.js`: `function calcDiscountedBuggy(price, discountPct) { return (price * (1 - discountPct / 1000)).toFixed(2); }` — divides by `1000` instead of `100`. Bug candidate: discount calculation.
- **No stock status anywhere.** Did: looked for in-stock/out-of-stock/quantity-available indicators on the catalog as instructed. Expected: some stock signal per product. Actual: the `PRODUCTS` data model itself has no stock-related field at all (`id, name, desc, price, discount, img, imgAlt`) — this isn't a rendering bug, the feature doesn't exist in the data.
- **One product image is a hardcoded broken link.** Did: inspected the Wireless Headphones card. Expected: a product photo like the other 3 cards. Actual: `img` field is literally `"https://images.unsplash.com/BROKEN_LINK_404/headphones.jpg"` — fails to load, and (unlike the other products) this card has no accessible image at all in the page snapshot. Separately, the USB-C Hub's image host (`loremflickr.com`) returns a `500` in this environment, so that image fails too, for an unrelated (external-service) reason.
- **Qty input accepts 0 and negative numbers with no clamp.** Did: set the Qty field to `0` and then `-5` directly. Expected: input rejects/clamps to a minimum of `1`. Actual: both values are accepted; the input has no `min` attribute, and `buggyAddToCart()` does `parseInt(qtyInput.value)` with no validation. This flows straight into the cart (see Cart section).
- **Navbar (incl. Cart) is visible before login, and "Products" is reachable while logged out.** Did: loaded the app without logging in and clicked "Products" from the login screen. Expected: either the nav is hidden pre-login, or clicking "Products" is blocked/redirects to login. Actual: the full catalog renders with no auth check at all — login appears to be entirely cosmetic/unenforced for this route.

## Cart

### Flows

1. From the catalog, set a Qty and click **Add to Cart** on a product; a toast ("`<Product>` added to cart!") appears and the nav Cart badge increments.
2. Click **Cart** in the nav to open the Shopping Cart page: a "Cart Items (N)" list (image, name, unit price, qty spinbutton, line total, **Remove** button) plus an **Order Summary** panel (Subtotal, flat $4.99 Shipping, Total) and **Proceed to Checkout** / **Continue Shopping** buttons.
3. Editing the qty spinbutton directly in the cart is accepted on blur/tab (nav badge updates), but see Surprises — line totals and the Order Summary do not recalculate.
4. **Remove** deletes the line item from the list but (see Surprises) does not refresh the summary numbers or the "Cart Items (N)" count.
5. No discount/coupon code field exists anywhere in the cart or checkout — the only "discount" in this app is the (buggy) per-product catalog badge from the Catalog section.

### Selectors

| Element | Recommended locator | Notes |
|---|---|---|
| Cart nav link / badge | `page.getByText('Cart', { exact: false })` or target the badge via `#cart-badge`-style id if stable | Link text changes with count (e.g. "Cart 3"), so avoid exact text matching on it. |
| Cart line item (scope) | `page.locator('#cart-item-1')` (hardcoded per-product id, e.g. `cart-item-2` for product id 2) | No name/role scoping available; IDs are stable per product id within a session. |
| Cart qty spinbutton (per item) | Scope to the item, then `.getByRole('spinbutton')` | Only one spinbutton per line, so scoping by `#cart-item-N` is reliable. |
| Remove button (per item) | Scope to the item, then `.getByRole('button', { name: 'Remove' })` | All lines share the same accessible name; must scope. |
| Subtotal / Total values | `#cart-subtotal`, `#cart-total` (ids found in source) | No accessible label ties these to "Subtotal"/"Total" text; use the ids directly rather than text matching, since the text matching would also match the adjacent label. |
| Proceed to Checkout button | `page.getByRole('button', { name: 'Proceed to Checkout' })` | See Surprises — currently non-functional. |

### Surprises

- **Negative/zero quantities flow straight into the cart and produce negative money.** Did: on the catalog, set Qty to `-5` and clicked Add to Cart. Expected: rejected, or clamped to ≥1. Actual: accepted — the nav Cart badge showed `-5`, and on the Cart page the line total was `$-440.95`, Subtotal `$-440.95`, Total `$-435.96`. Bug candidate: no quantity validation anywhere in the add-to-cart path.
- **Editing quantity in the cart does not recalculate line totals or the order summary.** Did: changed a line's qty from `1` to `0` (and separately to `-3`) directly in the Cart page and tabbed away. Expected: line total, Subtotal, and Total update to reflect the new quantity. Actual: the nav Cart badge updates correctly, but the line's money total and the entire Order Summary (Subtotal/Total) stay frozen at the values computed when the item was first added — a real quantity/money desync.
- **Removing an item leaves stale state in the summary and header count.** Did: clicked **Remove** on the only/last item in the cart. Expected: list becomes empty, "Cart Items (0)", Subtotal/Total reset to $0 (or shipping-only). Actual: the item list became empty but "Cart Items (1)" (stale count) and the old non-zero Subtotal/Total remained displayed until a full page reload.
- **"Proceed to Checkout" does nothing at all.** Did: clicked **Proceed to Checkout** with a normal, valid cart (no negative quantities). Expected: navigate to a checkout/payment page. Actual: no navigation, no error, nothing happens. Confirmed root cause via DOM inspection: the button's handler is `onclick="proceedToCheckoutBuggy()"`, and that function's entire body is `function proceedToCheckoutBuggy() { return false; }`. This is the single biggest bug candidate for this flow — checkout is unreachable through the UI as shipped. (See Checkout section for how this was worked around purely for exploration purposes.)

## Checkout

### Flows

> **Checkout cannot be reached through the normal UI** — the Cart page's "Proceed to Checkout" button is wired to a stub function that does nothing (see Cart → Surprises). The steps below were captured by directly invoking the app's own internal router (`showPage('checkout')` in the browser console) to reveal the already-built — but unreachable — checkout page, purely to document what exists for future bug-fixing/test-writing. This is **not** a real, user-reachable flow today.

1. (Workaround) With items in the cart, invoke the app's internal `showPage('checkout')` to render the Checkout page.
2. The Checkout page shows a **Shipping Information** section (First Name, Last Name, Address, City, ZIP Code), a **Contact Details** section (Email Address, Phone Number), a **Payment** section (Card Number, Expiry, CVV), a **Place Order** button, and an **Order Summary** panel.
3. Fill in all fields (shipping, contact, payment) and click **Place Order**.
4. The app navigates to an "Order Placed!" confirmation screen with a **Continue Shopping** button.

### Selectors

| Element | Recommended locator | Notes |
|---|---|---|
| First / Last Name | `page.getByLabel('First Name')`, `page.getByLabel('Last Name')` | Associated via adjacent `<label>`, confirmed working with accessible-name matching. |
| Address / City / ZIP Code | `page.getByLabel('Address')`, `page.getByLabel('City')`, `page.getByLabel('ZIP Code')` | |
| Email Address / Phone Number | `page.getByLabel('Email Address')`, `page.getByLabel('Phone Number')` | |
| Card Number / Expiry / CVV | `page.getByLabel('Card Number')`, `page.getByLabel('Expiry')`, `page.getByLabel('CVV')` | No input masking or format constraints observed (see Surprises). |
| Place Order button | `page.getByRole('button', { name: 'Place Order' })` | Handler is `onclick="buggyPlaceOrder()"`. |
| Order Summary (checkout page) | n/a — currently always renders "Nothing to show here." | See Surprises; there is no real summary content to select yet. |
| Confirmation heading | `page.getByRole('heading', { name: 'Order Placed!' })` | |
| Continue Shopping (confirmation) | `page.getByRole('button', { name: 'Continue Shopping' })` | Shared accessible name with the Cart page's "Continue Shopping" button — scope to the confirmation screen if both could be present in a test. |

### Surprises

- **Checkout is unreachable via the UI at all.** See Cart → Surprises: "Proceed to Checkout" is a no-op stub. This is the headline bug for this flow and blocks everything below from happening in normal use.
- **Checkout's Order Summary always says "Nothing to show here," even with items in the cart.** Did: with 1 item validly in the cart, force-rendered the checkout page. Expected: the summary panel to list cart items/subtotal like the Cart page does. Actual: it unconditionally shows the placeholder text "Nothing to show here." — the summary was never wired up to the cart data.
- **Place Order performs zero validation.** Did: submitted the form twice — once fully filled with plausible-looking data, once with every field (name, address, email, phone, card number, expiry, CVV) left completely blank. Expected: at minimum, required-field checks, and ideally card-format/expiry/CVV validation before accepting payment. Actual: both submissions succeeded identically and reached the confirmation screen. Confirmed root cause: `function buggyPlaceOrder() { showPage('confirm'); }` — it only switches the visible page, with no validation logic of any kind.
- **Cart is not cleared after a successful order.** Did: placed a valid order for 1 item, then clicked "Continue Shopping" and reopened the Cart page. Expected: cart to be empty after a completed purchase. Actual: the same item/qty/subtotal/total from before the order was still present, unchanged — a repeat visit to checkout would effectively let the same cart be "ordered" again.
