import { afterAll, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PregoDb } from '../../db/database.js';
import { runAudit } from '../../audit/run-audit.js';
import { isTrackingCookie, trackerName, type TagScriptSource } from './privacy.js';
import { consentToolName, deniedConsentPing, googleTagScript, trackerForRequest } from '../../browser/trackers.js';

const dataDir = mkdtempSync(join(tmpdir(), 'prego-privacy-'));
const db = new PregoDb(':memory:');

afterAll(() => {
  db.close();
  rmSync(dataDir, { recursive: true, force: true });
});

// Stand-ins for Google's tag scripts, so tests download nothing. Each sends what a real tag would.
const hit = (query: string) => `new Image().src = 'https://region1.google-analytics.com/g/collect?v=2&tid=G-PREGOTEST${query}';`;
const tagScripts =
  (scripts: Record<string, string>): TagScriptSource =>
  async (url) =>
    Object.entries(scripts).find(([id]) => url.includes(id))?.[1] ?? null;

describe('cookies and privacy', () => {
  it('flags trackers and tracking cookies before consent, without contacting the trackers', async () => {
    const requests: string[] = [];
    const { run } = await runAudit(db, {
      project: 'Privacy',
      target: 'fixtures/privacy-site',
      checks: ['privacy'],
      delayMs: 0,
      dataDir,
      onRequest: (url) => requests.push(url),
      // The Google tag sends an analytics hit with no consent state: tracking.
      tagScripts: tagScripts({ 'G-PREGOTEST': hit('') }),
    });
    const tickets = db.getTickets(run.id).filter((t) => t.ruleId !== 'third-party-services');
    expect(tickets.map((t) => t.ruleId).sort()).toEqual(['trackers-before-consent', 'trackers-before-consent', 'tracking-cookies-before-consent']);
    // Named by what fired, not by the script that fired it.
    expect(tickets.filter((t) => t.ruleId === 'trackers-before-consent').map((t) => t.actual).sort()).toEqual([
      'Google Analytics (google-analytics.com) loads before the visitor has given consent.',
      'Meta (Facebook) Pixel (www.facebook.com) loads before the visitor has given consent.',
    ]);
    expect(tickets.find((t) => t.ruleId === 'tracking-cookies-before-consent')!.actual).toBe('Tracking cookies are set before consent: _ga, _fbp.');
    expect(tickets.every((t) => t.severity === 'High' && t.category === 'SEC')).toBe(true);
    // Trackers were blocked, not contacted: only the tag script was asked for, and nothing it sent got out.
    expect(requests.filter((u) => /facebook|google-analytics|googletagmanager/.test(u))).toEqual(['https://www.googletagmanager.com/gtag/js?id=G-PREGOTEST']);
  }, 60_000);

  it('lets Tag Manager load the cookie banner, and reports Consent Mode pings apart from tracking', async () => {
    const requests: string[] = [];
    const { run } = await runAudit(db, {
      project: 'Consent',
      target: 'fixtures/consent-site',
      checks: ['privacy'],
      delayMs: 0,
      dataDir,
      onRequest: (url) => requests.push(url),
      // The container loads analytics, which sends a cookieless ping: ad and analytics storage denied.
      tagScripts: tagScripts({ 'GTM-PREGOTEST': hit('&gcs=G100') }),
    });
    const tickets = db.getTickets(run.id);
    expect(tickets.map((t) => [t.ruleId, t.severity])).toEqual([
      ['cookieless-pings-before-consent', 'Medium'],
      ['third-party-services', 'Low'],
    ]);
    expect(tickets[1].actual).toBe('Before consent, pages contact 1 other service: www.googletagmanager.com (Google Tag Manager).');
    expect(requests.filter((u) => /google/.test(u))).toEqual(['https://www.googletagmanager.com/gtm.js?id=GTM-PREGOTEST']);
  }, 60_000);

  it('flags Tag Manager itself when its container can’t be had', async () => {
    const { run } = await runAudit(db, { project: 'Consent', target: 'fixtures/consent-site', checks: ['privacy'], delayMs: 0, dataDir, tagScripts: async () => null });
    expect(db.getTickets(run.id).map((t) => t.actual)).toEqual(['Google Tag Manager (www.googletagmanager.com) loads before the visitor has given consent.']);
  }, 60_000);

  it('recognises Google’s tag scripts, what a tag is for, Consent Mode pings and cookie banners', () => {
    expect(googleTagScript('https://www.googletagmanager.com/gtm.js?id=GTM-ABC')).toBe('Google Tag Manager');
    expect(googleTagScript('https://www.googletagmanager.com/gtag/js?id=G-ABC')).toBe('Google tag');
    expect(googleTagScript('https://www.googletagmanager.com/td?id=GTM-ABC')).toBeNull();
    expect(googleTagScript('https://example.com/gtm.js')).toBeNull();
    expect(trackerForRequest('https://www.googletagmanager.com/gtag/js?id=G-ABC')).toBe('Google Analytics');
    expect(trackerForRequest('https://www.googletagmanager.com/gtag/js?id=AW-123')).toBe('Google Ads');
    expect(trackerForRequest('https://connect.facebook.net/en_US/fbevents.js')).toBe('Meta (Facebook) Pixel');
    expect(deniedConsentPing('https://region1.google-analytics.com/g/collect?gcs=G100')).toBe(true);
    expect(deniedConsentPing('https://region1.google-analytics.com/g/collect?gcs=G1-0')).toBe(true);
    expect(deniedConsentPing('https://region1.google-analytics.com/g/collect?gcs=G101')).toBe(false);
    expect(deniedConsentPing('https://region1.google-analytics.com/g/collect?v=2')).toBe(false);
    expect(consentToolName('cdn.cookie-script.com')).toBe('CookieScript');
    expect(consentToolName('cdn.cookielaw.org')).toBe('OneTrust');
    expect(consentToolName('consent.cookiebot.com')).toBe('Cookiebot');
    expect(consentToolName('cdn.example.com')).toBeNull();
  });

  it('finds nothing on a site without trackers', async () => {
    const { run } = await runAudit(db, { project: 'Acme', target: 'fixtures/bad-site', checks: ['privacy'], delayMs: 0, dataDir });
    expect(db.getTickets(run.id)).toEqual([]);
  }, 60_000);

  it('knows common trackers and their cookies', () => {
    expect(trackerName('region1.google-analytics.com')).toBe('Google Analytics');
    expect(trackerName('connect.facebook.net')).toBe('Meta (Facebook) Pixel');
    expect(trackerName('fonts.googleapis.com')).toBeNull();
    expect(['_ga', '_ga_ABC123', '_gid', '_fbp', '_hjSessionUser_1', '_clck'].every(isTrackingCookie)).toBe(true);
    expect(['session', 'PHPSESSID', 'cookie_consent', 'csrftoken'].some(isTrackingCookie)).toBe(false);
  });
});
