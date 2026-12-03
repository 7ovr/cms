# Publication Refresh

The refresh callback runs after the database commit. If refresh fails after publishing, use **Retry refresh** in the open editor. The publication is already saved. Retrying preserves drafts and history.

The planned recovery flow also stores pending refreshes for publish, unpublish, and move-to-Trash in the same transaction as the change. This will allow a retry from the collection list after a reload or server restart.

## Acceptance Test

Fail the callback after publishing and retry. Verify the live page updates and history contains one publication. For persistent recovery, also test reopening the workspace and finishing an older retry while a newer refresh is pending.
