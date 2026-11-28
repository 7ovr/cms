# Repository Conventions

## Code and Tests

- Place each test beside the file it exercises. Match the module name, as in `routing.ts` and `routing.test.mjs`. [Test Location](docs/development/test-location.md)
- Use lowercase kebab-case for file and directory names. Preserve required names such as `CLAUDE.md` and `README.md`. [File Naming](docs/development/file-naming.md)
- Write code without comments. Use descriptive names and clear control flow. Move design rationale into the relevant rule document. [Code Clarity](docs/development/code-clarity.md)
- Write testable code. Give each operation explicit inputs and observable results. Keep external services at boundaries that tests can exercise. [Testable Code](docs/development/testable-code.md)

## Commit Messages

Always use Conventional Commits. Write the subject as `type: description` or
`type(scope): description`. Use a clear, concise description in the imperative
mood. Never use em dashes in the subject, body, or footer.

Example: `docs: document commit conventions`

Never use em dashes in any repository file.

## Documentation

Use title case for documentation link labels. Refer to the project as CMS or
Content Management System. Use the exact package name in install commands and imports.
