# Bug Reporting

Instructions for turning a failing test and its trace into a developer-ready bug report. Follow these steps whenever asked to report a bug.

## Inputs required before starting

1. The failing test (file + test name) and its result/error output.
2. The Playwright trace for the failing run (trace.zip / trace viewer URL) and any screenshot captured on failure.

If a trace doesn't exist for the failure, say so and recommend re-running with tracing enabled rather than writing the report from memory or assumption.

## Required report structure

Every bug report uses exactly this structure, in this order:

```
## Title
<specific, behavioral — see Title below>

## Environment
- App version: <broken> (<fixed, if known>)
- Browser: <name + version>
- URL: <exact URL where the bug occurs>

## Steps to Reproduce
1. ...
2. ...

## Expected Result
<one sentence: what should have happened>

## Actual Result
<one sentence: what actually happened>

## Severity
<Critical | High | Medium | Low> — <one-line justification>

## Evidence
- Trace: <path/link to the Playwright trace>
- Screenshot: <path/link, if captured>

## Self-check
Could a developer reproduce this from the steps alone? <Yes/No — if No, the report is not done; go back and fix Steps to Reproduce until it is Yes.>
```

Rules:
- **Title**: names the specific behavior that's broken, phrased as "<element/subject> <does not/incorrectly does> <behavior>". Never a vague summary like "checkout broken" or "login issue". E.g. "Proceed to Checkout button does not respond to click", not "checkout broken".
- **Environment**: app version must note both the broken version and the fixed version if one is known (e.g. a deploy/commit where it's expected to be resolved). Never omit browser or URL — pull the exact URL from the trace, don't paraphrase it.
- **Steps to reproduce**: numbered, concrete, and literal — exact clicks, exact typed values, exact navigation. Written so someone who never saw the test run could follow them and land on the same failure. Pull these from the trace/test steps, don't reconstruct from memory.
- **Expected result** and **Actual result** are always two separate fields. Never collapse them into one sentence ("expected X but got Y" is not acceptable — write them as two labeled fields even if that feels redundant).
- **Severity**: one of Critical / High / Medium / Low, always paired with a one-line justification tied to actual impact (blocks a core flow, no workaround, affects all users vs. an edge case). Never give a severity with no justification.
- **Evidence**: always reference the Playwright trace by path/link. Include the screenshot if the run produced one; if none was captured, say so explicitly rather than omitting the line.

## Forbidden

- No vague or mechanism-free titles ("X is broken", "issue with Y").
- No merged Expected/Actual sentence.
- No severity without justification.
- No steps that assume knowledge only the report's author has (an implicit prior state, an undocumented click).
- No evidence section that silently drops the trace reference.

## Final self-check (required before the report is done)

Ask: "Could a developer reproduce this from the steps alone?"
- If yes, the report is done.
- If no, identify what's missing (a precondition, an exact value, a missing click) and rewrite Steps to Reproduce until the answer is yes. Do not submit a report where the answer is no.
