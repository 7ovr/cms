# Password Rotation

Set a new `CMS_ADMIN_PASSWORD_HASH` and redeploy to the canonical editor origin. Session signatures depend on both the hash and the session secret. Keep preview credentials, origin, and database separate, and enforce the production origin on deployment aliases.

To roll back code, redeploy it with current credentials. An old deployment can still carry the old credential settings.

## Acceptance Test

Rotate the password with two browsers signed in. Verify both sessions and the old deployment URL reject access.
