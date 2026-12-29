# CLAUDE.md — Source

The Next.js application. [`README.md`](./README.md) describes its structure, routes, and configuration, and [`CONTRIBUTING.md`](./CONTRIBUTING.md) the steps to add a page, a component, or an icon. Check [`package.json`](./package.json) for exact dependency versions and use the matching APIs.

## Constraints That Must Never Break

Breaking either one ships a site that builds locally and fails in production:

- **Everything under `app/` Must Survive `output: "export"`**: No Server Actions, no API routes, and no request-time rendering, and a route handler must be static, as [`feed.xml`](./app/feed.xml/route.ts) is. The deployment is an export synced to S3, so a dynamic route does not fail loudly, it just never ships
- **`settings/content.ts` Is Server-Only**: Its accessors are `async` and read on the server, so pass what a client component needs down from a server parent. `app/global-error.tsx` must be a client component, so it carries a literal title instead

## Content

No page hard-codes a name, a tagline, a title, or a link. Text comes from 1 of 2 places:

- **[`helpers/server/article.ts`](./helpers/server/article.ts)**: Reads [`articles/`](./articles/) from disk and validates the front matter
- **[`settings/content.ts`](./settings/content.ts)**: Holds the rest, through `getSite()` for the header, the footer, and every `<head>`, `getHome()` for the home page, and `getAbout()` for `/about`

These stay in code on purpose:

- **Icon Maps**: `MEDIA_TO_ICON` and `TECHNOLOGY_TO_ICON` in [`settings/icons.ts`](./settings/icons.ts), because they import React components
- **Interface Copy**: Button labels, the search placeholder, callout titles, and the error pages
- **Route Paths**: `ROUTES` in [`settings/constant.ts`](./settings/constant.ts), because a typed path turns a typo into a type error

## Components and Styling

These keep every component small and right in both themes:

- **Keep 1 Visual Job per Component**: Compose components in `Markdown` or a page rather than growing a mode flag
- **Name Components in PascalCase**: And every other file and folder in kebab-case
- **Pass Content as Props**: From a server parent
- **Style with Theme Tokens**: HeroUI's `default-*`, `foreground`, and `primary`, never a literal color
