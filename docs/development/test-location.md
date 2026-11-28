# Test Location

Place a test in the same directory as its module and match the module's basename. For example, `src/editor/index.test.mjs` exercises the editor entry point. A test that checks the installed package belongs beside its package entry point and runs against the packed artifact in CI.

## Acceptance Test

Find the module's test by looking beside its implementation. Run the suite and verify the corresponding test is discovered.
