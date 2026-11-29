# AGENTS.md

## Write for the human reader

Make the code easy for a teammate to understand and verify. When readability and runtime efficiency trade off, choose the clearer implementation. Optimize when measurements show a bottleneck or the task sets a performance requirement. If the optimization makes the code harder to follow, explain the reason where it matters.

- Use names that tell the reader what a value represents or what a function does. Match the terminology used elsewhere in the project.
- Give the code room to breathe. Use blank lines between distinct steps, split dense expressions into named intermediate values, and expand conditional logic when the branches need to be read separately.
- Keep decisions close to the code they affect. Extract a helper when its name captures a distinct operation and makes the caller easier to read.
- Make control flow visible. A reader should be able to trace the usual path, see why each branch exists, and find where state changes or errors are handled.
- Use comments to explain constraints or decisions that the code alone cannot convey.

Before finishing, read the diff as a teammate would. Trace the main path and each failure path you changed. Expand or rename anything that makes the reader stop and reconstruct what happens.

## Testing

Run only the tests explicitly provided for the task. Skip end-to-end testing unless the user explicitly provides an end-to-end test to run.

A human should test the result before accepting it. In your handoff, describe what the human should verify, including any behavior you changed that the provided tests did not cover.
