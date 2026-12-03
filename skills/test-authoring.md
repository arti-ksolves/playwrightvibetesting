# Test Authoring

Instructions for turning designed test cases (from `test-case-design.md` matrices) into Playwright tests. Follow these rules every time you write or edit a `.spec.ts` file in this project.

## Locators

- Prefer `getByRole` and `getByLabel` in that order of preference. Fall back to `getByText` / `getByPlaceholder` only when no role or label exists.
- Never use brittle CSS/structural chains (`.foo > div:nth-child(3)`, id/class selectors scraped from devtools, XPath). These break the moment markup shifts.
- If the app genuinely has no accessible locator for an element you need (no role, no label, ambiguous repeated text), do not silently fall back to a brittle selector. Instead:
  1. Use the least-brittle option available (e.g. scope by a stable `id` already present in source, or scope within a labeled/named ancestor), and
  2. Add a one-line comment noting the gap, and recommend — in your response to the user, not just the code — that a `data-testid` or proper `<label for>`/`aria-label` be added to the app for that element.
- Before wiring a new locator into a Page Object, verify it against the real page — run it, or take an accessibility snapshot — rather than trusting a locator recommendation from `exploration-notes.md`, `test-cases.md`, or any other doc at face value. Docs go stale and can be wrong. Two failure shapes this catches that reading the markup alone won't:
  1. **Ambiguous matches** — a locator that looks specific but actually resolves to several elements (e.g. `getByText('Cart')` also matching "Add to Cart" buttons and toast text).
  2. **Phantom associations** — a `<label>` with no `for` attribute and no wrapping `<input>` has no accessible-name link at all, so `getByLabel` silently fails even though a label is visually right next to the field. Confirm the element's actual accessible name before locating by it.

## Assertions

- Every test must assert the real, observable outcome: a value, a count, a navigation, a visible/hidden state, an error message's text. Check against `exploration-notes.md` and the test case's "Expected result" for what that outcome actually is.
- Never write a test that only checks the page didn't throw/crash, or that merely waits for an element without asserting its state (`await expect(locator).toBeVisible()` is fine; a bare `await page.waitForSelector(...)` with no following assertion is not a test).
- Never assert on a value that can't change (a static label, a hardcoded string already baked into both the app and the test with no logic between them) — that proves nothing.
- For a known bug (a regression case from the test matrix), assert the *actual current behavior* and mark the test with a comment `// regression: <short description>, see exploration-notes.md`. Do not use `test.fixme`/`test.skip` to hide it — the point is to catch the day it starts passing differently (i.e. the bug got fixed or got worse).

## Structure

- One spec file per feature area: `login.spec.ts`, `cart.spec.ts`, `checkout.spec.ts`, etc. — matching the exploration-notes.md section names. Do not mix feature areas in one file.
- Each feature area gets a light Page Object (e.g. `pages/login-page.ts`) holding:
  - Locators as readonly properties, defined once.
  - Action methods (`login(email, password)`, `addToCart(productName, qty)`) that compose those locators.
  - No assertions inside the Page Object — assertions stay in the test file.
- Tests call the Page Object's actions and then assert, they don't re-derive locators inline.
- When two or more Page Objects need the same per-entity lookup (e.g. mapping a product's name to its DOM id), define that mapping exactly once — in whichever Page Object owns that entity — and import it from there. Never hand-duplicate or re-derive the same lookup in a second Page Object.
- Keep a consistent parameter convention across sibling Page Objects for the same entity: if one object's methods take a product by `name` (translating to the DOM id internally), a related object for the same entity does too, instead of switching to a raw id at its boundary. A test file should never need to import another Page Object's internal id map just to call a second Page Object's methods.

## Fixtures

- Any shared setup — logging in, seeding a cart, navigating to a starting page — goes in a Playwright fixture (`test.extend`), never copy-pasted across test bodies.
- A fixture that logs in must use the page object's login action and the env-var credentials (see Secrets below), not inline steps.
- If two feature areas need the same setup (e.g. both cart and checkout need a logged-in state), share one fixture between their spec files rather than duplicating it.

## Isolation

- Every test must run independently and pass in any order or in isolation. No test may depend on state left behind by a previous test (an item already in the cart, an already-authenticated session carried over).
- Each test performs its own setup via fixtures — reset/re-establish the starting state at the top of every test rather than assuming a prior test already did it.
- Given this app has no persistent session (see exploration-notes.md: reload returns to the login form), each test that needs to be logged in must log in itself via the shared fixture.

## Secrets

- Credentials always come from environment variables: `process.env.TEST_EMAIL` and `process.env.TEST_PASSWORD`. Never hardcode `demo@techshop.com` / `password123` (or any other credential) directly in a spec file or page object.
- Read them once in the fixture/config, not scattered per-test.
- If the env vars are missing, fail fast with a clear error rather than silently falling back to a hardcoded value.

## Forbidden

- No manual sleeps or arbitrary waits (`page.waitForTimeout(...)`, `setTimeout`, sleep loops). Rely on Playwright's auto-waiting and explicit `expect(...)` polling instead.
- No hardcoded secrets (see Secrets).
- No assertions on values that never change (see Assertions).
- No brittle CSS/structural selectors when an accessible locator is available (see Locators).
- No copy-pasted setup blocks across tests (see Fixtures/Isolation).
- No new locator wired into a Page Object without verifying it resolves to exactly one element with the expected accessible name against the real app (see Locators).
- No duplicated per-entity lookup maps across sibling Page Objects, and no mixed name/id calling conventions between them (see Structure).

## Workflow when asked to write tests

1. Read the relevant test matrix (from `test-case-design.md`'s output) and the relevant `exploration-notes.md` section for that feature.
2. Create or update the feature's Page Object with any locators/actions the new tests need. If it needs the same per-entity lookup as another feature's Page Object (e.g. a product name/id map), import that lookup rather than redefining it (see Structure).
3. Verify every new locator against the running app — or an accessibility snapshot — before relying on it; don't take a doc's locator recommendation on faith (see Locators).
4. Create or update the feature's shared fixture if new setup is needed.
5. Write one test per test-matrix case, named after the case's title, in the feature's spec file.
6. For regression cases, assert current behavior and comment why, per Assertions above.
