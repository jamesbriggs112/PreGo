// Plain-English wording for rules, used in tickets and the Word report. The report is read by client
// project managers, so this avoids jargon; selectors and rule IDs go in the CSV instead.
// Rules without an entry fall back to the engine's own text.

import { AXE_EQUIVALENT, ibmGuidance } from './ibm/ibm-guidance.js';
import { axeFallbackGuidance } from './axe/axe-guidance.js';

export type Effort = 'Small' | 'Medium' | 'Large';

export interface RuleGuidance {
  /** Short statement of the problem. */
  title: string;
  description: string;
  whyItMatters: string;
  recommendation: string;
  effort: Effort;
}

const AXE: Record<string, RuleGuidance> = {
  'image-alt': {
    title: 'Images have no text alternative',
    description: 'Images are missing an alt attribute, so there is no text describing them.',
    whyItMatters: 'Screen reader users hear nothing, or the file name, instead of what the image shows. If the image is a link, they can’t tell where it goes.',
    recommendation: 'Add an alt attribute to every image. Describe what the image conveys, or use alt="" if it is purely decorative.',
    effort: 'Small',
  },
  'color-contrast': {
    title: 'Text does not stand out enough from its background',
    description: 'The contrast between text and background colours is below the WCAG minimum (4.5:1 for normal text, 3:1 for large text).',
    whyItMatters: 'People with low vision or colour blindness, and anyone reading on a phone in sunlight, may not be able to read this text.',
    recommendation: 'Darken the text or lighten the background until the contrast ratio meets 4.5:1 (3:1 for large text). Update the colour in the design system so every use is fixed.',
    effort: 'Small',
  },
  'color-contrast-enhanced': {
    title: 'Text does not meet enhanced contrast',
    description: 'The contrast between text and background is below the AAA level of 7:1.',
    whyItMatters: 'Higher contrast helps people with moderate low vision read comfortably.',
    recommendation: 'Increase contrast to 7:1 for body text where the design allows.',
    effort: 'Small',
  },
  label: {
    title: 'Form fields have no label',
    description: 'Form fields have no programmatic label. Placeholder text alone does not count, because it disappears when the user types.',
    whyItMatters: 'Screen reader users are not told what to enter, and voice control users can’t say the field’s name to select it.',
    recommendation: 'Give every field a visible <label> linked with for/id, or wrap the field in the label.',
    effort: 'Small',
  },
  'select-name': {
    title: 'Drop-down menus have no label',
    description: 'Select menus have no accessible name.',
    whyItMatters: 'Screen reader users hear "combo box" with no indication of what it is for.',
    recommendation: 'Add a visible <label> linked to the select with for/id.',
    effort: 'Small',
  },
  'html-has-lang': {
    title: 'Page language is not set',
    description: 'The <html> element has no lang attribute.',
    whyItMatters: 'Screen readers guess the language and may read the page with the wrong pronunciation. Browser translation also works less well.',
    recommendation: 'Add lang="en" (or the correct language code) to the <html> element in the page template.',
    effort: 'Small',
  },
  'html-lang-valid': {
    title: 'Page language code is not valid',
    description: 'The lang attribute on <html> is not a valid language code.',
    whyItMatters: 'Screen readers can’t pick the right voice and pronunciation.',
    recommendation: 'Use a valid BCP 47 code such as en, en-GB or cy.',
    effort: 'Small',
  },
  'heading-order': {
    title: 'Heading levels are skipped',
    description: 'Headings jump more than one level (for example from h1 to h3), so the page outline has gaps.',
    whyItMatters: 'Screen reader users navigate by headings. Skipped levels suggest missing sections and make the structure harder to follow.',
    recommendation: 'Use heading levels in order without skipping. Change the styling with CSS rather than picking a heading level for its size.',
    effort: 'Small',
  },
  'page-has-heading-one': {
    title: 'Page has no main heading',
    description: 'The page has no level-one heading.',
    whyItMatters: 'A main heading tells screen reader users what the page is about and gives them a starting point.',
    recommendation: 'Add a single h1 that describes the page’s purpose.',
    effort: 'Small',
  },
  'empty-heading': {
    title: 'Headings are empty',
    description: 'Heading elements contain no text a screen reader can read.',
    whyItMatters: 'Screen reader users hear "heading" with nothing after it, which is confusing when navigating by headings.',
    recommendation: 'Remove empty headings or give them meaningful text.',
    effort: 'Small',
  },
  'document-title': {
    title: 'Page has no title',
    description: 'The page has no <title>, or it is empty.',
    whyItMatters: 'The title is the first thing screen readers announce and what appears in browser tabs and search results.',
    recommendation: 'Give every page a unique, descriptive title.',
    effort: 'Small',
  },
  'link-name': {
    title: 'Links have no text',
    description: 'Links have no text a screen reader can read, often because they contain only an icon or image.',
    whyItMatters: 'Screen reader users can’t tell where the link goes.',
    recommendation: 'Add visible link text, or alt text on the image inside the link, or an aria-label.',
    effort: 'Small',
  },
  'button-name': {
    title: 'Buttons have no text',
    description: 'Buttons have no text a screen reader can read, often because they contain only an icon.',
    whyItMatters: 'Screen reader and voice control users can’t tell what the button does or activate it by name.',
    recommendation: 'Add visible text or an aria-label that describes the action.',
    effort: 'Small',
  },
  'input-button-name': {
    title: 'Input buttons have no text',
    description: 'Input buttons have no value or accessible name.',
    whyItMatters: 'Screen reader users can’t tell what the button does.',
    recommendation: 'Give the input a value attribute describing the action.',
    effort: 'Small',
  },
  'input-image-alt': {
    title: 'Image buttons have no text alternative',
    description: 'Image inputs have no alt text.',
    whyItMatters: 'Screen reader users can’t tell what the button does.',
    recommendation: 'Add alt text describing the action, such as alt="Search".',
    effort: 'Small',
  },
  region: {
    title: 'Some content sits outside the page landmarks',
    description: 'Content is not inside a landmark such as header, nav, main or footer.',
    whyItMatters: 'Screen reader users jump between landmarks to find content. Anything outside them is easy to miss.',
    recommendation: 'Wrap all content in the appropriate landmark elements in the page template.',
    effort: 'Medium',
  },
  'landmark-one-main': {
    title: 'Page has no main content landmark',
    description: 'The page has no <main> element (or role="main").',
    whyItMatters: 'Screen reader and keyboard users can’t jump straight to the main content.',
    recommendation: 'Wrap the page’s main content in a single <main> element.',
    effort: 'Small',
  },
  bypass: {
    title: 'No way to skip repeated content',
    description: 'The page has no skip link, heading or landmark that lets users bypass the navigation.',
    whyItMatters: 'Keyboard users must tab through every navigation link on every page before reaching the content.',
    recommendation: 'Add a "Skip to main content" link as the first focusable element, and use a <main> landmark.',
    effort: 'Small',
  },
  list: {
    title: 'Lists are not built correctly',
    description: 'A list element contains children other than list items.',
    whyItMatters: 'Screen readers announce the number of items in a list. Broken markup gives wrong counts or no list at all.',
    recommendation: 'Make sure <ul> and <ol> contain only <li> elements (or script/template).',
    effort: 'Small',
  },
  listitem: {
    title: 'List items are outside a list',
    description: 'List items are not inside a <ul> or <ol>.',
    whyItMatters: 'Screen readers can’t announce them as part of a list.',
    recommendation: 'Wrap list items in a <ul> or <ol>.',
    effort: 'Small',
  },
  'duplicate-id-aria': {
    title: 'IDs used by accessibility features are duplicated',
    description: 'Several elements share an ID that labels or describes something.',
    whyItMatters: 'Assistive technology may read the wrong label or description.',
    recommendation: 'Make every ID unique on the page.',
    effort: 'Small',
  },
  'frame-title': {
    title: 'Embedded frames have no title',
    description: 'Iframes have no title attribute.',
    whyItMatters: 'Screen reader users are not told what the embedded content is (a map, a video, a form).',
    recommendation: 'Add a short, descriptive title to each iframe.',
    effort: 'Small',
  },
  'meta-viewport': {
    title: 'Zooming is disabled on mobile',
    description: 'The viewport meta tag stops users zooming in.',
    whyItMatters: 'People with low vision rely on pinch-to-zoom to read text on phones.',
    recommendation: 'Remove user-scalable=no and maximum-scale values below 2 from the viewport meta tag.',
    effort: 'Small',
  },
  'aria-hidden-focus': {
    title: 'Hidden content can still receive keyboard focus',
    description: 'Elements hidden from screen readers with aria-hidden contain focusable items.',
    whyItMatters: 'Keyboard and screen reader users can land on something they’re told isn’t there.',
    recommendation: 'Make the content inside aria-hidden regions unfocusable (tabindex="-1" or inert), or stop hiding it.',
    effort: 'Medium',
  },
  'nested-interactive': {
    title: 'Interactive controls are nested inside each other',
    description: 'A control (such as a button) contains another control.',
    whyItMatters: 'Screen readers may not announce the inner control, and keyboard behaviour becomes unpredictable.',
    recommendation: 'Separate the controls so none is inside another.',
    effort: 'Medium',
  },
  'target-size': {
    title: 'Touch targets are too small',
    description: 'Interactive targets are smaller than 24 by 24 CSS pixels without enough spacing.',
    whyItMatters: 'People with tremors or limited dexterity, and anyone using a touchscreen, may tap the wrong thing.',
    recommendation: 'Make targets at least 24 by 24 pixels (44 by 44 is better on touchscreens and kiosks), or add spacing around them.',
    effort: 'Small',
  },
  'link-in-text-block': {
    title: 'Links in text rely on colour alone',
    description: 'Links inside paragraphs are distinguished from surrounding text only by colour.',
    whyItMatters: 'People who can’t distinguish the colours won’t see that the text is a link.',
    recommendation: 'Underline links in body text, or give them 3:1 contrast with surrounding text plus a non-colour cue on hover and focus.',
    effort: 'Small',
  },
  'scrollable-region-focusable': {
    title: 'Scrollable areas can’t be reached by keyboard',
    description: 'A scrolling region has no focusable content and can’t itself be focused.',
    whyItMatters: 'Keyboard users can’t scroll to read the hidden content.',
    recommendation: 'Add tabindex="0" and an accessible name to the scrollable region.',
    effort: 'Small',
  },
  'autocomplete-valid': {
    title: 'Form fields use an invalid autocomplete value',
    description: 'The autocomplete attribute has a value browsers don’t recognise.',
    whyItMatters: 'Browsers can’t fill in personal details automatically, which helps people with memory or motor impairments.',
    recommendation: 'Use a valid autocomplete token such as name, email or postal-code.',
    effort: 'Small',
  },
  'svg-img-alt': {
    title: 'SVG images have no text alternative',
    description: 'SVGs with role="img" have no accessible name.',
    whyItMatters: 'Screen reader users don’t know what the graphic shows.',
    recommendation: 'Add a <title> inside the SVG, or aria-label on it.',
    effort: 'Small',
  },
  'role-img-alt': {
    title: 'Elements marked as images have no text alternative',
    description: 'Elements with role="img" have no accessible name.',
    whyItMatters: 'Screen reader users don’t know what the image shows.',
    recommendation: 'Add an aria-label describing the image.',
    effort: 'Small',
  },
  'video-caption': {
    title: 'Videos have no captions',
    description: 'Video elements have no captions track.',
    whyItMatters: 'Deaf and hard-of-hearing visitors miss the spoken content, as does anyone watching with the sound off.',
    recommendation: 'Add a captions track (<track kind="captions">) for every video.',
    effort: 'Medium',
  },
};

/** Prego's own rules (state map, canvas detection). */
const PREGO: Record<string, RuleGuidance> = {
  'dead-end': {
    title: 'Screen has no way back or home',
    description: 'Once a visitor reaches this screen, nothing on it takes them anywhere else.',
    whyItMatters: 'Visitors get stuck. On a kiosk they have to wait for the idle timer or walk away, and the next visitor finds the interactive on the wrong screen.',
    recommendation: 'Add Back and Home buttons in the same place as on other screens.',
    effort: 'Small',
  },
  'no-op-action': {
    title: 'Button does nothing',
    description: 'Pressing this control doesn’t change anything on the screen.',
    whyItMatters: 'Visitors assume the interactive is broken and lose trust in it. Screen reader users get no feedback at all.',
    recommendation: 'Make the control do what its label says, or remove it. If it’s meant to be disabled, show that visually and mark it as disabled.',
    effort: 'Medium',
  },
  'deep-content': {
    title: 'Content is buried too deep',
    description: 'This screen takes more taps from the start than recommended to reach.',
    whyItMatters: 'Each extra step loses visitors, especially in a busy gallery where people give an interactive only a minute or two.',
    recommendation: 'Flatten the menu structure or add a shortcut to this content from a higher level.',
    effort: 'Large',
  },
  'keyboard-trap': {
    title: 'Keyboard focus gets trapped',
    description: 'Once keyboard focus reaches this element, pressing Tab doesn’t move it on.',
    whyItMatters: 'People who use a keyboard or switch device instead of a mouse get stuck and can’t reach anything else on the page.',
    recommendation: 'Let Tab and Shift+Tab move focus out of the element. If it’s a widget that uses arrow keys inside, make sure Tab still leaves it.',
    effort: 'Small',
  },
  'focus-not-visible': {
    title: 'Keyboard focus is invisible',
    description: 'When this element has keyboard focus, nothing about its appearance changes.',
    whyItMatters: 'Keyboard users can’t see where they are on the page, so they can’t tell what pressing Enter will do.',
    recommendation: 'Don’t remove focus outlines. If the design needs a different style, use :focus-visible to show a clear outline or ring with at least 3:1 contrast.',
    effort: 'Small',
  },
  reflow: {
    title: 'Content needs sideways scrolling on narrow screens',
    description: 'At 320 pixels wide (a phone, or a desktop zoomed to 400%), this element is wider than the screen and the page scrolls sideways.',
    whyItMatters: 'People who zoom in to read have to scroll back and forth along every line, which is slow and easy to get lost in.',
    recommendation: 'Let the element shrink and wrap: use max-width: 100% for images and media, and avoid fixed pixel widths on containers.',
    effort: 'Medium',
  },
  'zoom-text-clipped': {
    title: 'Text is cut off when zoomed',
    description: 'At 200% zoom, text in this element no longer fits and part of it is hidden.',
    whyItMatters: 'People with low vision who zoom the page lose part of the content without knowing it is there.',
    recommendation: 'Avoid fixed heights and overflow: hidden on boxes that contain text; let them grow with their content.',
    effort: 'Small',
  },
  'text-spacing': {
    title: 'Text is cut off with wider text spacing',
    description: 'When line, letter and word spacing are increased (as many readers with dyslexia do), text in this element is cut off.',
    whyItMatters: 'People who adjust text spacing to read more easily lose part of the content.',
    recommendation: 'Don’t fix the height of elements that contain text, and avoid overflow: hidden on them.',
    effort: 'Small',
  },
  'target-size-touch': {
    title: 'Touch targets are smaller than recommended',
    description: 'On a touchscreen, this control is smaller than 44 by 44 pixels.',
    whyItMatters: 'Small targets are hard to hit for people with limited dexterity, older visitors and anyone using a kiosk standing up.',
    recommendation: 'Make touch targets at least 44 by 44 pixels, using padding if the visible control should stay small.',
    effort: 'Small',
  },
  'skip-link-missing': {
    title: 'No “skip to content” link',
    description: 'Several links and controls come before the main content, and there is no link to skip past them.',
    whyItMatters: 'Keyboard and screen reader users must move through the whole header and navigation on every page before reaching the content.',
    recommendation: 'Add a “Skip to main content” link as the first focusable element, pointing at the main content’s ID. It can stay hidden until focused.',
    effort: 'Small',
  },
  'skip-link-broken': {
    title: 'The skip link goes nowhere',
    description: 'The first link looks like a skip link, but the place it points to doesn’t exist on the page.',
    whyItMatters: 'Keyboard users who use it stay at the top of the page.',
    recommendation: 'Give the main content the ID the skip link points to, and make sure that element can receive focus (tabindex="-1" if needed).',
    effort: 'Small',
  },
  'multiple-h1': {
    title: 'Page has more than one main heading',
    description: 'There is more than one level-one heading on the page.',
    whyItMatters: 'Screen reader users rely on a single main heading to understand what the page is about; several make the structure unclear.',
    recommendation: 'Keep one h1 that describes the page, and use h2 and lower for sections.',
    effort: 'Small',
  },
  'no-landmarks': {
    title: 'Page has no landmarks',
    description: 'The page has no header, navigation, main or footer landmarks.',
    whyItMatters: 'Screen reader users jump between landmarks to find their way around. Without them they have to read the whole page in order.',
    recommendation: 'Use <header>, <nav>, <main> and <footer> elements in the page template.',
    effort: 'Medium',
  },
  'duplicate-title': {
    title: 'Pages share the same title',
    description: 'Several different pages have exactly the same page title.',
    whyItMatters: 'Titles are the first thing a screen reader announces and what people see in tabs, history and search results. Identical titles make pages impossible to tell apart.',
    recommendation: 'Give every page a unique title that starts with what is specific to it, e.g. “Paintings | Our collection | Museum of Making”.',
    effort: 'Small',
  },
  'colour-near-duplicates': {
    title: 'Colours that are almost, but not quite, the same',
    description: 'Several colours are so close together that they look identical, which suggests they were picked by eye rather than from a palette.',
    whyItMatters: 'Near-duplicate colours make the interface look slightly inconsistent and make it harder to keep contrast and branding right when the design changes.',
    recommendation: 'Pick one value from the design system’s palette and use it everywhere, ideally through a shared CSS variable.',
    effort: 'Small',
  },
  'too-many-greys': {
    title: 'Too many shades of grey',
    description: 'The site uses more distinct greys than a typical design system needs.',
    whyItMatters: 'A sprawling grey palette is a sign styles have drifted. It makes text and borders look inconsistent and contrast hard to manage.',
    recommendation: 'Reduce greys to a small, named set (for example text, muted text, border, background) and replace the rest.',
    effort: 'Medium',
  },
  'too-many-fonts': {
    title: 'Too many typefaces',
    description: 'Text on the site is set in more typefaces than a consistent design usually uses.',
    whyItMatters: 'Mixing many typefaces looks unpolished and slows pages down with extra font files.',
    recommendation: 'Limit the site to its brand typefaces (usually one or two) and remove the others from the CSS.',
    effort: 'Small',
  },
  'font-size-near-duplicates': {
    title: 'Text sizes that are almost the same',
    description: 'Text sizes a pixel or less apart are in use, which usually means sizes were set one by one instead of from a type scale.',
    whyItMatters: 'Sizes that are nearly equal look like mistakes and make the hierarchy of headings and body text less clear.',
    recommendation: 'Use a defined type scale and replace the odd sizes with the nearest step.',
    effort: 'Small',
  },
  'too-many-font-sizes': {
    title: 'Too many text sizes',
    description: 'The site uses more distinct text sizes than a type scale normally has.',
    whyItMatters: 'Too many sizes blur the difference between headings, body text and captions.',
    recommendation: 'Define a type scale of six to eight sizes and map every style onto it.',
    effort: 'Medium',
  },
  'line-height-near-duplicates': {
    title: 'Line heights that differ by a hair',
    description: 'Line heights only fractionally different from each other are in use.',
    whyItMatters: 'Small, unintended differences make blocks of text look uneven next to each other.',
    recommendation: 'Use a small set of line heights from the design system (for example 1.2 for headings and 1.5 for body text).',
    effort: 'Small',
  },
  'spacing-near-duplicates': {
    title: 'Spacing values a pixel apart',
    description: 'Margins or padding a pixel apart (such as 15px and 16px) are in use.',
    whyItMatters: 'Off-by-one spacing makes layouts look subtly misaligned and is a sign spacing isn’t coming from a shared scale.',
    recommendation: 'Use a spacing scale (for example multiples of 4px) and replace odd values with the nearest step.',
    effort: 'Small',
  },
  'meta-description-missing': {
    title: 'Page has no meta description',
    description: 'The page has no meta description: the short summary search engines and link previews show.',
    whyItMatters: 'Without one, search results and shared links show whatever text the search engine picks, which is often unhelpful.',
    recommendation: 'Write a unique, plain-English summary of 50 to 160 characters for each page.',
    effort: 'Small',
  },
  'meta-description-length': {
    title: 'Meta description is too short or too long',
    description: 'The page’s meta description is outside the 50 to 160 characters that show well in search results.',
    whyItMatters: 'Very short descriptions say little; long ones get cut off mid-sentence in search results.',
    recommendation: 'Rewrite it to between 50 and 160 characters.',
    effort: 'Small',
  },
  'title-length': {
    title: 'Page title is too short or too long',
    description: 'The page title is outside the 10 to 65 characters that show in full in search results and browser tabs.',
    whyItMatters: 'Long titles are cut off; very short ones don’t say what the page is.',
    recommendation: 'Start the title with what is specific to the page and keep it under 65 characters.',
    effort: 'Small',
  },
  'open-graph-missing': {
    title: 'Shared links have no preview details',
    description: 'Open Graph tags (og:title, og:description, og:image) are missing, so social networks and messaging apps can’t build a proper preview.',
    whyItMatters: 'Links shared on social media and in messages look bare and get fewer clicks.',
    recommendation: 'Add og:title, og:description and og:image tags to the page template.',
    effort: 'Small',
  },
  'alt-text-unhelpful': {
    title: 'Alt text doesn’t describe the image',
    description: 'The image has alt text, but it’s a file name, a camera reference or just a word like “image”.',
    whyItMatters: 'Screen reader users hear the file name or “image” instead of what the picture shows.',
    recommendation: 'Replace it with a short description of what the image conveys, or alt="" if it’s purely decorative.',
    effort: 'Small',
  },
  'broken-link': {
    title: 'Broken link',
    description: 'A link leads to a page that returns an error, usually “page not found”.',
    whyItMatters: 'Visitors hit a dead end, lose trust in the site, and search engines rank pages with broken links lower.',
    recommendation: 'Update the link to the right address, or remove it. If the page moved, add a redirect from the old address.',
    effort: 'Small',
  },
  'link-access-denied': {
    title: 'Link refused access to Prego',
    description: 'A link leads to a page that answered “access denied” (HTTP 401 or 403). Some servers turn away automated tools, so the page may work for visitors.',
    whyItMatters: 'If visitors are refused too, the link is a dead end. If only automated tools are, search engines and AI assistants may be refused as well.',
    recommendation: 'Open the link in a normal browser. If it’s refused there, fix or remove the link; if not, check the server’s rules for automated visitors.',
    effort: 'Small',
  },
  'no-https': {
    title: 'Site isn’t served over HTTPS',
    description: 'Pages are served over plain HTTP, so traffic between the visitor and the site isn’t encrypted.',
    whyItMatters: 'Anyone on the same network can read or change what visitors see and send, and browsers mark the site as “Not secure”.',
    recommendation: 'Serve every page over HTTPS and redirect HTTP requests to it.',
    effort: 'Medium',
  },
  'mixed-content': {
    title: 'Secure pages load insecure content',
    description: 'An HTTPS page loads images, scripts or styles over plain HTTP.',
    whyItMatters: 'Browsers block or warn about mixed content, so parts of the page may break, and the insecure files can be tampered with.',
    recommendation: 'Load every resource over HTTPS.',
    effort: 'Small',
  },
  'missing-hsts': {
    title: 'Browsers aren’t told to always use HTTPS',
    description: 'The Strict-Transport-Security header is missing.',
    whyItMatters: 'Without it, a visitor’s first request can be intercepted and downgraded to plain HTTP.',
    recommendation: 'Send Strict-Transport-Security: max-age=31536000; includeSubDomains on every HTTPS response.',
    effort: 'Small',
  },
  'missing-csp': {
    title: 'No Content Security Policy',
    description: 'The Content-Security-Policy header is missing, so the browser will run scripts from anywhere.',
    whyItMatters: 'A Content Security Policy limits the damage if an attacker manages to inject a script (cross-site scripting).',
    recommendation: 'Add a Content-Security-Policy that lists the sources the site actually uses, starting in report-only mode to test it.',
    effort: 'Medium',
  },
  'weak-csp': {
    title: 'Content Security Policy is too permissive',
    description: 'The Content Security Policy allows inline scripts, eval or scripts from any source.',
    whyItMatters: 'A permissive policy gives little protection against injected scripts.',
    recommendation: 'Remove unsafe-inline and unsafe-eval from script sources; use nonces or hashes for any inline scripts.',
    effort: 'Medium',
  },
  'missing-frame-protection': {
    title: 'Pages can be embedded by other sites',
    description: 'Neither X-Frame-Options nor a frame-ancestors policy stops other sites putting these pages in a frame.',
    whyItMatters: 'Attackers can overlay the site in an invisible frame and trick visitors into clicking things (clickjacking).',
    recommendation: 'Send Content-Security-Policy: frame-ancestors \'self\' (or X-Frame-Options: SAMEORIGIN).',
    effort: 'Small',
  },
  'missing-referrer-policy': {
    title: 'No referrer policy',
    description: 'The Referrer-Policy header is missing.',
    whyItMatters: 'Full page addresses, which can include private details, may be sent to other sites when visitors follow links.',
    recommendation: 'Send Referrer-Policy: strict-origin-when-cross-origin.',
    effort: 'Small',
  },
  'missing-permissions-policy': {
    title: 'No permissions policy',
    description: 'The Permissions-Policy header is missing, so the site doesn’t limit which browser features embedded content can use.',
    whyItMatters: 'Third-party content could request the camera, microphone or location without the site meaning to allow it.',
    recommendation: 'Send a Permissions-Policy that switches off features the site doesn’t use, e.g. camera=(), microphone=(), geolocation=().',
    effort: 'Small',
  },
  'missing-nosniff': {
    title: 'Browsers may guess file types',
    description: 'X-Content-Type-Options: nosniff isn’t set.',
    whyItMatters: 'Browsers may treat uploaded or mislabelled files as scripts, which attackers can exploit.',
    recommendation: 'Send X-Content-Type-Options: nosniff on every response.',
    effort: 'Small',
  },
  'insecure-cookie': {
    title: 'Cookies are set without security flags',
    description: 'Cookies are set without the Secure, HttpOnly or SameSite attributes.',
    whyItMatters: 'Cookies without these flags can be stolen by scripts, sent over plain HTTP or used in cross-site attacks.',
    recommendation: 'Set Secure and SameSite on every cookie, and HttpOnly on any cookie scripts don’t need to read.',
    effort: 'Small',
  },
  'server-version-disclosed': {
    title: 'Server software versions are revealed',
    description: 'Response headers reveal the server or framework and its version.',
    whyItMatters: 'Attackers use version numbers to look up known vulnerabilities to try.',
    recommendation: 'Remove version numbers from the Server and X-Powered-By headers.',
    effort: 'Small',
  },
  'canvas-content': {
    title: 'Content drawn in a canvas needs manual review',
    description: 'A large part of the screen is drawn inside a <canvas> element (2D or WebGL). Automated accessibility checks cannot see anything drawn there.',
    whyItMatters: 'Screen reader users get nothing from canvas content unless it is described another way, and keyboard users may not be able to operate controls drawn in it. Automated checks can’t tell either way, so this needs a person to test it.',
    recommendation: 'Test the canvas by hand with a screen reader and a keyboard. Give it an accessible name, provide the same information and controls as real HTML (alongside or as fallback content), and make sure it respects reduced motion.',
    effort: 'Medium',
  },
  'journey-step-failed': {
    title: 'Journey could not be completed',
    description: 'A step of a recorded journey could not be replayed: the element it uses was missing, hidden or didn’t respond.',
    whyItMatters: 'If an automated replay can’t get through the journey, visitors may not be able to either. It can also mean the journey recording is out of date.',
    recommendation: 'Try the journey by hand. If it works, record it again; if it doesn’t, fix the step that fails.',
    effort: 'Medium',
  },
  'inconsistent-navigation': {
    title: 'Navigation behaves inconsistently',
    description: 'A Home or Back button goes somewhere different here than it does on other screens.',
    whyItMatters: 'Visitors learn how navigation works from the first few screens. When it changes, they get lost and can’t predict where a button will take them.',
    recommendation: 'Make Home always go to the same screen, and Back always return to the screen the visitor came from.',
    effort: 'Small',
  },  noindex: {
    title: 'Pages tell search engines not to list them',
    description: 'A robots meta tag or X-Robots-Tag header says “noindex”, usually left over from staging.',
    whyItMatters: 'Search engines will drop these pages from their results, so people searching won’t find the site.',
    recommendation: 'Remove the noindex instruction from every page that should be found in search, as part of the launch checklist.',
    effort: 'Small',
  },
  'robots-blocks-all': {
    title: 'robots.txt blocks the whole site',
    description: 'robots.txt tells every search engine not to crawl any page (“Disallow: /”), usually left over from staging.',
    whyItMatters: 'Search engines won’t crawl the site, so new pages won’t appear in results and existing ones can drop out.',
    recommendation: 'Replace the staging robots.txt with the live one, allowing everything except private areas, and list the sitemap.',
    effort: 'Small',
  },
  'staging-links': {
    title: 'Links point at a staging or development address',
    description: 'Links, images or scripts use the address of a staging, development or local server.',
    whyItMatters: 'Once the site is live these break or send visitors to the unfinished staging site, and they can reveal internal addresses.',
    recommendation: 'Use relative links, or replace the staging address with the live one across the content and templates.',
    effort: 'Small',
  },
  'staging-canonical': {
    title: 'The canonical address is a staging address',
    description: 'The page’s canonical link names a staging, development or local address.',
    whyItMatters: 'Search engines treat the canonical as the real address, so they may list the staging site or ignore the live page.',
    recommendation: 'Generate canonical links from the live site address.',
    effort: 'Small',
  },
  'placeholder-text': {
    title: 'Placeholder text is still on the page',
    description: 'The page contains placeholder or unfinished text such as “Lorem ipsum”, “TODO” or “[insert …]”.',
    whyItMatters: 'Visitors see an unfinished site, which undermines trust in the organisation.',
    recommendation: 'Replace the placeholder with final copy, or hide the section until the copy is ready.',
    effort: 'Small',
  },
  // No longer checked: it meant requesting an address the site doesn't link to. Kept for earlier audits' tickets.
  'soft-404': {
    title: 'Missing pages don’t return a “not found” status',
    description: 'An address that doesn’t exist returned a success status instead of 404.',
    whyItMatters: 'Search engines may list error pages as real content, and monitoring tools can’t spot broken links.',
    recommendation: 'Make the server return a 404 status with the “page not found” page.',
    effort: 'Small',
  },
  'no-sitemap': {
    title: 'There’s no sitemap',
    description: 'No sitemap.xml was found, and robots.txt doesn’t point to one.',
    whyItMatters: 'A sitemap helps search engines find every page, especially new or deeply linked ones.',
    recommendation: 'Generate sitemap.xml from the CMS and list it in robots.txt.',
    effort: 'Small',
  },
  'no-favicon': {
    title: 'The site has no favicon',
    description: 'The page doesn’t link an icon with <link rel="icon">. Prego doesn’t request /favicon.ico, so an icon that’s only there may be missed.',
    whyItMatters: 'Browser tabs, bookmarks and search results show a blank or default icon, which looks unfinished.',
    recommendation: 'Add a favicon and link it from every page with <link rel="icon">.',
    effort: 'Small',
  },
  'certificate-expired': {
    title: 'The security certificate has expired',
    description: 'The site’s HTTPS certificate is past its expiry date.',
    whyItMatters: 'Browsers show a full-page security warning, and most visitors will leave rather than click through it.',
    recommendation: 'Renew the certificate now, and set up automatic renewal (for example with Let’s Encrypt).',
    effort: 'Small',
  },
  'certificate-expiring': {
    title: 'The security certificate expires soon',
    description: 'The site’s HTTPS certificate expires within 30 days.',
    whyItMatters: 'If it isn’t renewed in time, browsers will block the site with a security warning.',
    recommendation: 'Renew the certificate, and check that automatic renewal is working.',
    effort: 'Small',
  },
  'certificate-untrusted': {
    title: 'Browsers won’t trust the security certificate',
    description: 'The HTTPS certificate doesn’t match the address, is self-signed, or is missing part of its chain.',
    whyItMatters: 'Browsers show a security warning, and some devices refuse to connect at all.',
    recommendation: 'Install a certificate from a trusted authority that covers this address, including the intermediate certificates.',
    effort: 'Small',
  },
  // No longer checked: it meant a handshake offering only old protocols. Kept for earlier audits' tickets.
  'old-tls': {
    title: 'The server still accepts outdated encryption',
    description: 'The server accepts TLS 1.0 or 1.1, which have known weaknesses and are no longer supported by browsers.',
    whyItMatters: 'Old protocols can let an attacker weaken the encryption between visitors and the site, and they fail security reviews.',
    recommendation: 'Turn off TLS 1.0 and 1.1 on the server or CDN, leaving TLS 1.2 and 1.3.',
    effort: 'Small',
  },
  'vulnerable-library': {
    title: 'The site uses a JavaScript library with known security holes',
    description: 'A library the site loads is a version with publicly known vulnerabilities, according to the Retire.js and OSV.dev databases.',
    whyItMatters: 'Attackers look for these versions because the weaknesses and how to use them are published.',
    recommendation: 'Update the library to the version named in the ticket or later, then retest the pages that use it.',
    effort: 'Medium',
  },
  'vulnerable-software': {
    title: 'The site may run software with known security holes',
    description: 'The server or content management system names a version that public vulnerability databases (the NVD and OSV.dev) list as affected by known vulnerabilities.',
    whyItMatters: 'Attackers scan for sites announcing vulnerable versions, especially ones on CISA’s list of vulnerabilities being exploited. The version shown can be out of date or patched by the host, so it needs confirming.',
    recommendation: 'Confirm the version with whoever hosts or maintains the site. If it’s right, update to a supported release with the fixes, and stop the server announcing its version.',
    effort: 'Medium',
  },
  'end-of-life-software': {
    title: 'The site uses software that no longer gets security fixes',
    description: 'A version the site uses has reached the end of its support, according to endoflife.date, so new vulnerabilities in it won’t be fixed.',
    whyItMatters: 'Unsupported software collects unfixed weaknesses over time, and security reviews and insurers often treat it as a risk in itself.',
    recommendation: 'Plan an upgrade to a supported release. Some hosts and Linux distributions extend support, so check with them first.',
    effort: 'Large',
  },
  'trackers-before-consent': {
    title: 'Tracking starts before visitors agree to it',
    description: 'Analytics or advertising scripts load as soon as the page opens, before the visitor has answered the cookie banner.',
    whyItMatters: 'UK and EU privacy law (PECR and GDPR) requires consent before non-essential tracking. The ICO can act on this, and it undermines visitors’ trust.',
    recommendation: 'Load these scripts only after the visitor accepts the relevant cookies, for example with Google Consent Mode or the consent platform’s script blocking.',
    effort: 'Medium',
  },
  'cookieless-pings-before-consent': {
    title: 'Analytics sends cookieless pings before visitors agree',
    description: 'Google Analytics waits for consent before setting cookies, but sends cookieless measurement pings as soon as the page opens (Google Consent Mode).',
    whyItMatters: 'No cookies are set, so this is far less serious than tracking before consent. But the pings still send Google the page and the visitor’s browser details, and the ICO hasn’t said whether they need consent.',
    recommendation: 'Decide with your data protection lead whether pings before consent are acceptable. If not, switch Consent Mode to basic, so Google’s tags send nothing until the visitor accepts.',
    effort: 'Small',
  },
  'tracking-cookies-before-consent': {
    title: 'Tracking cookies are set before visitors agree to them',
    description: 'Analytics or advertising cookies are stored as soon as the page opens, before the visitor has answered the cookie banner.',
    whyItMatters: 'UK and EU privacy law (PECR and GDPR) requires consent before non-essential cookies are set.',
    recommendation: 'Set these cookies only after consent, and make sure rejecting cookies stops them being set.',
    effort: 'Medium',
  },
  'third-party-services': {
    title: 'Pages contact outside services',
    description: 'Before any consent is given, pages load files from or send requests to other organisations’ servers.',
    whyItMatters: 'Each outside service learns the visitor’s IP address and which page they’re on. They should be listed in the privacy notice, and some need consent.',
    recommendation: 'Check each service is needed and covered by the privacy notice. Host fonts and scripts on the site’s own server where you can.',
    effort: 'Small',
  },
  'no-accessibility-statement': {
    title: 'No accessibility statement is linked',
    description: 'None of the pages checked link to an accessibility statement.',
    whyItMatters: 'An accessibility statement tells disabled visitors what works, what doesn’t and how to get help. UK public sector sites must publish one and review it every year; for others it shows the organisation takes accessibility seriously.',
    recommendation: 'Publish an accessibility statement and link it from the footer of every page. GOV.UK has a model statement to start from.',
    effort: 'Small',
  },
  'accessibility-statement-outdated': {
    title: 'The accessibility statement is over a year old',
    description: 'The accessibility statement says it was last prepared, reviewed or updated more than a year ago.',
    whyItMatters: 'An out-of-date statement may describe problems that are fixed, or miss new ones. UK public sector sites must review theirs at least once a year.',
    recommendation: 'Test the site again, update the statement with what you find, and change its “last reviewed” date.',
    effort: 'Small',
  },
  spelling: {
    title: 'Possible spelling mistake',
    description: 'A word isn’t in the British English dictionary. It may be a typo, an American spelling, or a name or term the dictionary doesn’t know.',
    whyItMatters: 'Spelling mistakes make the site look careless and can undermine trust, especially on key pages.',
    recommendation: 'Correct the word if it’s a mistake. If it’s a name or a term you use on purpose, mark this ticket as a false positive and Prego won’t raise it again.',
    effort: 'Small',
  },
  'browser-script-error': {
    title: 'A script fails',
    description: 'A JavaScript error happens when the page loads in this browser.',
    whyItMatters: 'Features that depend on the script (menus, forms, carousels, booking widgets) may not work for visitors using this browser.',
    recommendation: 'Reproduce the error in this browser’s developer tools and fix the code, or add a fallback for the feature it relies on.',
    effort: 'Medium',
  },
  'browser-horizontal-scroll': {
    title: 'The page scrolls sideways',
    description: 'Something on the page is wider than the window in this browser, though not in Chrome.',
    whyItMatters: 'Visitors have to scroll sideways to read, and part of the content can be cut off, especially on phones.',
    recommendation: 'Find the element that’s too wide in this browser (often a fixed width, an unsupported CSS feature or a long word) and let it shrink to fit.',
    effort: 'Small',
  },
  'browser-element-missing': {
    title: 'Content or controls disappear',
    description: 'Elements that show in Chrome are missing or hidden in this browser.',
    whyItMatters: 'Visitors using this browser can’t see or use that content, which can block them completely if it’s a button or form.',
    recommendation: 'Check the listed elements in this browser and fix the CSS or script that hides them.',
    effort: 'Medium',
  },
  'browser-layout-differs': {
    title: 'The layout differs',
    description: 'Elements sit in a different place or at a different width than in Chrome.',
    whyItMatters: 'Small differences are normal, but large ones usually mean a CSS feature this browser handles differently, which can look broken.',
    recommendation: 'Compare the page side by side in both browsers and adjust the CSS for the listed elements.',
    effort: 'Small',
  },
  'no-analytics': {
    title: 'No analytics found',
    description: 'None of the common analytics scripts were found on the pages audited.',
    whyItMatters: 'If analytics is expected, the team won’t be able to measure the launch. If the site deliberately has none, ignore this.',
    recommendation: 'Check whether analytics should be installed, and if so add it (behind cookie consent where needed).',
    effort: 'Small',
  },
  // Future readiness
  'content-needs-javascript': {
    title: 'Page content only appears once JavaScript runs',
    description: 'Most of the page’s text isn’t in the HTML the server sends; it’s added by JavaScript in the browser.',
    whyItMatters: 'Many AI assistants, link previews and some search crawlers read the HTML without running JavaScript, so they see an almost empty page and can’t describe, quote or recommend it.',
    recommendation: 'Render the main content on the server (server-side rendering or static generation), so it’s in the HTML before any script runs.',
    effort: 'Large',
  },
  'structured-data-invalid': {
    title: 'Structured data can’t be read',
    description: 'A JSON-LD block on the page isn’t valid JSON.',
    whyItMatters: 'Search engines and AI tools ignore structured data they can’t read, so rich results and accurate answers about the page are lost.',
    recommendation: 'Fix the JSON (often a trailing comma or an unescaped quote) and test it with Google’s Rich Results Test or the Schema Markup Validator.',
    effort: 'Small',
  },
  'structured-data-missing': {
    title: 'No structured data',
    description: 'None of the pages audited describe themselves with schema.org structured data.',
    whyItMatters: 'Structured data tells search engines, AI assistants and voice search exactly what a page is (an organisation, an event, a product, an article, a FAQ), so they can show it accurately and quote it with confidence.',
    recommendation: 'Add JSON-LD for the main kinds of page: Organization on the home page, and Article, Event, Product, FAQPage or BreadcrumbList where they fit.',
    effort: 'Medium',
  },
  'organisation-data-missing': {
    title: 'The home page doesn’t say who runs the site',
    description: 'The home page has no schema.org Organization (or LocalBusiness) data.',
    whyItMatters: 'Search engines and AI assistants use it to identify the organisation behind the site: its name, logo, contact details and social profiles. Without it they piece this together, sometimes wrongly.',
    recommendation: 'Add Organization (or LocalBusiness) JSON-LD to the home page with the name, URL, logo, contact point and sameAs links to official profiles.',
    effort: 'Small',
  },
  'sitemap-no-dates': {
    title: 'The sitemap doesn’t say when pages changed',
    description: 'Most entries in the sitemap have no last-modified date.',
    whyItMatters: 'Search engines and AI crawlers use the dates to find new and updated content quickly; without them, changes can take longer to show up.',
    recommendation: 'Have the CMS or build write a <lastmod> date for each page in sitemap.xml, from when its content last changed.',
    effort: 'Small',
  },
  // Search and sharing
  'share-image-broken': {
    title: 'The share image doesn’t load',
    description: 'The image named for link previews (og:image or twitter:image) couldn’t be loaded.',
    whyItMatters: 'When someone shares a link on LinkedIn, Facebook, X, WhatsApp or Slack, it shows with no picture, so it’s less likely to be noticed or clicked.',
    recommendation: 'Point og:image at an image that exists, using its full https:// address, and check it in each platform’s link preview tool.',
    effort: 'Small',
  },
  'share-image-small': {
    title: 'The share image is too small',
    description: 'The image used for link previews is smaller than platforms need for a large card.',
    whyItMatters: 'Shared links show a small thumbnail instead of a large image, so they stand out less in feeds and messages.',
    recommendation: 'Use a share image of 1200 × 630 pixels, with the important part in the middle so it survives cropping to a square.',
    effort: 'Small',
  },
  'share-image-relative': {
    title: 'The share image address isn’t complete',
    description: 'og:image is given as a relative address rather than a full one.',
    whyItMatters: 'Facebook, LinkedIn and other platforms expect a full address and may show no image at all.',
    recommendation: 'Give og:image as a full address, including https:// and the domain.',
    effort: 'Small',
  },
  'canonical-missing': {
    title: 'Pages don’t say which address is the main one',
    description: 'Pages have no canonical link.',
    whyItMatters: 'When a page can be reached by more than one address (with tracking codes, with or without www), search engines may split its ranking between them or show the wrong one.',
    recommendation: 'Add <link rel="canonical"> to every page, pointing at its main, full address.',
    effort: 'Small',
  },
  'twitter-card-missing': {
    title: 'Links shared on X show as small cards',
    description: 'Pages have Open Graph tags but no twitter:card tag.',
    whyItMatters: 'X uses Open Graph for the title and picture, but without twitter:card it shows links as a small summary instead of a large image card.',
    recommendation: 'Add <meta name="twitter:card" content="summary_large_image"> to the page template.',
    effort: 'Small',
  },
  'touch-icon-missing': {
    title: 'No icon for phones and apps',
    description: 'The site has no apple-touch-icon.',
    whyItMatters: 'When someone saves the site to their phone’s home screen, or some apps show a shared link, there’s a screenshot or a plain letter instead of the logo.',
    recommendation: 'Add a 180 × 180 pixel PNG as <link rel="apple-touch-icon">.',
    effort: 'Small',
  },
};

const GENERIC_WHY =
  'This makes the interface harder or impossible to use for some people, including those using screen readers, keyboards or magnification.';

export function guidanceFor(engine: string, ruleId: string, criteria: string[] = []): RuleGuidance | undefined {
  if (engine === 'axe-core') return AXE[ruleId] ?? axeFallbackGuidance(ruleId, criteria);
  if (engine === 'prego') return PREGO[ruleId];
  if (engine === 'retire.js') return PREGO[ruleId];
  if (engine === 'ibm') return AXE[AXE_EQUIVALENT[ruleId] ?? ''] ?? ibmGuidance(ruleId, criteria);
  return undefined;
}

/** Guidance with fallbacks for rules that have no plain-English entry yet. */
/** Why-it-matters text for engines whose rules have no plain-English entry of their own. */
const GENERIC_WHY_BY_ENGINE: Record<string, string> = {
  'html-validate': 'Invalid markup is repaired differently by each browser and by assistive technology, so the page can look or behave differently from what was intended.',
  lighthouse: 'Slow, fragile or badly indexed pages lose visitors, cost more to run on mobile data and rank lower in search results.',
};

export function guidanceWithFallback(
  engine: string,
  ruleId: string,
  fallback: { title: string; description: string; helpUrl: string | null; wcagCriteria?: string[] },
): RuleGuidance {
  const guidance = guidanceFor(engine, ruleId, fallback.wcagCriteria);
  // Each outdated library, misspelt word and browser gets its own ticket, so the title names it.
  if (guidance && (engine === 'retire.js' || ruleId === 'spelling' || ruleId.startsWith('browser-'))) return { ...guidance, title: fallback.title };
  if (engine === 'ollama') {
    return {
      title: fallback.title,
      description: fallback.description,
      whyItMatters: 'Usability problems like this make the product harder to learn and use, and cause mistakes and drop-off. This is a suggestion from a local AI model, so check it on the screen before acting on it.',
      recommendation: 'Confirm the problem on the screen. If it’s real, approve the ticket and follow the suggested fix in “Actual”; if not, dismiss it.',
      effort: 'Medium',
    };
  }
  return (
    guidance ?? {
      title: fallback.title,
      description: fallback.description,
      whyItMatters: GENERIC_WHY_BY_ENGINE[engine] ?? GENERIC_WHY,
      recommendation: fallback.helpUrl ? `Follow the guidance at ${fallback.helpUrl}.` : 'Review and fix the affected elements.',
      effort: 'Medium',
    }
  );
}
