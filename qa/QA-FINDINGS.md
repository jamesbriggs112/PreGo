# Prego output QA — 12 November 2026

**Runs reviewed** (exports in `~/Desktop/reports`):

| Site | Run date | Pages found | Pages audited | Tickets |
|---|---|---|---|---|
| fcn.police.uk | 11 Nov | 148 | 148 | 465 |
| four.agency | 12 Nov | 60 | 60 | 246 |
| swann-morton.com | 6 Nov | 107 | 43 | 647 |

**Method:**
- Read all four Word reports and both CSVs, plus `run.json`, for each site.
- Checked the reports against each other.
- Checked the highest-severity findings against the live sites on 12 November. I used curl for headers and HTML, and a Playwright browser for keyboard tabbing, tracker requests and rendered headings.

## Verdict

Most individual findings are real. The headline numbers, though, are badly distorted by four things:

1. **The same issue becomes many tickets.** One site-wide problem is repeated once per page template, and every copy is scored again.
2. **Download links are reported as broken.** They work fine.
3. **Video players and embedded frames are reported as keyboard traps.** These are Critical findings, and they appear in the top recommendations.
4. **The spelling check is mostly noise.**

You were right about RSS feeds and taxonomy pages: they are being audited as if they were pages. But excluding them only moves FCN accessibility from **5 to 6**. **Ticket splitting is the main cause.**

## How much the scores move (rough re-score)

The rough re-score uses Prego's own formula, with five changes:
- one ticket per rule
- engine duplicates merged
- confirmed false positives removed
- best-practice and AAA checks treated as advisory
- feed and pagination URLs excluded

| Site | Accessibility | Usability | Markup | Content |
|---|---|---|---|---|
| FCN | 5 → ~32 | 23 → ~88 | 26 → ~67 | 60 → ~83 |
| Four | 9 → ~47 | 81 → 100 | 54 → ~79 | 49 → ~82 |
| Swann-Morton | 2 → ~27 | 19 → ~88 | 14 → ~56 | 65 → ~89 |

FCN and Swann-Morton still have real accessibility work to do, so the scores stay low. But the numbers become defensible in front of a client.

---

## A. False positives (confirmed on the live site)

| # | Finding | Sites | Evidence | Effect |
|---|---|---|---|---|
| A1 | **"Broken link"** on every file-download link | FCN 49/52, Swann 31/31, Four 4/4 | Playwright's `page.goto` throws "Download is starting" on `?attachment` and `.pdf` links, and Prego logs that as broken. curl returns **200 application/pdf** (and pptx, docx). Only 3 FCN links are actually broken: `/news-insights/news/first-national-digital-forensics-services-…` returns 404, and `/rd` and `/what-we-do/science/physical-forensic-contracts` return 403. | FCN usability scores 23 and its "most serious" issue is a broken link. Swann usability scores 19. |
| A2 | **"Keyboard focus gets trapped"** (Critical) on `<video controls>` and `<iframe>` (Vimeo, HubSpot form) | FCN 6, Four 5 | Pressing Tab moves into the player's own controls or the iframe's content, so `document.activeElement` stays on the video or iframe. I tabbed through `/forensic-consumables` 120 times: focus cycles through the whole page and there is no trap. | It is **#2 of the top recommendations** for FCN and **#1** for Four. |
| A3 | **"Keyboard focus is invisible"** on the same video and iframe elements | FCN 7, Four 5 | Same cause: the focus ring is inside the player or frame. | High severity |
| A4 | **Spelling.** Words get joined at `<br>` and `<li>` boundaries, cookie names get checked, and valid British spellings are flagged | Four ~38/42, FCN ~16/22, Swann ~12/21 | `recognisedthat` is `recognised<br>that` in the HTML. `captionssome` is `…captions</li><li>some…`. Cookie names include `bcookie`, `hstc`, `hubspotutk` and `clck`. Valid words flagged include *wellbeing*, *benefitting*, *roundup*, *plugin* and *pdf*. Welsh text flagged includes *gyhoeddi* and *ar-lein*. | Four's content score is 49. **Real typos are hidden among them**: *accessbility*, *accomodate*, *devcies*, *techinique*, *afterwhich*, *todays*. |
| A5 | **IBM findings pinned to the wrong element.** `html_lang_exists` fires on pages that do have `lang="en"`, because the missing `lang` is inside an embedded iframe (Vimeo oEmbed, HubSpot). The selector shows as `html` for SVG findings. | FCN, Four | `/services/quality` and four.agency both have `<html lang="en">`. | High severity, and misleading |
| A6 | **RSS feeds audited as pages** (`/taxonomy/term/*/feed`, crawled over **http**) | FCN | These produce "Page has no title", "Page language is not set", "no main heading" and "no skip link", all High or Medium. | Invented High-severity findings |

## B. Real findings, but inflated (one problem shown as many)

| # | Finding | Tickets | Reality |
|---|---|---|---|
| B1 | FCN hamburger button has no text | 14 Critical | One header component on every page (confirmed: `<button class="hamburger">` has only spans). Should be **1 ticket**. |
| B2 | FCN social and footer links have no text | 11 High | One footer component: the `aria-label` is on the `<li>`, not the `<a>`, and the icon is `aria-hidden`. **1 ticket.** |
| B3 | GTM `<noscript><iframe>` has no title | FCN 36, Four 10, Swann 32 | One snippet. It's also not an HTML validity error (the HTML spec doesn't require `title`). It's an accessibility nicety on content shown only when JavaScript is off, yet it is reported as the "most serious" markup issue. |
| B4 | Touch targets "smaller than recommended" (WCAG **2.5.5, AAA**, 44px) | FCN 152, Swann 102, Four 67 | An AAA guideline that counts against the score once per template. The AA rule (2.5.8, 24px) is reported separately and correctly. |
| B5 | "Content outside landmarks" (`region`), heading order, no `h1`, multiple `h1` | FCN 36+10+6 | These are axe **best-practice** rules, not WCAG failures, but they are scored as Medium. |
| B6 | The same issue from both engines (axe + IBM) | All | `html-has-lang` + `html_lang_exists`, `color-contrast` + `text_contrast_sufficient`, `link-name` + `a_text_purpose`, `frame-title` + `frame_title_exists`, `image-alt` + `img_alt_valid`. Each pair is the same issue counted twice. |
| B7 | Swann-Morton: no page language, logo without alt, carousel ARIA | 16 / 26 / 19 tickets | All real (confirmed: `<html class="frutiger">` has no `lang`, and `swann-logo.gif` has no alt), but each is one site-wide template issue. |

## C. Crawl scope and duplicate URLs

- **The same page is audited more than once:**
  - `?page=0` alongside the base URL
  - `index%2Ephp/node/1385` alongside `/node/1385` (Four)
  - `/node/NNN` alongside its alias (FCN)
  - http and https versions of the same URL
- **Pagination** (`?page=1…5`) and **taxonomy listings** each count as a separate page. In the future readiness table, pagination pages show as repeated rows (for example, `/latest/news` three times).
- **four.agency stopped early.** The run summary records `stoppedEarly: true` after 60 pages, with a 200-page limit. **None of the reports says so.**
- **Swann-Morton audited 43 of 107 pages** by sampling per template. The overview states the numbers but doesn't explain the sampling, or that issue counts cover sampled pages only.

## D. Report presentation bugs

1. **"Future readiness" appears twice** in the overview score table in all three overviews (two rows with different descriptions).
2. **The ticket count differs between the app and the exports.** The run summary says 285 for Four (exports: 246) and 711 for Swann (exports: 647). The exports agree with each other.
3. **IBM rule titles are raw jargon in client reports.** Examples: "Page detected as HTML, but does not have a 'lang' attribute", and "The ARIA role 'presentation' is not valid for the element <li> and may be ignored…". The axe titles are plain English, so the two read inconsistently.
4. **"Where" lines mix templates and labels:** "/, site header, every page, /*, /prum-fingerprint-sfr…".
5. **Vulnerable software** is Critical and in the top three, based only on the `Server: Apache/2.4.58 (Ubuntu)` header. Ubuntu backports security fixes without changing the version number, so the header can't show the server is vulnerable. It should be presented as "check with your host", not as Critical.
6. **Contradiction about trackers.** Each page's profile marks GTM and Clarity as `blocked: true`, but the trackers-before-consent finding (correctly) says they load. *Confirmed live: Clarity, GTM and GA4 fire before any consent on fcn.police.uk.*

## E. Checked and correct ✔

- **Trackers before consent** (FCN): real, and High is fair.
- **Hidden `h1` on the FCN home page** (the "Home page" heading isn't displayed): real.
- **Missing `<label>` on the `/resources` filters**: real.
- **Future readiness report** (FCN):
  - no `sitemap.xml` (404): correct
  - no JSON-LD: correct
  - no meta description on the main pages: correct
  - no `og:image`: correct
  - no `tel:` links: correct
- **Security headers:** missing HSTS and CSP on FCN is real (confirmed from the response headers).
- **Swann-Morton:** missing `lang`, logo without alt and carousel `role="listbox"`: all real.
- **CSV ↔ Word:** ticket IDs and counts match across `tickets.csv`, `report.docx`, `client-report.docx` and `overview.docx` for all three sites.
