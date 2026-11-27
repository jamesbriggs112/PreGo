# Prego — accuracy fixes (handoff for Claude Code)

**Context:** `qa/QA-FINDINGS.md` is a QA of three real runs (FCN, four.agency, Swann-Morton), checked against the live sites on 12 November 2026. The findings are mostly real, but the scores and the top recommendations are distorted. Fix the causes below in the order given.

**Regression fixtures:** the three exports are in `~/Desktop/reports/*/run.json`. Copy the `run.json` files into `fixtures/qa-2026-11/` (not the screenshots), and write tests that load them and check the new grouping and scoring. Where an export can be rebuilt from a stored run without crawling again, add a `prego re-export <runId>` command.

## P0 — false positives

### QA-01: Download links aren't broken links
- **Problem:** `page.goto` throws "Download is starting" for file links, and these are recorded as broken links and as not-audited pages.
- **Fix:**
  - Treat any URL where a download starts, or where `Content-Disposition: attachment` or a non-HTML `Content-Type` is returned, as a **document**.
  - Check it with a HEAD request (falling back to a ranged GET). A 2xx or 3xx response means OK.
  - List documents in a new "Documents found" inventory (URL, type, size, status). Useful later for PDF accessibility checks.
  - Never record a document as a broken link or a not-audited page.
- **Test:** the FCN fixture produces exactly 3 broken links: one 404 and two 403s. The Swann and Four fixtures produce 0.
- **Also:** report 403s separately as "Access denied (may be blocked to automated tools)", not as broken.

### QA-02: Keyboard trap and focus-visible checks on media and frames
- **Problem:** `<video controls>`, `<audio controls>` and `<iframe>` keep `document.activeElement` while focus moves inside their own controls or frame.
- **Fix:**
  - For these elements, keep pressing Tab, up to the number of focusable descendants plus 10. Only report a trap if focus never leaves the element **and** Shift+Tab can't leave it either.
  - Skip focus-visible for these elements: their focus ring is drawn inside the player or frame.
- **Test:** FCN `/forensic-consumables`, `/services/quality`, the news video pages, and the Four HubSpot form produce no keyboard-trap or focus-not-visible tickets.

### QA-03: Spelling extraction and dictionary
- **Problems and fixes:**
  - **Words joined at element boundaries.** Build text from rendered text nodes, inserting a space at every block boundary, `<br>`, and `<li>`/`<td>`/`<dt>`/`<dd>` (use `innerText` with the layout applied, not `textContent`).
  - **Cookie, technical and other non-prose text.** Skip:
    - `<table>` cells inside cookie or privacy policy tables
    - `code`, `pre`, `kbd` and `samp`
    - URLs and e-mail addresses
    - tokens with digits or underscores
    - all-lowercase tokens of 6 characters or fewer that are not dictionary words, if they appear in a cookie context (`cookie`, `_ga`, `hs*`)
  - **Other languages.** Skip any element (or its parent) with `lang` other than `en`. Also skip text that a cheap language detector says is Welsh or another language.
  - **Valid British words flagged.** Add a curated allowlist: *wellbeing, benefitting, roundup, plugin, toolkit(s), whitepaper, roundtable, medtech, foodtech, renewables, pdf, …*. Add a per-project "ignore words" list that can be edited in the UI.
- **Reporting:**
  - Report spelling as **one ticket per page template** that lists the words, not one ticket per word.
  - Spelling is **advisory**: it doesn't count towards the Content score.
- **Test:**
  - Four: `recognisedthat`, `captionssome`, `bcookie` and `gyhoeddi` are not flagged.
  - FCN: `accessbility` **is** flagged.
  - Swann: `accomodate`, `devcies` and `techinique` **are** flagged.

### QA-04: Only audit HTML pages
- **Problem:** RSS feeds and other non-HTML responses are being audited as pages.
- **Fix:** before auditing, require `Content-Type: text/html`. Exclude:
  - RSS and Atom feeds (`/feed`, `/rss`, `application/rss+xml`, `application/atom+xml`)
  - XML and JSON responses
  - `wp-json`
- **Test:** the FCN `/taxonomy/term/*/feed` URLs aren't audited, so the "Page has no title" and "Page language is not set" tickets for them disappear.

### QA-05: Attribute IBM findings inside iframes correctly
- **Fix:**
  - If an IBM finding's element is inside an iframe, record it against the iframe, with the frame's origin. If that origin is third-party (Vimeo, HubSpot, YouTube), tag it **"Third-party embed"**. Show these in a separate section, not counted in the score.
  - Map IBM results to a real CSS selector. Never fall back to `html` unless the element really is `<html>`.
- **Test:** no `html_lang_exists` finding on pages whose own `<html>` has `lang`.

## P1 — grouping and scoring

### QA-06: One issue, one ticket
- **Problem:** tickets are keyed by rule and template, so a site-wide header or footer component makes N tickets.
- **Fix:**
  - Group occurrences by **rule plus a component fingerprint**. Use the normalised element HTML or outerHTML signature, plus its nearest landmark or region (header, nav, footer, main), plus the stable part of the selector.
  - If one component fingerprint appears on 50% or more of audited templates, make **one site-wide ticket**, with "Where: every page (site header)" and the full occurrence list in `occurrences.csv`.
  - Otherwise, one ticket per distinct component, listing the templates it appears on.
  - Keep ticket IDs stable across runs (derive them from the fingerprint).
- **Test:**
  - FCN hamburger `button-name`: 1 ticket.
  - FCN footer `link-name`: 1 ticket.
  - GTM noscript iframe: 1 ticket per site.
  - Swann `html-has-lang`, logo `image-alt` and carousel ARIA: 1 ticket each.

### QA-07: Merge duplicates across engines
- **Fix:** when axe and IBM report the same element for the same WCAG criterion, merge them into one ticket. Keep both rule IDs in the ticket, and record both engines (this improves confidence).
- **Starting equivalence map:**
  - `html-has-lang` ↔ `html_lang_exists`
  - `color-contrast` ↔ `text_contrast_sufficient`
  - `link-name` ↔ `a_text_purpose`
  - `frame-title` ↔ `frame_title_exists`
  - `image-alt` ↔ `img_alt_valid`
  - `label` / `select-name` ↔ `input_label_exists`
- **Test:** on Swann, frame titles and lang are each reported once.

### QA-08: A fairer scoring model
- **Scoring rules:**
  - **Score distinct issues, not tickets or pages.** Use the same formula, `100 / (1 + penalty/50)`, over the tickets left after QA-06 and QA-07.
  - **Add a breadth multiplier,** so a site-wide issue weighs more than a one-page issue without counting it once per template: `penalty × (1 + 0.5 × min(1, templatesAffected / totalTemplates))`.
  - **Advisory findings don't count towards the score.** They are still listed under "Also worth improving". Advisory means:
    - WCAG AAA rules (for example `target-size-touch`, 2.5.5)
    - axe best-practice rules (`region`, `heading-order`, `page-has-heading-one`, `landmark-*`, `empty-heading`, `multiple-h1`)
    - spelling
    - IBM `element_orientation_unlocked` on SVGs
    - third-party embed findings
  - **Vulnerable software detected only from the version banner** (no other evidence) is **Medium, "verify with host"**. If the banner contains a distribution tag (`(Ubuntu)`, `(Debian)`, `(Red Hat)`, `(CentOS)`), say: *"Linux distributions often patch security issues without changing the version number. Ask your host to confirm the package is up to date."* Keep it Critical only when a CISA known-exploited vulnerability applies **and** there is no distribution tag.
- **Explain the score** in the overview, in one sentence: *"Scores count each distinct problem once, weighted by severity and how much of the site it affects. They show where to focus, not compliance."*
- **Show issue counts beside the score:** "Accessibility 32/100 — 17 issues (4 critical)". Then the raw number is never seen on its own.
- **Test (approximate targets):**

  | Site | Accessibility | Usability |
  |---|---|---|
  | FCN | about 30–40 | 80 or above |
  | Four | about 45–55 | 100 |
  | Swann | about 25–30 | — |

### QA-09: URL normalisation and page types
- **Fix:**
  - Dedupe by canonical URL. Also treat these as the same page:
    - `?page=0` and the base URL
    - `index.php` and `index%2Ephp` paths
    - http and https versions
    - `/node/NNN` and its alias (follow the redirect or the canonical link)
  - Classify each page as content, listing, pagination, taxonomy, search or document:
    - Audit **pagination beyond page 1** for broken links only.
    - Audit **taxonomy listings** once per template.
  - The coverage table in the report shows the counts by page type.
- **Test:** the Four `index%2Ephp/node/1385` page is merged with `/node/1385`. FCN `/latest/news?page=1` and `?page=2` don't add rows to the future readiness table.

## P2 — report correctness

### QA-10: Duplicate "Future readiness" row
- **Fix:** `overview.ts` adds a readiness row on top of `categoryScores`, which already includes FUT. Keep one row, with one description.
- **Test:** each overview table has exactly one Future readiness row.

### QA-11: Say when the crawl was partial
- **Fix:** if `stoppedEarly` is true, or the run used per-template sampling (`auditAll: false`), say so in the scope sentence on every report. For example: *"The crawl stopped after 60 pages (time limit); some pages weren't checked."* or *"43 of 107 pages audited: 3 per page template. Issues on unsampled pages of the same template are likely to be the same."* Also record the reason for stopping (time limit, page limit or error) in the summary.
- **Test:** the Four and Swann overviews include these sentences.

### QA-12: One ticket count everywhere
- **Fix:** `run.summary.tickets` must equal the exported ticket count (Four shows 285 in the summary but 246 in the exports; Swann 711 vs 647). Recompute the summary after grouping and suppression, and use the same function in the app UI and in all exports.

### QA-13: Plain-English titles for IBM rules
- **Fix:** add a friendly title, "why it matters" and "what to do" for every IBM rule Prego can raise. At minimum, cover the ones seen in these runs:
  - `html_lang_exists`
  - `aria_role_valid`
  - `aria_navigation_label_unique`
  - `aria_form_label_unique`
  - `svg_graphics_labelled`
  - `element_orientation_unlocked`
  - `input_label_exists`
  - `skip_main_exists`
  - `a_text_purpose`
  - `frame_title_exists`
  - `input_checkboxes_grouped`
  - `aria_complementary_labelled`
  - `aria_widget_labelled`
  - `label_ref_valid`
  - `img_alt_valid`
  - `text_contrast_sufficient`

  Add a test that fails if any rule that can be raised has no friendly copy.

### QA-14: Clean "Where" lines
- **Fix:** show either a single location label ("Every page (site header)") or up to three page paths plus "and N more". Never mix templates, globs and labels. Show globs such as `/news/*/*` as "news articles". Use the template name if there is one, otherwise "N pages like /news/2025-09/…".

### QA-15: GTM `noscript` iframe
- **Fix:** don't report a missing `title` on an iframe inside `<noscript>` as an HTML validity error. If it's reported at all, make it one Low accessibility advisory per site. Also check the `html-validate` config: `element-required-attributes` should not require `title` on `<iframe>`.

### QA-16: Tracker profile contradiction
- **Fix:** the per-page profile's `thirdParties[].blocked` flag says GTM and Clarity were blocked, but the consent check shows they load. Make the profile record what actually happened before consent, or label the profile pass as "with trackers blocked" in the report.

## P3 — make QA routine

### QA-17: Accuracy regression suite
Add `test/accuracy/` with saved HTML fixtures for each false-positive pattern above:
- a download link
- video controls
- a Vimeo iframe
- a HubSpot form
- `<br>`-joined words
- a cookie table
- Welsh text
- an RSS feed
- a site-wide header button

Assert the expected outcome for each. Run it in CI.

### QA-18: Spot-check sheet with each export
Add `qa-checklist.csv` to the export: the 10 highest-severity tickets, each with its URL, selector, a screenshot crop and empty "Confirmed? / Notes" columns. A person can then verify the top findings in 15 minutes before a report goes to a client.

## Definition of done
- All the tests above pass.
- Re-exporting the three fixture runs gives scores within the target ranges, and top recommendations with no false positives:
  - **FCN top three:** hamburger button has no text; footer social links have no text; trackers before consent (or contrast).
  - **Four:** no keyboard trap in the top recommendations.
- `qa/QA-FINDINGS.md` is updated with an "after" column.
