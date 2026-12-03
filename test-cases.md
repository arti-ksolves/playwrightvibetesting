# TechShop Test Cases

Built per `skills/test-case-design.md`, sourced entirely from `exploration-notes.md`. Grouped by feature; within each feature, cases follow the skill's required category order (Positive, Negative, Edge, Regression).

## Login

### Positive

#### LOGIN-P1: Login succeeds with the documented demo credentials
- **Preconditions:** Logged out, on `http://localhost:3000` (login form is the landing page).
- **Steps:**
  1. Enter `demo@techshop.com` into the Username field.
  2. Enter `password123` into the Password field.
  3. Click **Sign In**.
- **Expected result:** The app renders the "Our Products" listing in place (URL stays `/`; this is a client-side state change, not a real navigation).

### Negative

#### LOGIN-N1: Login rejects empty username and password
- **Preconditions:** Logged out, on `http://localhost:3000`, Username and Password fields both empty.
- **Steps:**
  1. Leave Username and Password blank.
  2. Click **Sign In**.
- **Expected result:** A validation error is shown and the user stays on the login form (current actual behavior is a known bug — see LOGIN-R1).

#### LOGIN-N2: Login rejects an incorrect password
- **Preconditions:** Logged out, on `http://localhost:3000`.
- **Steps:**
  1. Enter `demo@techshop.com` into the Username field.
  2. Enter `wrongpassword` into the Password field.
  3. Click **Sign In**.
- **Expected result:** An "invalid credentials" error is shown and the user stays on the login form (current actual behavior is a known bug — see LOGIN-R2).

### Edge

#### LOGIN-E1: Login attempt with username filled and password left blank
- **Preconditions:** Logged out, on `http://localhost:3000`.
- **Steps:**
  1. Enter `demo@techshop.com` into the Username field.
  2. Leave Password blank.
  3. Click **Sign In**.
- **Expected result:** A validation error identifying the missing password is shown and the user stays on the login form.

#### LOGIN-E2: Login attempt with password filled and username left blank
- **Preconditions:** Logged out, on `http://localhost:3000`.
- **Steps:**
  1. Leave Username blank.
  2. Enter `password123` into the Password field.
  3. Click **Sign In**.
- **Expected result:** A validation error identifying the missing username is shown and the user stays on the login form.

### Regression (known bugs)

#### LOGIN-R1: [REGRESSION] Login accepts empty username and password
- **Preconditions:** Logged out, on `http://localhost:3000`.
- **Steps:**
  1. Leave Username and Password blank.
  2. Click **Sign In**.
- **Expected result (current, buggy behavior):** The app immediately treats this as a successful login and renders "Our Products" — no error shown (known bug — see exploration-notes.md, Login > Surprises). Once fixed, rewrite as LOGIN-N1 asserting a validation error.

#### LOGIN-R2: [REGRESSION] Login accepts an incorrect password
- **Preconditions:** Logged out, on `http://localhost:3000`.
- **Steps:**
  1. Enter `demo@techshop.com` into the Username field.
  2. Enter `wrongpassword` into the Password field.
  3. Click **Sign In**.
- **Expected result (current, buggy behavior):** Identical success behavior as a correct login — navigates to "Our Products" with no error (known bug — see exploration-notes.md, Login > Surprises). Once fixed, rewrite as LOGIN-N2 asserting an invalid-credentials error.

#### LOGIN-R3: [REGRESSION] Password input does not mask entered characters
- **Preconditions:** Logged out, on `http://localhost:3000`.
- **Steps:**
  1. Click into the Password field.
  2. Type `password123`.
- **Expected result (current, buggy behavior):** Characters are rendered in plain text; the input's `type` attribute is `"text"` instead of `"password"` (known bug — see exploration-notes.md, Login > Surprises). Once fixed, rewrite asserting `type === 'password'`.

#### LOGIN-R4: [REGRESSION] Page title remains "Untitled" after login
- **Preconditions:** Logged out, on `http://localhost:3000`.
- **Steps:**
  1. Enter `demo@techshop.com` into the Username field.
  2. Enter `password123` into the Password field.
  3. Click **Sign In**.
- **Expected result (current, buggy behavior):** The document `<title>` stays "Untitled" both before and after login (known bug — see exploration-notes.md, Login > Surprises). Once fixed, rewrite asserting a descriptive title.

## Catalog

### Positive

#### CATALOG-P1: Catalog displays all products on load
- **Preconditions:** On `http://localhost:3000` (logged in or logged out — see CATALOG-R4).
- **Steps:**
  1. Navigate to the catalog (landing page after login, or via the **Products** nav link).
- **Expected result:** All 4 product cards render (Wireless Headphones, USB-C Hub 7-in-1, Mechanical Keyboard, Webcam HD 1080p), each showing name, description, original price, discounted price, a "X% OFF" badge, a Qty input defaulted to `1`, and an **Add to Cart** button.

#### CATALOG-P2: Adding a product to the cart with the default quantity succeeds
- **Preconditions:** On the catalog, Qty input for a product at its default value of `1`.
- **Steps:**
  1. Click **Add to Cart** on the Mechanical Keyboard card without changing its Qty.
- **Expected result:** A toast reading "Mechanical Keyboard added to cart!" appears and the nav Cart badge increments by 1.

#### CATALOG-P3: Adding a product with a valid, user-set quantity greater than 1
- **Preconditions:** On the catalog.
- **Steps:**
  1. Set the Qty input for the Webcam HD 1080p card to `3`.
  2. Click **Add to Cart**.
- **Expected result:** A toast reading "Webcam HD 1080p added to cart!" appears and the nav Cart badge reflects the added quantity of 3.

### Negative

#### CATALOG-N1: Qty input rejects a value of zero
- **Preconditions:** On the catalog.
- **Steps:**
  1. Set the Qty input for any product card to `0`.
  2. Click **Add to Cart**.
- **Expected result:** The input rejects or clamps the value to a minimum of 1, and no zero-quantity line is added to the cart (current actual behavior is a known bug — see CATALOG-R1).

#### CATALOG-N2: Qty input rejects a negative value
- **Preconditions:** On the catalog.
- **Steps:**
  1. Set the Qty input for any product card to `-5`.
  2. Click **Add to Cart**.
- **Expected result:** The input rejects the value (or blocks submission), and no negative-quantity line is added to the cart (current actual behavior is a known bug — see CATALOG-R1).

### Edge

#### CATALOG-E1: Adding to cart a product whose image failed to load
- **Preconditions:** On the catalog; the Wireless Headphones card's image is a broken link (known — see CATALOG-R2).
- **Steps:**
  1. Leave Qty at its default value of `1` on the Wireless Headphones card.
  2. Click **Add to Cart**.
- **Expected result:** The add-to-cart flow succeeds (toast + badge increment) independent of the image failure — a broken product image must not block adding the product.

### Regression (known bugs)

#### CATALOG-R1: [REGRESSION] Qty input accepts 0 and negative numbers with no clamp
- **Preconditions:** On the catalog.
- **Steps:**
  1. Set the Qty input for a product to `0`, then to `-5`.
  2. Click **Add to Cart** after each change.
- **Expected result (current, buggy behavior):** Both values are accepted with no `min` attribute enforced or validation applied; the invalid quantity flows straight into the cart (known bug — see exploration-notes.md, Catalog > Surprises). Once fixed, rewrite as CATALOG-N1/N2 asserting rejection.

#### CATALOG-R2: [REGRESSION] Wireless Headphones product card has a hardcoded broken image link
- **Preconditions:** On the catalog.
- **Steps:**
  1. Inspect the Wireless Headphones card.
- **Expected result (current, buggy behavior):** The card's `img` field is a literal broken URL (`.../BROKEN_LINK_404/headphones.jpg`); unlike the other 3 cards, it has no accessible image at all in the page snapshot (known bug — see exploration-notes.md, Catalog > Surprises).

#### CATALOG-R3: [REGRESSION] Discount badge percentage does not match the discounted price shown
- **Preconditions:** On the catalog.
- **Steps:**
  1. Read a product's listed "X% OFF" badge and its original and discounted prices (e.g. Wireless Headphones: "20% OFF", $89.99 original).
  2. Calculate the actual percentage discount from the two prices shown.
- **Expected result (current, buggy behavior):** The actual discount is roughly 10x smaller than the badge claims (e.g. "20% OFF" yields a discounted price of $88.19, about 2% off) on all 4 products — root cause confirmed as a `/1000` instead of `/100` division in `calcDiscountedBuggy` (known bug — see exploration-notes.md, Catalog > Surprises). Once fixed, rewrite asserting the discounted price matches the badge percentage.

#### CATALOG-R4: [REGRESSION] Catalog and nav are reachable without logging in
- **Preconditions:** Browser session with no login performed.
- **Steps:**
  1. Load `http://localhost:3000` without entering credentials.
  2. Click **Products** in the nav.
- **Expected result (current, buggy behavior):** The full catalog renders with no auth check at all — login is unenforced for this route (known bug — see exploration-notes.md, Catalog > Surprises).

## Cart

### Positive

#### CART-P1: Adding a product updates the nav Cart badge
- **Preconditions:** Cart is empty.
- **Steps:**
  1. On the catalog, add 1 Mechanical Keyboard to the cart (Qty `1`, click **Add to Cart**).
- **Expected result:** The nav Cart badge increments to reflect 1 item.

#### CART-P2: Cart page lists an added item with correct unit price and line total
- **Preconditions:** 1 Mechanical Keyboard added to the cart via the catalog at Qty `1`.
- **Steps:**
  1. Click **Cart** in the nav to open the Shopping Cart page.
- **Expected result:** "Cart Items (1)" is shown; the line item displays the Mechanical Keyboard's image, name, unit price, a qty spinbutton showing `1`, and a line total equal to the unit price.

#### CART-P3: Order Summary reflects Subtotal, flat shipping, and Total for a freshly added cart
- **Preconditions:** 1 item freshly added to the cart (no post-add edits).
- **Steps:**
  1. Open the Cart page.
  2. Read the Order Summary panel's Subtotal, Shipping, and Total.
- **Expected result:** Shipping reads a flat $4.99, and Total equals Subtotal + $4.99.

### Negative

#### CART-N1: Cart quantity spinbutton rejects a value of zero when edited directly
- **Preconditions:** 1 item in the cart at Qty `1`.
- **Steps:**
  1. On the Cart page, change the item's qty spinbutton to `0` and tab away.
- **Expected result:** The spinbutton rejects or clamps the value to a minimum of 1, and the line/Subtotal/Total never reflect a zero or negative quantity (current actual behavior is a known bug — see CART-R1 and CART-R2).

#### CART-N2: Cart quantity spinbutton rejects a negative value when edited directly
- **Preconditions:** 1 item in the cart at Qty `1`.
- **Steps:**
  1. On the Cart page, change the item's qty spinbutton to `-3` and tab away.
- **Expected result:** The spinbutton rejects the value, and no negative quantity or negative money total is produced (current actual behavior is a known bug — see CART-R1 and CART-R2).

### Edge

#### CART-E1: Removing the only item in the cart empties the cart
- **Preconditions:** Exactly 1 item in the cart.
- **Steps:**
  1. On the Cart page, click **Remove** on the single line item.
- **Expected result:** The item list becomes empty, the header reads "Cart Items (0)", and Subtotal/Total reset to $0 (plus shipping, if shipping still applies to an empty cart) (current actual behavior is a known bug — see CART-R3).

#### CART-E2: Cart with multiple distinct products sums all line totals in the Subtotal
- **Preconditions:** Cart is empty.
- **Steps:**
  1. From the catalog, add 1 Mechanical Keyboard (Qty `1`).
  2. Add 1 Webcam HD 1080p (Qty `1`).
  3. Open the Cart page.
- **Expected result:** Both lines appear with their own unit prices and line totals, and the Subtotal equals the sum of both line totals.

### Regression (known bugs)

#### CART-R1: [REGRESSION] Negative/zero quantities from the catalog flow into the cart and produce negative money
- **Preconditions:** Cart is empty.
- **Steps:**
  1. On the catalog, set a product's Qty to `-5` and click **Add to Cart**.
  2. Open the Cart page.
- **Expected result (current, buggy behavior):** The nav Cart badge shows `-5`, the line total is negative (e.g. `$-440.95`), and Subtotal/Total are negative too (known bug — see exploration-notes.md, Cart > Surprises). Once fixed, rewrite as CART-N1/N2 asserting rejection at the point of entry.

#### CART-R2: [REGRESSION] Editing quantity in the cart does not recalculate line totals or the Order Summary
- **Preconditions:** 1 item in the cart at Qty `1`.
- **Steps:**
  1. On the Cart page, change the item's qty spinbutton from `1` to `3` and tab away.
- **Expected result (current, buggy behavior):** The nav Cart badge updates correctly to reflect the new quantity, but the line's money total and the Order Summary (Subtotal/Total) stay frozen at the values computed when the item was first added (known bug — see exploration-notes.md, Cart > Surprises).

#### CART-R3: [REGRESSION] Removing an item leaves stale state in the summary and header count
- **Preconditions:** Exactly 1 item in the cart.
- **Steps:**
  1. On the Cart page, click **Remove** on the only item.
- **Expected result (current, buggy behavior):** The item list becomes empty, but the header still reads "Cart Items (1)" and the old non-zero Subtotal/Total remain displayed until a full page reload (known bug — see exploration-notes.md, Cart > Surprises).

#### CART-R4: [REGRESSION] "Proceed to Checkout" does nothing
- **Preconditions:** A valid cart with no negative quantities.
- **Steps:**
  1. On the Cart page, click **Proceed to Checkout**.
- **Expected result (current, buggy behavior):** No navigation and no error occur — the button's handler (`proceedToCheckoutBuggy`) is a stub that always returns `false` (known bug — see exploration-notes.md, Cart > Surprises). This makes Checkout unreachable via the UI as shipped.

## Checkout

> All cases below assume the Checkout page is reached via the app's internal router workaround (`showPage('checkout')` in the console), since **Proceed to Checkout** does not work in the shipped UI — see CART-R4 / CHECKOUT-R1. Steps start from the Checkout page already being rendered.

### Positive

#### CHECKOUT-P1: Submitting a fully filled, valid-looking checkout form reaches the confirmation screen
- **Preconditions:** Checkout page rendered (via workaround), cart contains at least 1 item.
- **Steps:**
  1. Fill First Name, Last Name, Address, City, and ZIP Code in the Shipping Information section.
  2. Fill Email Address and Phone Number in the Contact Details section.
  3. Fill Card Number, Expiry, and CVV in the Payment section.
  4. Click **Place Order**.
- **Expected result:** The app navigates to the "Order Placed!" confirmation screen.

#### CHECKOUT-P2: Confirmation screen shows the expected heading and exit action
- **Preconditions:** A valid order was just placed (per CHECKOUT-P1).
- **Steps:**
  1. Observe the confirmation screen.
- **Expected result:** A heading reading "Order Placed!" is visible, along with a **Continue Shopping** button.

### Negative

#### CHECKOUT-N1: Place Order rejects a completely blank submission
- **Preconditions:** Checkout page rendered (via workaround), cart contains at least 1 item, all fields left blank.
- **Steps:**
  1. Leave every field (shipping, contact, payment) blank.
  2. Click **Place Order**.
- **Expected result:** The form is rejected with validation errors identifying the missing required fields, and the user stays on the Checkout page (current actual behavior is a known bug — see CHECKOUT-R3).

#### CHECKOUT-N2: Place Order rejects a non-numeric card number
- **Preconditions:** Checkout page rendered (via workaround), cart contains at least 1 item.
- **Steps:**
  1. Fill all Shipping and Contact Details fields with valid-looking data.
  2. Enter `abcd-efgh-ijkl` into the Card Number field.
  3. Fill Expiry and CVV with valid-looking data.
  4. Click **Place Order**.
- **Expected result:** The form is rejected with a validation error on the Card Number field, and the user stays on the Checkout page (current actual behavior is a known bug — `buggyPlaceOrder()` performs no field validation at all; see CHECKOUT-R3).

#### CHECKOUT-N3: Place Order rejects a card expiry date already in the past
- **Preconditions:** Checkout page rendered (via workaround), cart contains at least 1 item.
- **Steps:**
  1. Fill all Shipping and Contact Details fields with valid-looking data.
  2. Fill Card Number and CVV with valid-looking data.
  3. Enter an Expiry date from a prior month/year (e.g. `01/20`) into the Expiry field.
  4. Click **Place Order**.
- **Expected result:** The form is rejected with a validation error indicating the card has expired, and the user stays on the Checkout page (current actual behavior is a known bug — `buggyPlaceOrder()` performs no field validation at all; see CHECKOUT-R3).

#### CHECKOUT-N4: Place Order rejects a CVV containing letters
- **Preconditions:** Checkout page rendered (via workaround), cart contains at least 1 item.
- **Steps:**
  1. Fill all Shipping and Contact Details fields with valid-looking data.
  2. Fill Card Number and Expiry with valid-looking data.
  3. Enter `abc` into the CVV field.
  4. Click **Place Order**.
- **Expected result:** The form is rejected with a validation error on the CVV field, and the user stays on the Checkout page (current actual behavior is a known bug — `buggyPlaceOrder()` performs no field validation at all; see CHECKOUT-R3).

#### CHECKOUT-N5: Place Order rejects a malformed email address
- **Preconditions:** Checkout page rendered (via workaround), cart contains at least 1 item.
- **Steps:**
  1. Fill all Shipping fields with valid-looking data.
  2. Enter `not-an-email` (no "@" or domain) into the Email Address field.
  3. Fill Phone Number and all Payment fields with valid-looking data.
  4. Click **Place Order**.
- **Expected result:** The form is rejected with a validation error on the Email Address field, and the user stays on the Checkout page (current actual behavior is a known bug — `buggyPlaceOrder()` performs no field validation at all; see CHECKOUT-R3).

### Edge

#### CHECKOUT-E1: Place Order with only some required fields filled
- **Preconditions:** Checkout page rendered (via workaround), cart contains at least 1 item.
- **Steps:**
  1. Fill only the Shipping Information section (First Name, Last Name, Address, City, ZIP Code).
  2. Leave Contact Details and Payment sections blank.
  3. Click **Place Order**.
- **Expected result:** The form is rejected with validation errors identifying specifically the missing Contact Details and Payment fields, and the user stays on the Checkout page.

#### CHECKOUT-E2: Place Order with a card expiry dated in the current month
- **Preconditions:** Checkout page rendered (via workaround), cart contains at least 1 item.
- **Steps:**
  1. Fill all Shipping, Contact Details, and remaining Payment fields with valid-looking data.
  2. Enter the current month/year (e.g. `12/26`) into the Expiry field.
- **Expected result:** The submission is accepted — a card expiring at the end of the current month is still valid (this is the boundary just above CHECKOUT-N3's past-expiry case).

#### CHECKOUT-E3: Checkout Order Summary reflects the actual cart contents
- **Preconditions:** Checkout page rendered (via workaround), cart contains 1 or more items with a known Subtotal.
- **Steps:**
  1. Open the Checkout page's Order Summary panel.
- **Expected result:** The Order Summary lists the cart's items and a Subtotal matching the Cart page's figures (current actual behavior is a known bug — see CHECKOUT-R2).

### Regression (known bugs)

#### CHECKOUT-R1: [REGRESSION] Checkout is unreachable through the normal UI
- **Preconditions:** A valid cart with no negative quantities.
- **Steps:**
  1. On the Cart page, click **Proceed to Checkout**.
- **Expected result (current, buggy behavior):** Nothing happens — same root cause as CART-R4 (`proceedToCheckoutBuggy` is a no-op stub). This blocks every other Checkout case above from being reachable in normal use (known bug — see exploration-notes.md, Checkout > Surprises).

#### CHECKOUT-R2: [REGRESSION] Checkout's Order Summary always says "Nothing to show here"
- **Preconditions:** Checkout page rendered (via workaround), cart contains at least 1 item.
- **Steps:**
  1. Open the Checkout page's Order Summary panel.
- **Expected result (current, buggy behavior):** The panel unconditionally shows the placeholder text "Nothing to show here," regardless of actual cart contents — it was never wired up to the cart data (known bug — see exploration-notes.md, Checkout > Surprises).

#### CHECKOUT-R3: [REGRESSION] Place Order performs zero validation
- **Preconditions:** Checkout page rendered (via workaround), cart contains at least 1 item, all fields left blank.
- **Steps:**
  1. Leave every field (shipping, contact, payment) blank.
  2. Click **Place Order**.
- **Expected result (current, buggy behavior):** The submission succeeds identically to a fully filled form and reaches the confirmation screen — `buggyPlaceOrder()` only switches the visible page with no validation logic at all (known bug — see exploration-notes.md, Checkout > Surprises). Once fixed, rewrite as CHECKOUT-N1 asserting rejection.

#### CHECKOUT-R4: [REGRESSION] Cart is not cleared after a successful order
- **Preconditions:** A valid order was just placed for 1 item (per CHECKOUT-P1).
- **Steps:**
  1. Click **Continue Shopping** on the confirmation screen.
  2. Open the Cart page.
- **Expected result (current, buggy behavior):** The same item/qty/Subtotal/Total from before the order remain present and unchanged, allowing the same cart to effectively be "ordered" again (known bug — see exploration-notes.md, Checkout > Surprises).

## Regression Suite — Correct-Behavior Assertions

These cases are written against the confirmed bug list below. Unlike the `[REGRESSION]` cases in the feature sections above (which assert *today's* buggy behavior, as documents of what currently happens), every case in this section asserts the **correct** behavior. That means each one is expected to **FAIL against the current broken build and PASS once its related bug is fixed** — they are the acceptance tests for the fixes, not a record of the bugs.

Each case names its **Related bug** (from the confirmed list) and its **Status** against the current build.

### Login

#### LOGIN-RC1: [REGRESSION] Password input masks entered characters
- **Related bug:** Password field shows text in plaintext (should be masked).
- **Preconditions:** Logged out, on `http://localhost:3000`.
- **Steps:**
  1. Click into the Password field.
  2. Type `password123`.
- **Expected result:** The Password input's `type` attribute is `"password"`, and entered characters are masked (not rendered as plain text).
- **Status:** FAIL against current build (input is `type="text"`) — expected to PASS once fixed.

#### LOGIN-RC2: [REGRESSION] Login rejects empty username and password
- **Related bug:** Empty email/password is accepted (should be rejected).
- **Preconditions:** Logged out, on `http://localhost:3000`, Username and Password fields both empty.
- **Steps:**
  1. Leave Username and Password blank.
  2. Click **Sign In**.
- **Expected result:** A validation error is shown and the user remains on the login form; the catalog is not rendered.
- **Status:** FAIL against current build (login currently succeeds with blank fields) — expected to PASS once fixed.

#### LOGIN-RC3: [REGRESSION] Login with incorrect credentials shows an error instead of redirecting to the catalog
- **Related bug:** Wrong credentials redirect to the catalog (should show an error).
- **Preconditions:** Logged out, on `http://localhost:3000`.
- **Steps:**
  1. Enter `demo@techshop.com` into the Username field.
  2. Enter `wrongpassword` into the Password field.
  3. Click **Sign In**.
- **Expected result:** An "invalid credentials" error is displayed and the user remains on the login form; the "Our Products" catalog is not rendered.
- **Status:** FAIL against current build (currently redirects to the catalog with no error) — expected to PASS once fixed.

#### LOGIN-RC4: [REGRESSION] Page title is descriptive, not "Untitled"
- **Related bug:** Browser tab title shows "Untitled".
- **Preconditions:** On `http://localhost:3000`, logged out.
- **Steps:**
  1. Observe the browser tab title before logging in.
  2. Log in with valid credentials and observe the title again.
- **Expected result:** The document `<title>` reads a descriptive, non-generic value (not the literal string "Untitled") both before and after login.
- **Status:** FAIL against current build (title stays "Untitled") — expected to PASS once fixed.

#### LOGIN-RC5: [REGRESSION] Navbar is not shown on the login page before authentication
- **Related bug:** Navbar is visible on the login page before authentication.
- **Preconditions:** Browser session with no login performed, on `http://localhost:3000`.
- **Steps:**
  1. Load the app without entering credentials.
  2. Observe the page before interacting with the login form.
- **Expected result:** The navbar (Products / Cart links) is not shown while logged out; only the login form (and Browse as Guest) is visible.
- **Status:** FAIL against current build (full navbar renders pre-login, and Products/Cart are reachable without auth) — expected to PASS once fixed.

### Catalog

#### CATALOG-RC1: [REGRESSION] Discounted price matches the advertised discount percentage
- **Related bug:** Cart discount divides by 1000 instead of 100 (totals are wrong).
- **Preconditions:** On the catalog.
- **Steps:**
  1. Read a product's "X% OFF" badge and its original price (e.g. Wireless Headphones: "20% OFF", $89.99 original).
  2. Calculate `original price × (1 − badge% / 100)`.
- **Expected result:** The displayed discounted price equals the calculated value (e.g. $89.99 at 20% off displays as $71.99, not $88.19).
- **Status:** FAIL against current build (discount is calculated by dividing by 1000, so a "20% OFF" badge yields roughly a 2% discount) — expected to PASS once fixed.

### Cart

#### CART-RC1: [REGRESSION] Quantities below 1 are rejected throughout the cart flow
- **Related bug:** Cart allows quantities below 1 (negative quantities).
- **Preconditions:** On the catalog.
- **Steps:**
  1. Set a product's Qty input to `0`, then to `-5`.
  2. Attempt to click **Add to Cart** after each change.
  3. If any add succeeds, open the Cart page and attempt to edit that line's qty spinbutton to `0` and to `-3`.
- **Expected result:** Every attempt is rejected or clamped to a minimum of 1 — no line item, Subtotal, or Total in the cart is ever negative or zero-quantity-derived.
- **Status:** FAIL against current build (0 and negative quantities are accepted at both the catalog Qty input and the cart spinbutton, producing negative money totals) — expected to PASS once fixed.

#### CART-RC2: [REGRESSION] Order total updates when quantity changes
- **Related bug:** Order total does not update when quantity changes.
- **Preconditions:** 1 item in the cart at Qty `1`, with a known unit price.
- **Steps:**
  1. On the Cart page, change the item's qty spinbutton from `1` to `3` and tab away.
  2. Read the line total and the Order Summary's Subtotal/Total.
- **Expected result:** The line total equals `unit price × 3`, and Subtotal/Total recalculate to match — none of the three figures stay frozen at the original Qty-`1` values.
- **Status:** FAIL against current build (nav badge updates, but line total and Order Summary stay frozen at add-time values) — expected to PASS once fixed.

#### CART-RC3: [REGRESSION] "Proceed to Checkout" navigates to the Checkout page
- **Related bug:** "Proceed to Checkout" button does not respond (blocker).
- **Preconditions:** A valid cart with no negative quantities.
- **Steps:**
  1. On the Cart page, click **Proceed to Checkout**.
- **Expected result:** The app navigates to the Checkout page, showing the Shipping Information, Contact Details, and Payment sections.
- **Status:** FAIL against current build (`proceedToCheckoutBuggy()` is a stub that always returns `false` — nothing happens). **This is a blocker**: until it is fixed, Checkout is unreachable through the real UI, so CART-RC3 and every `CHECKOUT-RC*` case below will also stay red (they currently rely on the internal-router workaround to even render the Checkout page, per the note at the top of the Checkout section). Fixing this one button is the prerequisite for the rest of the checkout regression suite to be exercisable end-to-end without the workaround.

### Checkout

> As elsewhere in this file, the Checkout cases below assume the page is reached via the `showPage('checkout')` workaround, since CART-RC3 above is still red. Once that blocker is fixed, these should be rewritten to reach Checkout by actually clicking **Proceed to Checkout**.

#### CHECKOUT-RC1: [REGRESSION] Checkout rejects a card with a past expiry date
- **Related bug:** Checkout accepts a past card expiry date.
- **Preconditions:** Checkout page rendered (via workaround), cart contains at least 1 item.
- **Steps:**
  1. Fill all Shipping, Contact Details, Card Number, and CVV fields with valid-looking data.
  2. Enter an Expiry date from a prior month/year (e.g. `01/20`) into the Expiry field.
  3. Click **Place Order**.
- **Expected result:** The form is rejected with a validation error indicating the card has expired; the user remains on the Checkout page and no order is placed.
- **Status:** FAIL against current build (past expiry dates are accepted and the order proceeds to confirmation) — expected to PASS once fixed.

#### CHECKOUT-RC2: [REGRESSION] Checkout rejects a CVV containing letters or symbols
- **Related bug:** CVV accepts letters and symbols.
- **Preconditions:** Checkout page rendered (via workaround), cart contains at least 1 item.
- **Steps:**
  1. Fill all Shipping, Contact Details, Card Number, and Expiry fields with valid-looking data.
  2. Enter `a!c` into the CVV field.
  3. Click **Place Order**.
- **Expected result:** The form is rejected with a validation error on the CVV field; the user remains on the Checkout page and no order is placed.
- **Status:** FAIL against current build (any CVV value, including letters/symbols, is accepted) — expected to PASS once fixed.

#### CHECKOUT-RC3: [REGRESSION] Checkout rejects a submission with all fields empty
- **Related bug:** Checkout form submits with all fields empty.
- **Preconditions:** Checkout page rendered (via workaround), cart contains at least 1 item.
- **Steps:**
  1. Leave every field (shipping, contact, payment) blank.
  2. Click **Place Order**.
- **Expected result:** The form is rejected with validation errors identifying the missing required fields; the user remains on the Checkout page and no order is placed.
- **Status:** FAIL against current build (`buggyPlaceOrder()` performs no validation and reaches confirmation regardless) — expected to PASS once fixed.

#### CHECKOUT-RC4: [REGRESSION] Confirmation page displays an order reference number
- **Related bug:** Confirmation page is missing the order reference number.
- **Preconditions:** A valid order was just placed (fully filled form, per CHECKOUT-P1).
- **Steps:**
  1. Observe the "Order Placed!" confirmation screen.
- **Expected result:** The confirmation screen displays an order reference/confirmation number distinct from the cart contents.
- **Status:** FAIL against current build (no order reference number is shown anywhere on the confirmation screen) — expected to PASS once fixed.
