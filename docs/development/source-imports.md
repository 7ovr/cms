# Source Imports

Use `@/` for modules inside `src`, including type imports and lazy components. For example, import `Button` from `@/admin/ui/button`. Use public package names for external dependencies. Tests that exercise the compiled package load its published entry points or built files.

TypeScript resolves the alias against `src`. The package build converts it to relative ESM paths in JavaScript and declarations. A consuming website can use its own alias settings.
