# Publication Refresh

Commit a publication before refreshing the site's cached pages. If refresh fails, return the committed revision and show the editor that a refresh is pending. Retrying the refresh must preserve the publication and its history.

## Acceptance Test

Make the refresh callback fail after publish. Confirm the updated revision is live, retry the refresh, and save another edit against that revision. Check the history contains a single publication for the original edit.
