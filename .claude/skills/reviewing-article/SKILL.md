---
name: reviewing-article
description: Use when an article under `source/articles/` is about to be committed, published, or set to `status: Ready`, or when asked to review, proofread, or check one before it goes public.
argument-hint: "[YYYY-MM-DD]"
---

# Reviewing Article

An article is reviewed by 1 script and 3 reviewers, each owning 1 question and staying out of the others, so a legal doubt never passes for a blocker and a style note never buries a wrong fact. The review fixes a finding that has 1 right fix, leaves every other finding to the author, and reports each under the reviewer it came from:

| Reviewer   | Owns                                                                                                                                                                              | Defined In                                               |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `engineer` | Whether the technical content is right, and whether an engineer gains from reading it                                                                                             | [`../../agents/engineer.md`](../../agents/engineer.md)   |
| `lawyer`   | What a law it can cite forbids publishing, and nothing it is unsure of                                                                                                            | [`../../agents/lawyer.md`](../../agents/lawyer.md)       |
| Script     | The rules of [the writing guide](../../../source/articles/CLAUDE.md) a regular expression can decide, and the facts, notices, names, and excerpts of the repositories it is given | [`scripts/check-article.mjs`](scripts/check-article.mjs) |
| `writer`   | Whether a reader who is not an engineer can follow it, and whether it sounds like the site                                                                                        | [`../../agents/writer.md`](../../agents/writer.md)       |

The 3 reviewers report in exactly the same terms, which [`report.md`](report.md) defines: 3 grades for a criterion, 4 severities for a finding, 1 way to count a rank, and 1 shape for the report. The script and the general rules take their severities from it too, so every finding in the review is a Blocker, a Must, a Should, or a Confirm.

## Reviewing an Article

Follow the steps in order, since each reviewer is handed what the step before it produced:

1. Settle which article. Take the date from `$ARGUMENTS`, and when it is empty take the article `git status --short source/articles` shows as new or changed, asking when there is more than 1
2. Note the local path of every repository the article quotes code from or counts commits of, taking only a path the author gave or the conversation already shows, and none when there is none
3. Run the script and Prettier from the repository root, with 1 `--repository` for each path from step 2, and keep the output whole:

   ```shell
   node .claude/skills/reviewing-article/scripts/check-article.mjs <YYYY-MM-DD> --repository <path>
   npx prettier --check source/articles/<YYYY-MM-DD>.md
   ```

4. Launch `engineer`, `lawyer`, and `writer` in 1 message, so they run in parallel. Each prompt holds the article's path, the script's output word for word, and the paths from step 2 for the `engineer` and the `lawyer`, and nothing else
5. Check [the general rules](#checking-the-general-rules) yourself while they run
6. Fix [what is clear](#fixing-what-is-clear), then run step 3 again without launching the reviewers again
7. Read [`report.md`](report.md), then write [the report](#writing-the-report)

When a reviewer is not among the agent types, which happens in a session older than its file, launch a general-purpose agent told to read the file in the table above and act as it.

## Checking the General Rules

These belong to no reviewer, because each needs the article and something outside it:

| Rule                        | Check                                                                                                                                                                                                                                                                                                                                     |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Images Show Only the Text   | Open every image, and fail one that shows another person's face, a readable code or credential, or a screen the article does not cover                                                                                                                                                                                                    |
| Links Open                  | Open every external link once, and fail one that is dead or lands on something other than what its text says                                                                                                                                                                                                                              |
| Names Are Their Owner's     | Compare each person's name and title and each company's name with how their own site or the event's agenda spells it                                                                                                                                                                                                                      |
| Prettier Passes             | The check in step 3 reports nothing                                                                                                                                                                                                                                                                                                       |
| Private Work Is Generalized | The script reports no `private-name`, which covers the name of every repository from step 2 and of its groups. Search the article and its images yourself for every product and host those repositories name, and fail one that appears. An article that describes such work opens with a callout saying its names are marked or replaced |

## Fixing What Is Clear

A finding is clear when it has 1 right fix that changes nothing the author decided. Fix it in the article, and leave every other finding as it is, by its severity:

| Severity | Fix When                                                                                                              | Leave to the Author When                                                              |
| -------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Blocker  | Never                                                                                                                 | Always                                                                                |
| Confirm  | Never                                                                                                                 | Always                                                                                |
| Must     | Its evidence gives the 1 right value, such as a count the repository contradicts, or the form the writing guide names | The fix is a choice, removes an image or a passage, or changes what a code block does |
| Should   | Its fix is 1 sentence and keeps the meaning                                                                           | The fix needs a fact only the author has, or is a choice                              |

A finding of the `lawyer` is never fixed, whatever its severity. A general rule that fails has 1 right fix in these cases: a code in an image is marked off, with the original kept outside `source/public/`, a moved link takes its owner's new address, a name takes its owner's spelling, a title nobody can confirm is left out, and a private name takes a general term.

## Writing the Report

The verdict is counted from the severities that are still Open after the fixes, whichever source reported them, and is never softened or raised:

| Verdict             | When                              |
| ------------------- | --------------------------------- |
| Do Not Publish      | A Blocker is Open                 |
| Publish             | Neither of the other rows holds   |
| Publish after Fixes | No Blocker is Open, and a Must is |

The script and the general rules report in the same severities as the reviewers:

| Source        | Must                  | Should    |
| ------------- | --------------------- | --------- |
| General Rules | Every rule that fails | Never     |
| Script        | An error              | A warning |

A grade never changes the verdict, since it is the author's call whether an article is worth publishing. Each reviewer counts its own rank for the version it read, before any fix. Count it again from the reviewer's grades and findings, and when the 2 differ, report yours and say so. Never add or average the ranks, since each reviewer counts something else. Write the report in this shape, with 1 section for each of the 5 sources and each finding in that source's words, so the author sees who said what and what already changed:

```markdown
## Review of <YYYY-MM-DD>: <title>

**Verdict**: <verdict>

| Source        |   Rank | Blocker | Must | Should | Confirm | Fixed | Open |
| ------------- | -----: | ------: | ---: | -----: | ------: | ----: | ---: |
| Engineer      | <N>/10 |     <N> |  <N> |    <N> |     <N> |   <N> |  <N> |
| General Rules |      - |       0 |  <N> |      0 |       0 |   <N> |  <N> |
| Lawyer        | <N>/10 |     <N> |  <N> |    <N> |     <N> |     0 |  <N> |
| Script        |      - |       0 |  <N> |    <N> |       0 |   <N> |  <N> |
| Writer        | <N>/10 |     <N> |  <N> |    <N> |     <N> |   <N> |  <N> |

### From the <Source>

| Criterion   | Grade   | Why   |
| ----------- | ------- | ----- |
| <criterion> | <grade> | <why> |

| Line   | Finding   | Severity   | Evidence   | Status                                                                |
| ------ | --------- | ---------- | ---------- | --------------------------------------------------------------------- |
| <line> | <finding> | <severity> | <evidence> | <Fixed, with what it says now, or Open, with the fix the source gave> |
```

Copy the criteria of each of the 3 reviewers as reported, and leave that table out for the script and the general rules, which grade nothing. For the general rules, the finding is the rule and what fails, and for the script, the rule and its message. Write "None" under a source that found nothing, and keep its section. Close with 1 line saying that the `lawyer` is an AI reviewer and not an attorney, so its clearance is not legal advice.

## Avoiding Common Mistakes

Each of these turns 4 independent reviews into 1 opinion:

| Mistake                                              | Instead                                                                |
| ---------------------------------------------------- | ---------------------------------------------------------------------- |
| Averaging 2 reviewers who disagree                   | Report both, each under its own name                                   |
| Fixing a finding whose fix is a choice               | It stays Open, with the choices in its row                             |
| Fixing without saying so                             | Every fix is a row marked Fixed, with what the article says now        |
| Moving a Confirm up to a Must or a Blocker           | It stays a question for the author, however serious it sounds          |
| Moving a finding to another source's section         | It stays under the reviewer that reported it, in that reviewer's words |
| Renaming a severity or a grade in the report         | The 4 severities and the 3 grades of `report.md` are the only ones     |
| Repeating a rule of the script in a reviewer's words | The script owns it, and reports it once                                |
| Telling a reviewer what you expect it to find        | Hand over the path, the script's output, and the repository paths only |

After changing the script, run its test:

```shell
node --test ".claude/skills/reviewing-article/scripts/*.test.mjs"
```
