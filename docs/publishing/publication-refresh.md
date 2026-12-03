# Publication Refresh

Publish, unpublish, and move-to-Trash record pending refreshes in the same transaction as the change. The refresh callback runs after commit. If it fails, retry from the workspace, even after a reload or server restart. Retrying preserves drafts and publication history.

## Acceptance Test

Fail the callback after publishing and retry. Verify the live page updates and history contains one publication. For persistent recovery, also test reopening the workspace and finishing an older retry while a newer refresh is pending.
