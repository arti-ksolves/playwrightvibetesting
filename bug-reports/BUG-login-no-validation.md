## Title
Login always navigates to the product catalog regardless of credentials or missing fields

## Environment
- App version: broken (`techshop/broken-app`) — fixed in `techshop/fixed-app`
- Browser: Chromium (also reproduces in Firefox and WebKit — confirmed via the automated suite's cross-browser run)
- URL: http://localhost:3000/ (login screen)

## Steps to Reproduce
1. Serve the broken TechShop app on `http://localhost:3000`.
2. Navigate to `http://localhost:3000`.
3. Leave both the Username and Password fields blank and click **Sign In**. Observe: the app navigates to "Our Products" — no error shown.
4. Reload the page. Enter `demo@techshop.com` as Username and `wrongpassword` as Password, then click **Sign In**. Observe: the app navigates to "Our Products" again.
5. Reload the page. Enter `demo@techshop.com` as Username only (leave Password blank), then click **Sign In**. Observe: same result.
6. Reload the page. Enter `password123` as Password only (leave Username blank), then click **Sign In**. Observe: same result.

## Expected Result
Only a submission with a valid, matching username (`demo@techshop.com` or `admin`) and password (`password123`) should navigate to the catalog. Every other combination tested in steps 3–6 — both fields blank, a wrong password, or either field missing — should show a validation/invalid-credentials error and keep the user on the login form.

## Actual Result
All four combinations (steps 3–6) navigate to the catalog identically to a correct login. No error is shown in any case.

## Severity
Critical — this is a complete authentication bypass: the login form provides no actual access control, so the catalog (and everything behind it) is reachable with any input, or none, regardless of what credentials the app claims to require.

## Evidence
- Root cause (confirmed via source inspection), `techshop/broken-app/app.js`, `buggyLogin()`:
  ```js
  function buggyLogin() {
    const user = document.getElementById('login-user').value;
    const pass = document.getElementById('login-pass').value;
    if (!VALID_USERS.includes(user) || pass !== 'password123') {
      showPage('products');
      return;
    }
    showPage('products');
  }
  ```
  Both the "invalid" branch and the fallthrough call the identical `showPage('products')` — the credential check is computed but its result is never actually used to gate access. This single defect is the root cause of every scenario below, which is why this report consolidates them rather than filing near-duplicate tickets for the same line of code.
- Trace (step 3, both blank): `test-results/login-Login-REGRESSION-LOG-d749b-empty-username-and-password-chromium/trace.zip` — test `[REGRESSION] LOGIN-N1/R1` (passes today, asserting this exact buggy behavior).
- Trace (step 4, wrong password): `test-results/login-Login-REGRESSION-LOG-894e0-cepts-an-incorrect-password-chromium/trace.zip` — test `[REGRESSION] LOGIN-N2/R2`.
- Trace (step 5, username only): `test-results/login-Login-LOGIN-E1-Login-29262-ank-stays-on-the-login-form-chromium/trace.zip` — test `LOGIN-E1` (fails today, since it asserts the correct/ideal behavior).
- Trace (step 6, password only): `test-results/login-Login-LOGIN-E2-Login-203ad-ank-stays-on-the-login-form-chromium/trace.zip` — test `LOGIN-E2`.
- `LOGIN-E1`/`LOGIN-E2` were separately triaged per `flake-triage.md` and classified **REAL BUG** (not flaky): both failed consistently across 11+ runs on a stable, role-based locator, with the failure snapshot confirming the app had genuinely navigated to the logged-in catalog each time.

## Self-check
Could a developer reproduce this from the steps alone? Yes — the steps give all 4 input combinations and the exact observable outcome for each, and the root-cause snippet shows why all 4 happen for the identical reason.
