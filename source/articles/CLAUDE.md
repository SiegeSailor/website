# CLAUDE.md — Articles

The writing guide for the articles in `source/articles/`, 1 file per article named `YYYY-MM-DD.md`. [`../CLAUDE.md`](../CLAUDE.md) covers the rest of the workspace.

Follow every rule here. Ask before proceeding when a rule is unclear for the article at hand, and say so when 1 reads as ambiguous or contradictory.

## Voice

Half professional, half conversational, with the occasional international software engineer joke. Use the first person for personal experience, prefer specific details and numbers over generalities, and name companies, technologies, and tools with links. Read a few neighboring articles before starting, since they are the style reference.

## Workflow

An article goes from a date to `status: Ready` in 5 steps:

1. **Date**: Take the draft date from the prompt, read anything related in the git-ignored `source/input/`, and fetch what the web can add
2. **Create**: Write `source/articles/<YYYY-MM-DD>.md`, and copy any images used from `source/input/` to `source/public/images/<YYYY-MM-DD>/`, named `Pascal-Case.ext`, e.g., `Branch-Name-LTS.png`
3. **Write**: Put a brief summary before `<!-- description -->`, giving the history behind the article and its conclusion, and the main content after it
4. **Verify**: Reread against this guide, run `npm run watch`, open `http://localhost:3000/blog/<YYYY-MM-DD>`, and confirm the terminal shows no error
5. **Review**: Run the `reviewing-article` skill, which fixes what is clear, and take what it leaves open to the author before setting `status: Ready`

## Front Matter

`getArticleByFilename` in [`../helpers/server/article.ts`](../helpers/server/article.ts) fails the build when any of these is missing or invalid:

- `category`: An existing category from the other articles where 1 fits, matching its case
- `status`: `Draft`, `Ready`, or `Archived`
- `technologies`: At least 1 name from [`../settings/icons.ts`](../settings/icons.ts), matching its case, or [a new one](../CONTRIBUTING.md#adding-an-icon)
- `title`: Plain words without symbols

## Structure

Sections carry the article, so a reader can follow it from the headings alone:

- `## <heading>` for main sections, and `###` only under one or to open the article
- Headings concise, descriptive, and free of symbols
- Keep the conclusion brief, or skip it when it adds nothing

## Markdown

[`../components/Markdown.tsx`](../components/Markdown.tsx) renders the articles, so check it and [`../helpers/plugin.ts`](../helpers/plugin.ts) for what is supported:

- ` `` ` around inline code and mathematical expressions
- ` ```<language> ` for code blocks, with `title="/path/to/<filename>"` when the block refers to a file
- `:::<type>` for callouts, with the types in [`../components/Callout.tsx`](../components/Callout.tsx)
- `[<title>](/blog/YYYY-MM-DD#anchor)` for internal links, the anchor optional
- `[Company Name](URL)` for companies, and a path relative to the repository root when referring to a file
- Mermaid diagrams where a diagram beats a paragraph

### Bullet Points

The shape of a bullet depends on what the points share:

- `- **<title>**: <description>` when the points share a topic
- `- [title](link): <description>` when there is a reference to link
- `- <description>` when the points are sentences that do not generalize
- `1.` instead of `-` for a process

## Don'ts

These are the slips that come up most:

- Don't be verbose
- Don't end a bullet point with `.`
- Don't use `**<title>**` as a heading
