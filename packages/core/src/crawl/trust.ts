import tls from 'node:tls';

// Prego's browser trusts the certificates this computer trusts, but Node's own requests (robots.txt,
// sitemaps, document links) only trust Node's bundled list. Local sites signed by a local authority
// (Laravel Valet, Herd, mkcert) then load in the browser but fail everywhere else. Adding the
// computer's trusted certificates to Node's makes the two agree. Nothing is trusted that the
// computer and its browsers don't already trust.

let done = false;

/** Trust the operating system's certificates as well as Node's bundled ones. Safe to call more than once. */
export function trustSystemCertificates(): boolean {
  if (done) return true;
  // Node 22.19 and later (Electron's Node included); older versions keep Node's own list.
  if (typeof tls.getCACertificates !== 'function' || typeof tls.setDefaultCACertificates !== 'function') return false;
  try {
    const certificates = new Set([...tls.getCACertificates('default'), ...tls.getCACertificates('system')]);
    tls.setDefaultCACertificates([...certificates]);
    done = true;
  } catch {
    // An unreadable keychain mustn't stop Prego starting; local sites just need the workaround.
  }
  return done;
}
