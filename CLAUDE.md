# Repository Conventions

## Product

Design for a developer handing a Next.js site to a client. Webovr's workflow is one example. The developer or coding agent owns fixed pages, routes, layouts, and field definitions. The client edits copy, images, and translations, and can create, edit, publish, and delete posts. Draft saves are manual. Preview shows the saved draft. Publishing requires confirmation.

Tie each feature to a site setup or editing task. Use Payload for architectural reference where it helps.

[Contributor Setup](maintainers/README.md)

## Code and Tests

- Build admin controls with the shadcn/ui Base UI preset. Follow the [Shadcn Skill](.agents/skills/shadcn/SKILL.md) and [Admin Design System](maintainers/design-system.md).
- Review admin code against an editor workflow or measurable cost. Use [Vercel React Best Practices](.agents/skills/vercel-react-best-practices/SKILL.md) and [Vercel Composition Patterns](.agents/skills/vercel-composition-patterns/SKILL.md).
- Import internal TypeScript modules through `@/`. Use lowercase kebab-case filenames except where tools require a name like `README.md`. [Source Imports](maintainers/source-imports.md) / [File Naming](maintainers/file-naming.md)
- Keep code free of comments. Use descriptive names and put design rationale in the relevant rule. [Code Clarity](maintainers/code-clarity.md)
- Give operations explicit inputs and observable results. Isolate external services. Pair each module with a test beside it, such as `routing.ts` and `routing.test.mjs`. [Testable Code](maintainers/testable-code.md) / [Test Location](maintainers/test-location.md)

## Writing and Commits

Use CMS or Content Management System in prose and `@7ovr/cms` in commands and imports. Use title case for documentation link labels. Separate items with slashes or visual dividers. Avoid em dashes throughout the repository. [Text Separators](maintainers/text-separators.md)

Use Conventional Commits with an imperative subject, such as `docs: shorten setup` or `fix(admin): align controls`.
