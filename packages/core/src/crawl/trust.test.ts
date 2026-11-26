import { describe, expect, it } from 'vitest';
import tls from 'node:tls';
import { X509Certificate } from 'node:crypto';
import { trustSystemCertificates } from './trust.js';

// Node re-encodes certificates it's given, so compare them by fingerprint, not text.
const fingerprints = (pems: string[]) => pems.map((p) => new X509Certificate(p).fingerprint256);

describe('trustSystemCertificates', () => {
  it('adds the computer’s trusted certificates to Node’s own, keeping Node’s', () => {
    const bundled = fingerprints(tls.getCACertificates('bundled'));
    const system = fingerprints(tls.getCACertificates('system'));
    expect(trustSystemCertificates()).toBe(true);
    const trusted = new Set(fingerprints(tls.getCACertificates('default')));
    expect(bundled.every((c) => trusted.has(c))).toBe(true);
    expect(system.every((c) => trusted.has(c))).toBe(true);
    // A second call changes nothing.
    expect(trustSystemCertificates()).toBe(true);
    expect(new Set(fingerprints(tls.getCACertificates('default'))).size).toBe(trusted.size);
  });
});
