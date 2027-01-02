# Source

The website itself, a TypeScript, Tailwind CSS, and HeroUI application on the Next.js App Router. It is a deliberately minimal blog with a searchable article list, a compact `/about` page, and clean article pages.

## Structure

Each folder in `source/` holds 1 kind of thing:

- [`app/`](./app/): The routes, plus `manifest.ts`, `robots.ts`, `sitemap.ts`, and the error and loading boundaries
- [`articles/`](./articles/): The articles, as Markdown read from disk at build time
- [`components/`](./components/): Small, focused components
- [`helpers/`](./helpers/): Shared functions, with `server/` for the server only and `client/` for the browser only
- [`public/`](./public/): Static assets, with an article's images in `public/images/<YYYY-MM-DD>/`
- [`settings/`](./settings/): Constants and route paths, site copy, metadata and fonts, and icons
- [`stores/`](./stores/): The Zustand stores, `article` for the article list and `chart` for the diagram colors
- [`styles/`](./styles/): Global CSS and the HeroUI theme

## Routes

Every route is exported as a static file:

- `/`: An intro and the article list, grouped by year. Its filters live in the URL, e.g., `/?q=release&category=DevOps&tech=GitLab,NPM`, so a link can open it pre-filtered
- `/about`: The profile
- `/blog`: A redirect to `/`
- `/blog/<YYYY-MM-DD>`: 1 article, with its sections, its neighbors, and its comments
- `/feed.xml`: The RSS feed

## Components

`Provider` sets up HeroUI and the theme, `Entry` loads the article list into its store, and `Header` and `Footer` wrap every page. An article page is built from these:

- **`Comments`**: Calls `/api/comments` from the browser, which [`infrastructure/`](../infrastructure/README.md#how-a-comment-is-served) serves outside the export. A comment is GitHub Markdown, sanitized by `remark-html`, so raw HTML and `javascript:` links are dropped
- **`Markdown`**: Renders the article with `Callout`, `Code`, `Heading`, `Link`, `Mermaid`, and `ModalImage`. Images and diagrams enlarge in `ZoomPanModal`
- **`MoreArticles`**: Links up to 5 articles from the same category, beside the article on wide screens and below it on narrow ones
- **`TableOfContents`**: Lists the headings and the comments, beside the article on wide screens and in a disclosure on narrow ones

## Configuration

The rest of the code depends on these choices in [`next.config.mjs`](./next.config.mjs):

- **Development Proxies `/api/*` to the Live Site**: `npm run watch` shows real comments, and a comment posted locally is real and waits for moderation
- **SVGs Import as React Components**: Add `?url` to the import for a plain URL instead
- **The Export Lands in `export/`**: Not in Next.js's default `out/`, and every deploy syncs it
- **`typedRoutes` Checks Paths**: A link to a route that does not exist is a type error

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) to work on it.
