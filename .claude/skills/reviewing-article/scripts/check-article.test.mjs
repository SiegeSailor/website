// Run with: node --test ".claude/skills/reviewing-article/scripts/*.test.mjs"
import assert from "node:assert/strict";
import { test } from "node:test";

import { check, findNames, missingLines, namesOf } from "./check-article.mjs";

const site = {
  categories: ["DevOps"],
  technologies: ["Git"],
  statuses: ["Draft", "Ready", "Archived"],
  callouts: ["fact", "note", "warning"],
  dates: ["2025-01-01"],
  hasImage: (target) => target.endsWith("Real-Photo.png"),
};
const rules = (text) => [
  ...new Set(check("2026-01-02", text, site).findings.map(({ rule }) => rule)),
];
const article = (front, body) => `---\n${front}\n---\n\n${body}\n`;
const FRONT =
  'title: A Plain Title\ncategory: DevOps\nstatus: Ready\ntechnologies: ["Git"]';

test("a clean article has no findings", () => {
  const body = [
    "The summary.",
    "<!-- description -->",
    "### Opening",
    "See [the old one](/blog/2025-01-01#anchor) and ![Real-Photo](/images/2026-01-02/Real-Photo.png).",
    "## Section",
    "### Subsection",
    "- **Point**: No period",
    ":::note",
    "A callout.",
    ":::",
    '```json title="./a.json"',
    '{ "a": 1 }',
    "```",
  ].join("\n\n");
  assert.deepEqual(rules(article(FRONT, body)), []);
});

test("every rule fires on the article that breaks it", () => {
  const front =
    'title: "Symbols & Co"\ncategory: New\nstatus: Done\ntechnologies: ["Nope"]';
  const body = [
    "<!-- description -->",
    "## Fine",
    "#### Too Deep",
    "## What?",
    "**Bold Heading**",
    "- A bullet with a period.",
    ":::danger",
    ":::",
    "![x](/images/2020-01-01/Real-Photo.png) ![x](/images/2026-01-02/lower.png)",
    "[gone](/blog/1999-01-01) mail me at someone@example.com",
    "```",
    "# a comment inside a block is not a heading",
    "```",
    "```json",
    "{ broken",
    "```",
  ].join("\n\n");
  assert.deepEqual(rules(article(front, body)).sort(), [
    "bold-heading",
    "bullet-period",
    "callout-type",
    "category",
    "code-syntax",
    "description",
    "fence-language",
    "heading-level",
    "heading-symbols",
    "image-location",
    "image-missing",
    "image-name",
    "internal-link",
    "sensitive",
    "status",
    "technologies",
    "title",
  ]);
});

test("a repository's names are found however they are spelled", () => {
  const names = namesOf(
    "Secret-Tool",
    "git@host.example:acme-group/secret-tool.git",
  );
  assert.deepEqual(names, ["secret-tool", "acme-group"]);
  assert.deepEqual(
    findNames("Fine.\nI built Secret Tool at acme_group.", names).map(
      ({ line, name }) => `${line} ${name}`,
    ),
    ["2 secret-tool", "2 acme-group"],
  );
});

test("an excerpt reports only the lines its file does not hold", () => {
  const file = "def run():\n    return 1\n";
  assert.deepEqual(
    missingLines(["def run():", "    # ...", "    return 2"], file),
    ["return 2"],
  );
});

test("the style numbers count what the writer would", () => {
  const body = [
    "It rained, so I stayed.",
    "<!-- description -->",
    "## The Plan",
    '```json title="./a.json"',
    "{}",
    "```",
  ].join("\n\n");
  const { stats, ending, titled } = check(
    "2026-01-02",
    article(FRONT, body),
    site,
  );
  assert.deepEqual(
    [stats.soClauses, stats.articleHeadings, ending, titled[0].title],
    [1, 1, "code", "./a.json"],
  );
});
