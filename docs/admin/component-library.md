# Admin component library

## Rule

Build the packaged admin with shadcn/ui registry components from the Base UI `base-nova` preset used in the website kits. Ship the components and their compiled styles with the CMS so every host can render the editor by importing `@7ovr/cms/admin.css`.

## Acceptance test

Install the packed CMS in the Next.js fixture. Using only the packaged stylesheet, sign in, select a translation, edit a field, and navigate the editor tabs with the keyboard. Check the focus indicator, selected tab, and open menu in the browser.
