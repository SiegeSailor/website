// Checks 1 article against the rules of source/articles/CLAUDE.md that a regular
// expression can decide, and prints the numbers the reviewers compare. Given the
// repositories the article describes, it also prints their facts and notices,
// where their names show in the article, and how each excerpt differs from its file.
// Usage: node check-article.mjs <YYYY-MM-DD> [--repository <path>]...
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import matter from "gray-matter";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const ARTICLES = join(ROOT, "source/articles");
const PUBLIC = join(ROOT, "source/public");

const NAME = /^\d{4}-\d{2}-\d{2}$/;
const PLAIN = /^[\p{L}\p{N} .-]+$/u;
const PASCAL = /^[A-Z0-9][A-Za-z0-9]*(-[A-Z0-9][A-Za-z0-9]*)*\.[a-z0-9]+$/;
const LONG_SENTENCE = 35;
// What a public page should never carry, whatever the article is about.
const SENSITIVE = [
  ["email address", /[\w.+-]+@[\w-]+\.[\w.-]+/],
  ["private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  [
    "access token",
    /\b(AKIA[0-9A-Z]{16}|gh[pousr]_\w{20,}|glpat-[\w-]{20,}|sk-[\w-]{20,})/,
  ],
  [
    "private network address",
    /\b(10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)\b/,
  ],
];
const run = (command, args, input) =>
  spawnSync(command, args, { input, encoding: "utf8" });
// A language missing here, or whose interpreter is missing, is not checked.
const PARSERS = {
  json: (code) => JSON.parse(code),
  yml: (code) => matter(`---\n${code}\n---\n`),
  yaml: (code) => matter(`---\n${code}\n---\n`),
  python: (code) => {
    const { status, stderr } = run(
      "python3",
      ["-c", "import ast,sys; ast.parse(sys.stdin.read())"],
      code,
    );
    if (status) throw new Error(stderr.trim().split("\n").at(-1));
  },
  shell: (code) => {
    const { status, stderr } = run("bash", ["-n"], code);
    if (status) throw new Error(stderr.trim().split("\n")[0]);
  },
};
PARSERS.bash = PARSERS.sh = PARSERS.shell;

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
};
const words = (text) => text.split(/\s+/).filter(Boolean).length;
const plain = (text) =>
  text.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*_]/g, "");

/** The names a repository goes by: its folder, and each part of its remote's path. */
export function namesOf(folder, remote = "") {
  const path = remote
    .replace(/\.git$/, "")
    .replace(/^(\w+:\/\/)?([^@/]+@)?[^:/]+[:/]/, "");
  return [
    ...new Set([folder, ...path.split("/")].map((name) => name.toLowerCase())),
  ].filter((name) => name.length > 3);
}

/** Where a name shows in the text, reading "-", "_", and a space as the same. */
export function findNames(text, names) {
  const patterns = names.map((name) => [
    name,
    new RegExp(
      name
        .split(/[-_ ]/)
        .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("[-_ ]?"),
      "i",
    ),
  ]);
  return text
    .split("\n")
    .flatMap((line, index) =>
      patterns
        .filter(([, pattern]) => pattern.test(line))
        .map(([name]) => ({ line: index + 1, name })),
    );
}

/** The lines of an excerpt that its file does not hold, omission marks aside. */
export function missingLines(code, file) {
  const held = new Set(file.split("\n").map((line) => line.trim()));
  return code
    .map((line) => line.trim())
    .filter(
      (line) => line && !/^(#|\/\/)? ?\.\.\.$/.test(line) && !held.has(line),
    );
}

/**
 * Pure, so the test can feed it a string. `site` holds what the repository
 * allows: categories, technologies, statuses, callouts, dates, and hasImage().
 */
export function check(date, text, site) {
  const findings = [];
  const add = (level, rule, line, message) =>
    findings.push({ level, rule, line, message });
  const lines = text.split("\n");

  if (!NAME.test(date)) add("error", "filename", 0, "Must be YYYY-MM-DD.md");

  let data = {};
  try {
    ({ data } = matter(text));
  } catch (error) {
    add("error", "front-matter", 1, `Does not parse: ${error.message}`);
  }
  if (typeof data.title !== "string" || !data.title)
    add("error", "title", 1, "Must be a non-empty string");
  else if (!PLAIN.test(data.title))
    add("error", "title", 1, `Has a symbol: ${data.title}`);
  if (!site.statuses.includes(data.status))
    add("error", "status", 1, `Must be 1 of ${site.statuses.join(", ")}`);
  if (!Array.isArray(data.technologies) || !data.technologies.length)
    add("error", "technologies", 1, "Must be a non-empty list");
  else
    for (const technology of data.technologies)
      if (!site.technologies.includes(technology))
        add("error", "technologies", 1, `Not in icons.ts: ${technology}`);
  if (typeof data.category !== "string" || !data.category)
    add("error", "category", 1, "Must be a non-empty string");
  else if (!site.categories.includes(data.category))
    add("warn", "category", 1, `No other article uses: ${data.category}`);

  const body = lines.findIndex((line, index) => index && line === "---") + 1;
  const prose = [];
  const sentences = [];
  const acronyms = new Map();
  const stats = { sections: 0, codeBlocks: 0, images: 0, links: 0 };
  const titled = [];
  let articleHeadings = 0;
  let fence = null;
  let marker = 0;
  let descriptionWords = 0;

  for (let index = body; index < lines.length; index++) {
    const line = lines[index];
    const at = index + 1;

    if (fence) {
      if (line.trim() === "```") {
        const parse = PARSERS[fence.language];
        try {
          parse?.(fence.code.join("\n"));
        } catch (error) {
          add(
            "warn",
            "code-syntax",
            fence.line,
            `The ${fence.language} block does not parse, which is fine for an excerpt: ${error.message.split("\n")[0]}`,
          );
        }
        if (fence.title) titled.push(fence);
        fence = null;
      } else fence.code.push(line);
      continue;
    }
    if (line.startsWith("```")) {
      const language = line.slice(3).split(/\s/)[0];
      if (!language)
        add("error", "fence-language", at, "Code block has no language");
      const title = line.match(/title="([^"]+)"/)?.[1];
      fence = { language, title, line: at, code: [] };
      stats.codeBlocks++;
      continue;
    }

    for (const [name, pattern] of SENSITIVE)
      if (pattern.test(line))
        add("warn", "sensitive", at, `Looks like a ${name}`);

    if (line.trim() === "<!-- description -->") {
      if (++marker === 1) descriptionWords = words(prose.join(" "));
      continue;
    }
    const heading = line.match(/^(#+) (.*)$/);
    if (heading) {
      const [, level, title] = heading;
      if (level.length !== 2 && level.length !== 3)
        add(
          "error",
          "heading-level",
          at,
          `Use ## for a section, and ### under one or to open the article: ${line}`,
        );
      if (!PLAIN.test(title))
        add("error", "heading-symbols", at, `Has a symbol: ${title}`);
      if (level.length === 2) stats.sections++;
      if (/^(The|An?) /.test(title)) articleHeadings++;
      continue;
    }
    if (/^\*\*[^*]+\*\*:?$/.test(line.trim()))
      add("error", "bold-heading", at, "Bold text is standing in as a heading");
    const callout = line.match(/^:::(\S+)/);
    if (callout && !site.callouts.includes(callout[1]))
      add("error", "callout-type", at, `Not in Callout.tsx: ${callout[1]}`);

    for (const [, target] of line.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)) {
      stats.images++;
      const [, folder, file] = target.match(/^\/images\/([^/]+)\/(.+)$/) ?? [];
      if (folder !== date)
        add(
          "error",
          "image-location",
          at,
          `Not in /images/${date}/: ${target}`,
        );
      else if (!PASCAL.test(file))
        add("error", "image-name", at, `Not Pascal-Case: ${file}`);
      if (!site.hasImage(target))
        add("error", "image-missing", at, `No file at public${target}`);
    }
    for (const [, target] of line.matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)\)/g)) {
      stats.links++;
      const post = target.match(/^\/blog\/([^#/]+)/)?.[1];
      if (post && !site.dates.includes(post))
        add("error", "internal-link", at, `No article ${post}`);
    }

    const text = plain(line.replace(/^\s*([-*]|\d+\.) /, ""));
    if (/^\s*([-*]|\d+\.) /.test(line)) {
      if (/\.$/.test(line.trim()))
        add("error", "bullet-period", at, "Bullet ends with a period");
    } else if (/^[^|:<!>\s]/.test(line)) {
      for (const sentence of text.split(/(?<=[.!?])\s+/))
        sentences.push({ line: at, words: words(sentence) });
    }
    if (!/^(\||:::)/.test(line)) prose.push(text);
    for (const [acronym] of text.matchAll(/\b[A-Z]{2,}\b/g))
      acronyms.set(acronym, (acronyms.get(acronym) ?? 0) + 1);
  }

  if (marker !== 1)
    add("error", "description", 0, "Needs exactly 1 <!-- description -->");
  else if (!descriptionWords)
    add("error", "description", 0, "Needs a summary before the marker");
  if (fence)
    add("error", "fence-language", fence.line, "Code block never closes");

  stats.words = words(prose.join(" "));
  stats.descriptionWords = descriptionWords;
  stats.wordsPerSentence = sentences.length
    ? Math.round(
        sentences.reduce((sum, sentence) => sum + sentence.words, 0) /
          sentences.length,
      )
    : 0;
  // What the writer would otherwise count by eye.
  stats.soClauses = prose.join(" ").split(", so ").length - 1;
  stats.articleHeadings = articleHeadings;
  const last = lines.findLast((line) => line.trim()) ?? "";
  const ending = last.startsWith("```")
    ? "code"
    : last.startsWith("|")
      ? "table"
      : last.startsWith(":::")
        ? "callout"
        : /^\s*([-*]|\d+\.) /.test(last)
          ? "list"
          : "paragraph";
  return {
    title: data.title,
    status: data.status,
    findings,
    stats,
    ending,
    titled,
    long: sentences
      .filter((sentence) => sentence.words > LONG_SENTENCE)
      .sort((a, b) => b.words - a.words),
    acronyms: [...acronyms].sort(([a], [b]) => a.localeCompare(b)),
  };
}

function loadSite() {
  const source = (path) => readFileSync(join(ROOT, "source", path), "utf8");
  const dates = readdirSync(ARTICLES)
    .filter((name) => /^\d{4}-\d{2}-\d{2}\.md$/.test(name))
    .map((name) => name.slice(0, -3));
  const icons = source("settings/icons.ts").match(
    /TECHNOLOGY_TO_ICON = \{([\s\S]*?)\n\}/,
  )?.[1];
  const site = {
    dates,
    technologies: [
      ...(icons ?? "").matchAll(/^\s*(?:"([^"]+)"|([\w$]+)):/gm),
    ].map(([, quoted, bare]) => quoted ?? bare),
    statuses: JSON.parse(
      source("settings/constant.ts").match(/STATUS = (\[.*?\])/)?.[1] ?? "[]",
    ),
    callouts: [
      ...new Set(
        [...source("components/Callout.tsx").matchAll(/^\s+(\w+): "/gm)].map(
          ([, type]) => type,
        ),
      ),
    ],
    hasImage: (target) => existsSync(join(PUBLIC, target)),
  };
  // A refactor of any of the 3 files must fail here, not pass every article.
  for (const key of ["technologies", "statuses", "callouts"])
    if (!site[key].length) throw new Error(`Could not read the ${key}`);
  return site;
}

function main() {
  const args = process.argv.slice(2);
  const repositories = args.filter(
    (_, index) => args[index - 1] === "--repository",
  );
  const date = (
    args.find(
      (arg, index) =>
        !arg.startsWith("--") && args[index - 1] !== "--repository",
    ) ?? ""
  )
    .replace(/^.*\//, "")
    .replace(/\.md$/, "");
  const path = join(ARTICLES, `${date}.md`);
  if (!date || !existsSync(path)) {
    console.error(
      "Usage: node check-article.mjs <YYYY-MM-DD> [--repository <path>]...",
    );
    process.exit(2);
  }

  const site = loadSite();
  const read = (name) => readFileSync(join(ARTICLES, `${name}.md`), "utf8");
  const others = site.dates
    .filter((name) => name !== date)
    .map((name) => check(name, read(name), { ...site, categories: [] }))
    .filter((other) => other.status === "Ready");
  site.categories = site.dates
    .filter((name) => name !== date)
    .map((name) => matter(read(name)).data.category);
  const result = check(date, read(date), site);

  const git = (repository, ...rest) =>
    run("git", ["-C", repository, ...rest]).stdout.trim();
  const names = [
    ...new Set(
      repositories.flatMap((repository) =>
        namesOf(
          basename(repository),
          git(repository, "remote", "get-url", "origin"),
        ),
      ),
    ),
  ];
  for (const { line, name } of findNames(read(date), names))
    result.findings.push({
      level: "warn",
      rule: "private-name",
      line,
      message: `Names a repository it describes: ${name}`,
    });

  const errors = result.findings.filter(({ level }) => level === "error");
  console.log(`Article ${date}: ${result.title}`);
  console.log(
    `\nRules: ${errors.length} errors, ${result.findings.length - errors.length} warnings`,
  );
  for (const { level, rule, line, message } of result.findings)
    console.log(
      `  ${level.toUpperCase().padEnd(5)} ${rule.padEnd(16)} ${line ? `line ${line}` : "file"}: ${message}`,
    );

  console.log(
    `\nNumbers: this article, then the median of ${others.length} others`,
  );
  for (const key of Object.keys(result.stats))
    console.log(
      `  ${key.padEnd(18)} ${String(result.stats[key]).padStart(6)} ${String(median(others.map((other) => other.stats[key]))).padStart(6)}`,
    );
  const endings = {};
  for (const other of others)
    endings[other.ending] = (endings[other.ending] ?? 0) + 1;
  console.log(
    `\nEnds on: ${result.ending}, and the others on ${Object.entries(endings)
      .sort(([, a], [, b]) => b - a)
      .map(([kind, count]) => `${kind} ×${count}`)
      .join(", ")}`,
  );
  console.log(`\nSentences over ${LONG_SENTENCE} words: ${result.long.length}`);
  for (const { line, words: count } of result.long.slice(0, 10))
    console.log(`  line ${line}: ${count} words`);
  console.log(
    `\nAcronyms: ${result.acronyms.map(([name, count]) => `${name} ×${count}`).join(", ") || "none"}`,
  );

  for (const repository of repositories) {
    const notices = readdirSync(repository)
      .filter((file) => /^(LICEN[CS]E|NOTICE|README)/i.test(file))
      .flatMap((file) =>
        readFileSync(join(repository, file), "utf8")
          .split("\n")
          .filter((line) =>
            /confidential|proprietary|internal use only|all rights reserved|\bprivate\b|licensed under/i.test(
              line,
            ),
          )
          .slice(0, 3)
          .map((line) => `${file}: ${line.trim()}`),
      );
    console.log(`\nRepository ${basename(repository)}`);
    console.log(
      `  remote        ${git(repository, "remote", "get-url", "origin") || "none"}`,
    );
    console.log(
      `  firstCommit   ${git(repository, "log", "--reverse", "--format=%as").split("\n")[0]}`,
    );
    console.log(
      `  commits       ${git(repository, "rev-list", "--count", "HEAD")}`,
    );
    console.log(
      `  mergeCommits  ${git(repository, "rev-list", "--count", "--merges", "HEAD")}`,
    );
    console.log(
      `  authorNames   ${git(repository, "shortlog", "-sn", "HEAD").split("\n").filter(Boolean).length}`,
    );
    console.log(`  notices       ${notices.length ? "" : "none"}`);
    for (const notice of notices) console.log(`    ${notice}`);
  }
  if (repositories.length) {
    console.log(`\nExcerpts with a title: ${result.titled.length}`);
    for (const { line, title, code } of result.titled) {
      const path = title.replace(/^\.?\//, "");
      const home = repositories.find((repository) =>
        existsSync(join(repository, path)),
      );
      const missing = home
        ? missingLines(code, readFileSync(join(home, path), "utf8"))
        : [];
      console.log(
        `  line ${line} ${title}: ${home ? `${missing.length} of ${code.filter((row) => row.trim()).length} lines are not in ${basename(home)}` : "no such file in a repository"}`,
      );
      for (const row of missing.slice(0, 3)) console.log(`    ${row}`);
    }
  }
  process.exit(errors.length ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
