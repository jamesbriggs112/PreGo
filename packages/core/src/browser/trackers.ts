/**
 * Advertising and analytics services that need consent under UK and EU rules. Prego's browsers
 * can't reach them, so audits never send client visitors' data to them or show up in the client's
 * analytics; the privacy check still sees every attempt.
 */
export const TRACKERS: { name: string; domains: string[] }[] = [
  { name: 'Google Analytics', domains: ['google-analytics.com', 'analytics.google.com'] },
  { name: 'Google Tag Manager', domains: ['googletagmanager.com'] },
  { name: 'Google Ads', domains: ['doubleclick.net', 'googlesyndication.com', 'googleadservices.com'] },
  { name: 'Meta (Facebook) Pixel', domains: ['facebook.net', 'facebook.com'] },
  { name: 'Hotjar', domains: ['hotjar.com', 'hotjar.io'] },
  { name: 'Microsoft Clarity', domains: ['clarity.ms'] },
  { name: 'Microsoft Advertising', domains: ['bat.bing.com'] },
  { name: 'LinkedIn Insight', domains: ['licdn.com', 'ads.linkedin.com', 'px.ads.linkedin.com'] },
  { name: 'TikTok Pixel', domains: ['analytics.tiktok.com'] },
  { name: 'X (Twitter) Ads', domains: ['ads-twitter.com', 'analytics.twitter.com'] },
  { name: 'Pinterest Tag', domains: ['ct.pinterest.com'] },
  { name: 'Snap Pixel', domains: ['sc-static.net', 'tr.snapchat.com'] },
  { name: 'Segment', domains: ['segment.com', 'segment.io'] },
  { name: 'Mixpanel', domains: ['mixpanel.com', 'mxpnl.com'] },
  { name: 'HubSpot', domains: ['hs-analytics.net', 'hs-scripts.com', 'hs-banner.com'] },
  { name: 'Advertising network', domains: ['quantserve.com', 'scorecardresearch.com', 'criteo.com', 'criteo.net', 'taboola.com', 'outbrain.com', 'adnxs.com'] },
];

export function trackerName(host: string): string | null {
  const h = host.toLowerCase();
  return TRACKERS.find((t) => t.domains.some((d) => h === d || h.endsWith(`.${d}`)))?.name ?? null;
}

const GOOGLE_TAG_HOST = /(^|\.)googletagmanager\.com$/i;

/**
 * Google's tag scripts: the Tag Manager container (gtm.js) and the Google tag (gtag/js). Downloading
 * one sends Google no visitor data; what the script then sends is what needs consent. Tag Manager
 * often loads the cookie banner itself, so it has to run before consent.
 */
export function googleTagScript(url: string): 'Google Tag Manager' | 'Google tag' | null {
  try {
    const { hostname, pathname } = new URL(url);
    if (!GOOGLE_TAG_HOST.test(hostname)) return null;
    if (pathname === '/gtm.js') return 'Google Tag Manager';
    if (pathname === '/gtag/js' || pathname === '/gtag/destination') return 'Google tag';
  } catch {
    // Not a URL.
  }
  return null;
}

/** The service a blocked request belongs to, by its address: the Google tag's ID says which Google product it is. */
export function trackerForRequest(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (GOOGLE_TAG_HOST.test(parsed.hostname)) {
    const id = parsed.searchParams.get('id') ?? '';
    if (/^G-/i.test(id)) return 'Google Analytics';
    if (/^(AW|DC)-/i.test(id)) return 'Google Ads';
  }
  return trackerName(parsed.hostname);
}

/**
 * A Google Analytics hit sent under Google Consent Mode with analytics storage denied: a cookieless
 * measurement ping, not tracking with cookies. The `gcs` parameter is "G1" then ad and analytics
 * storage, each 1 (granted), 0 (denied) or - (not set).
 */
export function deniedConsentPing(url: string): boolean {
  try {
    const gcs = new URL(url).searchParams.get('gcs') ?? '';
    return /^G1[01-]0$/.test(gcs);
  } catch {
    return false;
  }
}

/** Cookie banners (consent management platforms). They have to load before consent, and their own cookie, which records the answer, is strictly necessary. */
export const CONSENT_TOOLS: { name: string; domains: string[] }[] = [
  { name: 'CookieScript', domains: ['cookie-script.com'] },
  { name: 'OneTrust', domains: ['cookielaw.org', 'onetrust.com', 'cookiepro.com'] },
  { name: 'Cookiebot', domains: ['cookiebot.com', 'cookiebot.eu'] },
  { name: 'Civic Cookie Control', domains: ['civiccomputing.com'] },
  { name: 'CookieYes', domains: ['cookieyes.com'] },
  { name: 'Usercentrics', domains: ['usercentrics.eu', 'usercentrics.com'] },
  { name: 'Didomi', domains: ['didomi.io', 'privacy-center.org'] },
  { name: 'iubenda', domains: ['iubenda.com'] },
  { name: 'Termly', domains: ['termly.io'] },
  { name: 'Osano', domains: ['osano.com'] },
  { name: 'TrustArc', domains: ['trustarc.com', 'truste.com'] },
  { name: 'Quantcast Choice', domains: ['quantcast.mgr.consensu.org', 'cmp.quantcast.com'] },
  { name: 'CookieFirst', domains: ['cookiefirst.com'] },
  { name: 'Complianz', domains: ['complianz.io'] },
  { name: 'Silktide Consent Manager', domains: ['silktide.com'] },
];

export function consentToolName(host: string): string | null {
  const h = host.toLowerCase();
  return CONSENT_TOOLS.find((t) => t.domains.some((d) => h === d || h.endsWith(`.${d}`)))?.name ?? null;
}

/**
 * Wraps a request listener so it hears only requests that can leave the machine: tracker hosts
 * can't be resolved, so attempts to reach them go nowhere.
 */
export function reportUntracked(onRequest: (url: string) => void): (request: { url(): string }) => void {
  return (request) => {
    let host = '';
    try {
      host = new URL(request.url()).hostname;
    } catch {
      // Not a URL with a host (data:, blob:): report it as is.
    }
    if (!trackerName(host)) onRequest(request.url());
  };
}

/** A Chromium flag that makes tracker hosts unreachable without routing every request through Node. */
export function blockTrackersFlag(): string {
  const rules = TRACKERS.flatMap((t) => t.domains.flatMap((d) => [`MAP ${d} ~NOTFOUND`, `MAP *.${d} ~NOTFOUND`]));
  return `--host-resolver-rules=${rules.join(', ')}`;
}
