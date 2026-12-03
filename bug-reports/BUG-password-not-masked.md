## Title
Password field does not mask entered characters

## Environment
- App version: broken (`techshop/broken-app`) — fixed in `techshop/fixed-app`
- Browser: Chromium (also reproduces in Firefox and WebKit)
- URL: http://localhost:3000/ (login screen)

## Steps to Reproduce
1. Serve the broken TechShop app on `http://localhost:3000`.
2. Navigate to `http://localhost:3000`.
3. Click into the Password field and type `password123`.
4. Observe the characters as they are typed.

## Expected Result
Characters typed into the Password field should be masked (shown as dots or asterisks), as for any standard password input.

## Actual Result
Characters are displayed in plain, readable text as they're typed. Inspecting the element confirms the input's `type` attribute is `"text"`, not `"password"`.

## Severity
Medium — a real privacy/security exposure (e.g. shoulder-surfing a visible password), but scoped to this one field with no further data-integrity or access-control impact.

## Evidence
- Root cause (source): `techshop/broken-app/index.html`, line 34: `<input type="text" id="login-pass" placeholder="Enter password" />` — should be `type="password"`.
- Trace: `test-results/login-Login-REGRESSION-LOG-2840f-not-mask-entered-characters-chromium/trace.zip` — test `[REGRESSION] LOGIN-R3` (passes today, asserting `type === 'text'`, i.e. confirming the bug is present).

## Self-check
Could a developer reproduce this from the steps alone? Yes — the exact field, the exact value typed, and the exact DOM attribute to check are all given.
