---
name: docs-writing
description: Write or review BobDocs onboarding, app guides and engineering references. Use when adding a page, consolidating workflows or updating a model description.
---

# Writing for BobDocs

## Scope

Identify the reader's question and find its existing page. Keep closely
related material under headings with stable anchors. Link to the authoritative
definition of each term or parameter.

| Page | Information in reading order |
| --- | --- |
| Installation | Prerequisites, commands, working directory, sign of success |
| App workflow | Pane, inputs and units, action, output and where it is saved |
| Model reference | Assumptions, interfaces, equations, parameter types and shapes, limits |
| Troubleshooting | Observable symptom, diagnostic check, corrective action |

## Technical review

Check commands, defaults and labels at the documented revision. Give a
reproducible starting state for examples. Identify the model, export format
and study separately. Include the comparison conditions for performance
or accuracy claims.

Use MathJax with `$...$` or `$$...$$`. Define symbols, axes and sign
conventions beside each equation. A figure should show a relationship
that would take more effort to describe in prose. Label axes and units.

## Cut this

Vale flags page announcements, throat clearing, filler adverbs, hype,
unnecessary noun forms, false contrasts and ambiguous uses of “just”.
State the physical relationship directly. Reserve instructions for actual
procedures. Keep qualifications that affect the result.

## Final check

Follow links and commands from the reader's starting page. Review the
rendered page in both themes, including tables, dialogs and figures.
