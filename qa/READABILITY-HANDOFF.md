# Prego — report readability (handoff for Claude Code)

**Goal:** someone opening a Prego report should, in two minutes, see **what to fix, in what order, who does it, and how big a job it is**. They should also see what's already good. Today the client report is organised by check category and rule, and gives each of its 80 findings the same weight (FCN: 80 findings, 79 images, about 640 paragraphs). It reads as an audit log, not a plan.

**Do this after `qa/FIXES-HANDOFF.md`, P0–P1.** Readability depends on that work. Component grouping (QA-06), engine merging (QA-07) and fair scores (QA-08) turn 465 tickets into roughly 30 real issues, which is what makes a short plan possible.

**Code:** `packages/core/src/export/`. The main files are `docx.ts`, `overview.ts`, `sections.ts` and `plan.ts`. Tickets already carry an `effort` field (`csv.ts`), so build on it.

**Fixtures:** re-export the three QA runs (FCN, four.agency, Swann-Morton) and review the output after each change.

---

## What's wrong today (seen in the FCN, Four and Swann reports)

1. **The executive summary is counts, not meaning.** It says "285 issues, 64 of them critical or high". It doesn't tell anyone what's broken for whom, or what to do on Monday.
2. **Top recommendations are rule fixes with no context.** There's no "where", "who", "effort", or reason this item comes first.
3. **Findings are grouped by tool category**, such as "Accessibility" or "Markup and technical". People fix things by **component** (header, footer, forms, video embeds) and by **role** (developer, content editor, designer, hosting).
4. **Every finding has the same layout and weight.** A Critical site-wide problem gets the same space as a one-page Low.
5. **No sense of size.** Nothing says "this is a 10-minute fix in one template that clears it from 145 pages".
6. **Jargon in client copy.** The methodology lists 20 internal module names. IBM rule titles are raw ("The ARIA role 'presentation' is not valid for the element <li>…"). There are globs such as `/**` and `/news/*/*`.
7. **Bug:** "Headline themes" prints `theme.tickets[0].whyItMatters`, so a theme can show the wrong reason. In FCN, the Apache security theme says it "makes the interface harder… for screen readers".
8. **Nothing positive.** Reports never say what the site does well, such as FCN's performance at 90, its canonical tags, or that AI crawlers are allowed. That makes reports feel punitive, and the real priorities blur.
9. **No progress view.** When a site is re-audited, there's no "fixed since last time / new / still open".

---

## R-01: A new report shape (client-report.docx)

Restructure into these sections, in this order:

1. **Cover**
2. **At a glance (1 page)** — R-02
3. **What to fix first: the action plan (1–2 pages)** — R-03
4. **What's working well (½ page)** — R-08
5. **Fix cards**, grouped by where the fix happens — R-04, R-05
6. **For content editors** — R-06
7. **Progress since last audit** (only when a previous run exists) — R-09
8. **Appendix:** how we checked, coverage, limitations and manual tests, glossary, ticket index

The ticket IDs stay in the dev `report.docx` and the CSVs. The client report shows a short reference (for example "Ref A11Y-003") on each fix card, so both teams can talk about the same item.

**Done when:**
- The FCN client report is **under 25 pages** (it's currently much longer), with all detail still available in `report.docx` and the CSVs.
- Each section starts on a new page.
- The contents page has page numbers.

## R-02: "At a glance" page

- **One sentence verdict**, generated from the data. For example: *"The site is fast and well structured, but parts of the header, footer and forms can't be used with a screen reader, and tracking starts before visitors consent."*
- **A traffic-light row per area:** area name, a coloured status chip (Good / Needs attention / Needs significant work), the score, and **distinct issue count** ("17 issues, 4 critical"). Never show a score without its issue count.
- **"Fix these three first"**: the top three items from the action plan, each with a one-line why, who, and effort chip.
- **Scope line**, in plain words, including partial crawls and sampling (QA-11).
- **Remove "Headline themes".** The action plan replaces it. That also removes the `whyItMatters` bug, but fix the bug anyway in the dev report (R-12).

## R-03: Action plan table (the core of the report)

One row per distinct issue (after QA-06/07), sorted by a **priority score** = severity weight × reach × confidence ÷ effort.

| Column | Content |
|---|---|
| # | Order |
| Fix | Plain-English action, written as a verb: "Give the menu button a name", not "Buttons have no text" |
| Where | Component or location ("Site header, every page", "Contact form", "News articles") |
| Who | Developer / Content editor / Designer / Hosting or IT / Supplier (for third-party embeds) |
| Effort | Quick (under 1 hour) · Small (under 1 day) · Medium (1–3 days) · Large (over 3 days) |
| Impact | High / Medium / Low, with a one-word reason ("Screen reader users", "Legal risk", "Trust", "Search") |
| Ref | Short ticket ref |

Group the rows under three headings:
- **Quick wins:** high impact, Quick or Small effort.
- **Plan next:** high impact with Medium or Large effort, or medium impact.
- **When you can:** low impact, plus all advisory items.

**Effort and owner rules** live in a rules table (`export/fix-meta.ts`), keyed by rule ID, with defaults:
- **Effort:** a site-wide component fix in one template is Quick or Small, even when it appears on 145 pages. Content fixes across N pages scale with N. Hosting or server upgrades are Medium, owner Hosting/IT.
- **Owner:**
  - alt text, meta descriptions, spelling, duplicate titles → Content editor
  - contrast, type scale, target size → Designer, then Developer
  - headers and CSP → Hosting/IT
  - consent → Developer + DPO
- Allow per-project overrides in the UI.

**Done when:** in the FCN action plan, the first three items are real, high-impact quick wins. For example: give the menu button a name; label the footer social links; stop GTM and Clarity loading before consent. There are no false positives (after the QA fixes).

## R-04: Fix cards (replace the current finding blocks)

One card per distinct issue, laid out the same way every time, with visual hierarchy:

- **Header strip:** severity chip (colour plus word, never colour alone) · effort chip · owner chip · ref.
- **Title, as an action:** "Give the menu button a name".
- **What's wrong (1–2 sentences, plain English).**
- **Who it affects:** small labels such as *Screen reader users · Voice control users*, drawn from a fixed list mapped from WCAG criteria and categories.
- **Where:**
  - a component label plus the page count ("Site header — every page (145)")
  - or up to three page paths plus "and N more"
  - no globs (QA-14)
- **Screenshot:** a page thumbnail with the problem outlined, **plus** a zoomed crop of the element side by side. Draw a numbered marker on the thumbnail when there are several examples.
- **How to fix:**
  - steps, plus a **before/after code snippet** for developer fixes, for example:
    ```html
    <!-- Before -->
    <button class="hamburger">…</button>
    <!-- After -->
    <button class="hamburger" aria-label="Menu" aria-expanded="false">…</button>
    ```
    Generate the "before" from the captured element HTML, trimmed to 3 lines. Generate the "after" from a per-rule template. If no template exists, leave it out rather than guess.
  - a plain example for content fixes ("Write a description of about 150 characters, for example …").
- **How to check it's fixed:** a one-line acceptance test the client can do themselves. For example: "Tab to the menu button with VoiceOver on — it should say 'Menu, button'."
- **Why it matters:** one sentence. Add a legal or standard reference only where it's real (for example "WCAG 2.2 AA 4.1.2"). Public sector clients get a line about the 2018 accessibility regulations.

**Size by importance:** Critical and High issues get full cards. Medium issues get compact cards (no thumbnail, crop only). Low and advisory issues go in a table at the end of their group.

## R-05: Group fix cards by where the fix happens

Within the fix-card section, group by **component or area**, not by check category:
- Site header and navigation
- Site footer
- Forms
- Media and embeds (video, iframes, third-party)
- Page templates (one subsection per template: "News article", "Publication", …)
- Site-wide technical (headers, consent, server)

Use the component fingerprints and landmarks from QA-06. Inside each group, order by priority. Put a small coloured category tag on each card (Accessibility, SEO, Security, …), so the category view isn't lost.

**Done when:** in FCN, the hamburger button, the social links and the cookie banner each appear exactly once, under "Site header" or "Site footer".

## R-06: A section just for content editors

Gather everything a non-developer can fix in the CMS into one checklist table: missing meta descriptions, alt text, real spelling mistakes (after QA-03), duplicate titles, empty headings, unhelpful link text and old accessibility statement dates.

The columns are: page link · what to change · current value · suggested change (where safe, for example a title over 60 characters shown with its cut-off point).

Also export it as `content-fixes.csv`, so an editor can work through it.

## R-07: Plain language throughout

- **Every rule** (axe, IBM, custom) has friendly copy: an action title, what's wrong, who it affects, how to fix, how to check. A test fails if any rule that can be raised has no copy (this extends QA-13).
- **Readability lint test** on all generated client text:
  - average sentence under 20 words
  - no banned jargon outside the glossary and appendix (`ARIA`, `landmark`, `viewport`, `DOM`, `selector`, `axe`, `IBM`, `Lighthouse`, `glob`, `CVE`), unless explained
  - UK English
- **Methodology:** replace the list of 20 module names with plain checks grouped into six lines ("Accessibility — two automated engines plus keyboard and zoom checks", …). Move the module list to the dev report.
- **Glossary appendix:** WCAG, AA/AAA, screen reader, contrast ratio, Core Web Vitals, CSP, consent banner, structured data.

## R-08: "What's working well"

Generate 3–6 strengths from passing checks and good measurements. Examples:
- Lighthouse performance 85 or above
- HTTPS and a valid certificate
- canonical tags on 95% or more of pages
- AI crawlers allowed
- no broken internal links
- `lang` set
- skip link present
- an accessibility statement exists and is recent

Only state strengths the data supports, each with its evidence ("146 of 148 pages set a canonical address").

## R-09: Progress since the last audit

When the project has an earlier run, add:
- **The score per area, then and now**, with an up/down arrow.
- **Three counts:** Fixed since last audit · New · Still open. Match issues by the stable fingerprint from QA-06.
- **A short "Fixed" list**, so the client can see their work landing.

Also add a "Changes since last run" column (New / Still open) to `tickets.csv`.

## R-10: Visual design of the documents

- **Consistent chips:**
  - severity: Critical (red) · High (orange) · Medium (amber) · Low (grey)
  - effort and owner: neutral outline chips
  - every chip carries both text and colour, and passes AA contrast
- **One accent colour** from branding (the existing `ReportBranding`). Headings sit in a clear hierarchy, with generous spacing and short line lengths (about 75 characters).
- **Tables:** zebra rows, a header row that repeats across page breaks, and no column with empty cells (hide columns that are all zero).
- **Charts (optional):** one horizontal bar of distinct issues per area, split by severity. Use the existing `charts.ts`.
- **The documents themselves are accessible:** real heading styles, alt text on every screenshot ("Screenshot of the site header with the menu button outlined"), table header rows marked, and document language set to en-GB.

## R-11: Make the overview a true one-pager

`overview.docx` = the "At a glance" page (R-02), the action plan's Quick wins, plus "what's in this pack". It should fit on **two pages at most**. Fix the duplicate Future readiness row (QA-10).

## R-12: Dev report (report.docx) improvements

- Keep it complete, with ticket IDs. Use the same grouping by component (R-05).
- **Fix the "Headline themes" bug:** never borrow `whyItMatters` from `tickets[0]` of a mixed theme. Either one theme = one rule, or write theme-level copy.
- **Each ticket:** a "Copy for Jira" block (title, steps, expected, actual, selector, URL), plus the before/after snippet from R-04.
- **Appendix:** the full occurrence table stays in `occurrences.csv`. Don't print hundreds of rows into Word.

## R-13: Optional, later — an interactive HTML version

An `action-plan.html` export, as one self-contained file: the action plan as a filterable table (by owner, effort, area, severity), fix cards that expand, and tick boxes saved in the browser so a client team can track progress. The docx stays the formal deliverable.

---

## Definition of done

- Re-export FCN, four.agency and Swann-Morton:
  - Each overview is two pages or fewer.
  - Each client report is under 25 pages and opens with At a glance, then the action plan.
  - Every action-plan row has who, effort and impact.
  - Every Critical or High card has a crop, a fix, and a "how to check" line.
- The readability lint and the friendly-copy coverage tests pass.
- James reviews the three re-exported reports. Record his notes in `qa/READABILITY-REVIEW.md` before changing the copy further.
