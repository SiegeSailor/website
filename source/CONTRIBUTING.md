# Contributing to Source

Read the [root guide](../CONTRIBUTING.md) first for setup.

> [!important]
> [`CLAUDE.md`](./CLAUDE.md) states what must never break here, where each kind of text lives, and how components are named and styled.

## Adding an Article

Follow the [writing guide](./articles/CLAUDE.md), which covers the file name, the front matter, and the supported Markdown.

## Adding a Page

A page touches up to 5 places, and nothing fails when the sitemap is missed:

1. Create the route under `app/(child)/`
2. Add its path to `ROUTES` in [`settings/constant.ts`](./settings/constant.ts), and its title to `ROUTE_TITLES` in [`settings/content.ts`](./settings/content.ts)
3. Export a `generateMetadata` that builds the title with `createPageTitle`, as [`about/page.tsx`](<./app/(child)/about/page.tsx>) does
4. List it in [`app/sitemap.ts`](./app/sitemap.ts), which `cloudfront-warm.sh` also reads
5. Add a `loading.tsx` beside it when it does real work, except under a dynamic segment such as `[date]`, where it has no effect

## Adding a Component

Create `components/<Name>.tsx`, or `components/<Name>/index.tsx` when it needs a private child, as [`Header/`](./components/Header/) does.

## Adding an Icon

Add the technology to `TECHNOLOGY_TO_ICON` in [`settings/icons.ts`](./settings/icons.ts), which also makes it a valid `technologies` value for an article. Take the icon from `@icons-pack/react-simple-icons`, or a generic 1 from `lucide-react` when the technology has none.

## Changing the Theme

The accent is a petrol-teal defined in [`styles/plugin-heroui.ts`](./styles/plugin-heroui.ts), and links, chips, and diagrams all take it from there:

- **Code Blocks**: `rehype-pretty-code` renders both `github-light` and `github-dark` with `keepBackground: false`, so a block sits on the site's own surface
- **Diagrams**: [`Mermaid.tsx`](./components/Mermaid.tsx) renders in the browser with colors from the `chart` store, which [`helpers/client/chart.ts`](./helpers/client/chart.ts) fills from the theme

## Troubleshooting

A page with no `<title>` in development usually threw an error further up. Next.js appears to render the page before it collects the head, so look for that error rather than a metadata problem.
