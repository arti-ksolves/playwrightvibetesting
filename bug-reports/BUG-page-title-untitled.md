## Title
Browser tab title stays "Untitled" on every page

## Environment
- App version: broken (`techshop/broken-app`) — fixed in `techshop/fixed-app`
- Browser: Chromium (also reproduces in Firefox and WebKit)
- URL: http://localhost:3000/ (all pages/states — login and post-login)

## Steps to Reproduce
1. Serve the broken TechShop app on `http://localhost:3000`.
2. Navigate to `http://localhost:3000` and observe the browser tab's title.
3. Log in with `demo@techshop.com` / `password123` and observe the tab title again.

## Expected Result
The browser tab title should be a descriptive, app-specific title (e.g. "TechShop" or "TechShop — Our Products"), both before and after login.

## Actual Result
The tab title is the literal string "Untitled" in both states — before and after logging in.

## Severity
Low — purely cosmetic (affects bookmark naming, browser history readability, and basic SEO/branding), with no functional or data-integrity impact.

## Evidence
- Root cause (source): `techshop/broken-app/index.html`, line 4: `<title>Untitled</title>` — never updated anywhere in `app.js`.
- Trace: `test-results/login-Login-REGRESSION-LOG-71354-emains-Untitled-after-login-chromium/trace.zip` — test `[REGRESSION] LOGIN-R4` (passes today, asserting the title stays "Untitled" after login).

## Self-check
Could a developer reproduce this from the steps alone? Yes — the exact states to check (before/after login) and the exact current value are both given.
