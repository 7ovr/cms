# Admin Design System

Design around the editor's task: select a document and language, find the section that appears on the website, edit it, preview it, and publish that translation.

| Decision   | Rule                                                                                                                                                                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Controls   | Compose the shadcn Base UI components in `src/admin/ui`. Keep semantic HTML for headings, forms, landmarks and the preview iframe.                                                                                                                     |
| Hierarchy  | The document title identifies the work. The selected language scopes the edits. Publish names that language. Save draft is secondary. Shared fields have a separate publish action.                                                                    |
| Navigation | Content, SEO, Preview and History represent different tasks. Inside Content, show configured sections directly on desktop and use one labeled select on mobile. Hide section navigation for a single section.                                          |
| Color      | Use neutral surfaces, dark text and a visible focus ring. Warning marks a draft or pending edit, info marks a changed publication, success marks published content, and destructive marks an error. Pair color with text or an accessible state label. |
| Density    | Group labels with their fields. Keep a readable single column for editing, with publication details alongside when space allows. Allow section names to wrap onto additional rows. Keep touch controls at least 44 pixels tall.                        |
| Ownership  | The package stylesheet supplies the tokens to both the admin root and its portals. The host renders the real website in the preview.                                                                                                                   |

## Acceptance Test

Use square corners throughout the admin, including popups. Present empty results and recoverable failures with shadcn Empty. Explain what happened and place the relevant recovery action beside the message. Keep field validation attached to its input.

Show the site logo on its own, using the site name as its accessible label. Align sign-in controls on one edge and keep vertical labels 4px from their inputs. The 7Ovr mark is the default. Set headings in Geist Medium, interface text in Geist, and keyboard shortcuts and technical values in Geist Mono. The package ships the fonts with the admin stylesheet.

Use the same fluid title style for collection and document headings, from 24px on narrow screens to 30px on wide screens. Card headings introduce tasks, field labels name inputs, and helper text explains a consequence or constraint. Use icons with visible text for publishing actions and accessible names for compact preview controls.

Open a document with multiple sections. Switch sections, edit a field, and change back. Verify the unsaved marker and recover the field by its section name. Repeat at a phone width with the labeled select. Tab through the controls, preview the saved draft, then publish one translation and verify the other language's page stays intact.

Use the default button for primary and standalone actions, secondary for supporting actions, and ghost for low-emphasis controls. The admin button has no outline variant.

Use secondary badges for languages and publication states. Pair each publication label with a colored icon so the state is readable without color.

Use short, descriptive model keys such as `home`. Keep field labels short and in title case. Put placement instructions in the field's `help` text.
