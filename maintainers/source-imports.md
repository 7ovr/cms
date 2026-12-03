# Source Imports

Use `@/` for internal imports under `src`, including types and lazy components. Use external package names for dependencies. Tests of built artifacts use compiled files or published entry points.

TypeScript resolves `@/` against `src`. The build rewrites the alias in ESM and declarations so sites can use their own aliases.
