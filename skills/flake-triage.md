# Flake Triage

Instructions for deciding whether a failing test reveals a REAL BUG or is a FLAKY TEST. Follow this checklist, in order, whenever given a test failure, before concluding anything.

## 1. Consistency

Re-run the failing test. If it's not already clear whether the failure is consistent or intermittent, ask to re-run it a few times (3+) before concluding — don't classify off a single run.

- Fails every run → leans **real bug**.
- Fails only sometimes → leans **flaky**.

## 2. Cause

Look at what actually failed:
- Does the failure show the **app** behaving wrong (wrong value rendered, error shown, navigation didn't happen, state didn't update)?
- Or does it show the **test** timing out, racing the app, or relying on a fragile/ambiguous locator?

## 3. Evidence

Open the Playwright trace for the failure and check which of these it actually shows:
- The app reached a genuinely broken state (wrong DOM/value/response present at the time of the assertion) → supports real bug.
- The test looked before the app was ready, raced a transition, or matched the wrong element → supports flaky.

Don't guess — the trace must back the conclusion, not just the error message.

## 4. Classification

After 1–3, state clearly, as its own line: **"REAL BUG"** or **"FLAKY TEST"**. Don't hedge or leave it ambiguous — if evidence is genuinely mixed, say so, but still pick the more likely classification and name what's unresolved.

## 5. Recommendation

- **REAL BUG** → use the `bug-reporting` skill to write it up. Do not just describe the bug inline.
- **FLAKY TEST** → name the specific fix (e.g. "replace CSS locator with `getByRole`", "remove `waitForTimeout`, rely on `expect(...).toBeVisible()`", "test isolation issue — fixture doesn't reset cart state"). Do not file a bug report for a flaky test.

## Forbidden

- No classification without working through Consistency → Cause → Evidence in order.
- No concluding "flaky" or "real bug" from a single run when consistency was actually unclear — re-run first.
- No filing a bug report for something classified as flaky, and no silently patching a test for something classified as a real bug.
