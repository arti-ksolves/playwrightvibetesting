# Test Case Design

Instructions for designing a test matrix for a feature of this app. Follow these steps whenever asked to design test cases for a flow (Login, Catalog, Cart, Checkout, or any future flow).

## Inputs required before starting

1. The feature/flow name.
2. The relevant section(s) of `exploration-notes.md` for that flow. Read it first — do not invent behavior. Every case must trace back to something actually observed (a selector, a flow step, or a surprise) in that file, not a generic guess about how a typical e-commerce app "should" work.

If exploration notes for the feature don't exist yet, say so and recommend running the exploration step first rather than guessing at the app's behavior.

## Required categories

Every feature gets a test matrix with exactly three categories, every time:

- **Positive** — the feature works as intended with valid input. Cover the documented happy-path "Flows" steps from the exploration notes.
- **Negative** — invalid input is rejected: empty required fields, wrong values, malformed formats. Base these on what the exploration notes show the app *should* reject, even if (per Surprises) it currently doesn't — a negative case can still be written if the correct behavior is obvious, with the current gap captured as a regression case (see below).
- **Edge** — boundaries: minimums/maximums, zero, one-below-minimum, one-above-maximum, past/expired dates, maximum field length, empty cart, single-vs-multiple items, duplicate submissions.

Do not skip a category because the app "doesn't seem to need it" — if a category genuinely has no applicable case for this feature, say so explicitly rather than omitting it silently.

## Required case format

Every case uses exactly this structure, in this order:

```
### <ID>: <Title>
- **Preconditions:** ...
- **Steps:**
  1. ...
  2. ...
- **Expected result:** ...
```

Rules:
- **ID**: `<FLOW-PREFIX>-<CATEGORY-LETTER><NUMBER>`, e.g. `LOGIN-P1`, `LOGIN-N2`, `LOGIN-E1` (P = Positive, N = Negative, E = Edge). Numbers restart at 1 within each category.
- **Title**: describes the *behavior being verified*, not the mechanics. Phrase it as "<subject> <verb> <condition>", e.g. "Login rejects empty password", "Cart quantity cannot go below 1", "Checkout accepts valid card and confirms order". Never title a case "Test login" or "Check cart" — that's a mechanism, not a behavior.
- **Preconditions**: concrete starting state (logged in/out, cart contents, which page), not "the app is running."
- **Steps**: numbered, concrete actions a tester or script can follow literally (what to type, what to click) — reuse the exact selectors/labels documented in the exploration notes' Selectors table where relevant.
- **Expected result**: one observable outcome (what appears, what navigates, what value is shown) — specific enough that a script's assertion could be written directly from it.

## Known-bug handling

Before finalizing the matrix, cross-reference every "Surprises" entry for this feature in the exploration notes. For each one:

- Add a case documenting the *currently broken* behavior, clearly marked as a **planned regression case** — i.e., a case that is expected to fail (or assert the bug) until the bug is fixed, not a case the tester got wrong.
- Mark it in the title and expected result, e.g.:

```
### CART-R1: [REGRESSION] Cart total does not update when quantity changes
- **Preconditions:** Logged in, cart contains 1 item at quantity 1.
- **Steps:**
  1. Open the Cart page.
  2. Change the quantity input for the item to 3 and tab away.
- **Expected result (current, buggy behavior):** Subtotal and Total remain unchanged (known bug — see exploration-notes.md). Once fixed, this case should be rewritten as a Positive case asserting the total recalculates correctly.
```

Regression cases get their own `R` category letter (e.g. `LOGIN-R1`) and a `## Regression (known bugs)` section at the end of the matrix, separate from Positive/Negative/Edge — do not bury them inside the other three categories.

## Output structure

Produce the matrix as:

```
# <Feature> Test Cases

## Positive
(cases)

## Negative
(cases)

## Edge
(cases)

## Regression (known bugs)
(cases, one per relevant Surprise in the exploration notes)
```

Keep case count proportional to what the exploration notes actually documented — do not pad with speculative cases for behavior that was never observed or described. If the notes are thin for a category, write fewer, accurate cases rather than invented ones.
