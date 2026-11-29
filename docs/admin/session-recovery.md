# Session Recovery

When a session expires during editing, keep pending changes in the open editor. Prompt for the shared password again. After successful sign-in the editor can save the pending changes against the original revision.

## Acceptance Test

Edit a title, expire the session, and save. Sign in again in the same tab. Verify the typed title survives, save it, and reopen the draft.
