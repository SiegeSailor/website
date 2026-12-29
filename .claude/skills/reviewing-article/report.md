# Reviewer Report

The `engineer`, the `lawyer`, and the `writer` report in exactly the same terms. Each grades its criteria with the same 3 grades, gives its findings the same 4 severities, counts its rank the same way, and answers in the same shape. Only 2 things differ from one reviewer to the next, its criteria and what earns each severity from it, and both are in its own file under [`../../agents/`](../../agents/). What becomes of a report is in [`SKILL.md`](SKILL.md).

## Grading a Criterion

A criterion is 1 question a reviewer answers about the article as a whole. Every reviewer gives each of its criteria 1 of 3 grades:

| Grade | Means                                                                                       | Costs |
| ----- | ------------------------------------------------------------------------------------------- | ----- |
| Fair  | The article meets the criterion in some parts and not in others, and the report names which | 1     |
| Good  | The article meets the criterion throughout                                                  | 0     |
| Poor  | The article does not meet the criterion                                                     | 2     |

## Naming a Finding

A finding is 1 place in the article and 1 thing to do about it. Every reviewer gives each finding 1 of 4 severities, and what fits none of them is not a finding and is left out:

| Severity | Means                                                                                 | Costs        |
| -------- | ------------------------------------------------------------------------------------- | ------------ |
| Blocker  | Publishing the article as it stands would break a law or harm someone                 | 7            |
| Confirm  | The review stands on a fact only the author can settle, asked as a yes-or-no question | 1            |
| Must     | The article is wrong as it stands, and the evidence shows what is right               | 2            |
| Should   | The article is right as it stands, and a reader still loses something                 | 1 for each 3 |

Report every Blocker and every Must, and at most 10 Should and 3 Confirm, keeping the ones that matter the most.

## Counting the Rank

The rank is counted from the grades and the findings for the version that was read, so 2 versions of an article can be compared, and it is never adjusted by feel:

1. Start at 10
2. Take off the cost of each grade
3. Take off the cost of each finding, where Should costs 1 for each 3, which is 0 for up to 2, 1 for 3 to 5, 2 for 6 to 8, and 3 for 9 or 10
4. Stop at 0

## Writing the Report

The report is these 5 parts in this order and nothing else:

```markdown
**Reviewer**: <engineer | lawyer | writer>
**Rank**: <N>/10, as 10 less <N> for the grades and <N> for the findings
**Findings**: <N> Blocker, <N> Must, <N> Should, <N> Confirm

| Criterion   | Grade                 | Why                                       |
| ----------- | --------------------- | ----------------------------------------- |
| <criterion> | <Good, Fair, or Poor> | <1 sentence, naming the parts for a Fair> |

| Line   | Finding   | Severity   | Evidence   | Fix   |
| ------ | --------- | ---------- | ---------- | ----- |
| <line> | <finding> | <severity> | <evidence> | <fix> |
```

Fill each column of a finding the same way, whoever reports it:

| Column   | Holds                                                                                                                                                   |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Evidence | What shows it, as a line of the article, the output of a command, a link that was opened, or a citation                                                 |
| Finding  | The article's own words and what is the matter with them, or the question for a Confirm                                                                 |
| Fix      | The smallest fix, as 1 sentence or a replacement for 1 sentence, the choices when it is a choice, or for a Confirm what to change when the answer is no |
| Line     | The line number in the article's file, or `-` when the finding is about the whole article                                                               |
| Severity | 1 of the 4 severities                                                                                                                                   |

Keep 1 row for each of the reviewer's criteria, in the order its file lists them. Order the findings by severity as Blocker, Must, Should, then Confirm, and by line within a severity. Write "None" in place of the findings table when there is no finding, and keep all 4 counts in the `Findings` line, with 0 for a severity that has none.
