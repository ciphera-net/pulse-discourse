import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_API_ORIGIN,
  SCRIPT_URL,
  SERVER_WARNING,
  isAdminPath,
  isValidDomain,
  isValidServer,
  matchesOrigin,
  normalizeDomain,
  normalizeServer,
  resolveApiOrigin,
  resolveDomain,
  resolveServer,
  shouldSuppressAdminTraffic,
  trackerApiOrigin,
} from "../javascripts/discourse/lib/tag-config.js";

test("the published URLs are exactly what they must be", () => {
  assert.equal(SCRIPT_URL, "https://js.ciphera.net/script.js");
  assert.equal(DEFAULT_API_ORIGIN, "https://pulse-api.ciphera.net");
});

test("normalizeDomain strips scheme, path, port and trailing dot, lower-cases", () => {
  assert.equal(normalizeDomain("Example.com"), "example.com");
  assert.equal(normalizeDomain("https://example.com/"), "example.com");
  assert.equal(normalizeDomain("http://example.com/forum/"), "example.com");
  assert.equal(normalizeDomain("example.com:8080"), "example.com");
  assert.equal(normalizeDomain("example.com."), "example.com");
  assert.equal(normalizeDomain("  example.com  "), "example.com");
  assert.equal(normalizeDomain(""), "");
  assert.equal(normalizeDomain(undefined), "");
  assert.equal(normalizeDomain(null), "");
});

test("normalizeDomain keeps a www. prefix — the site may be registered either way", () => {
  assert.equal(normalizeDomain("WWW.Example.com"), "www.example.com");
});

test("isValidDomain accepts registrable hostnames", () => {
  for (const d of [
    "example.com",
    "www.example.com",
    "forum.example.co.uk",
    "a.io",
    "xn--80ak6aa92e.com",
  ]) {
    assert.equal(isValidDomain(d), true, d);
  }
});

test("isValidDomain rejects anything that is not a plain hostname", () => {
  for (const d of [
    "",
    "not a domain",
    "example",
    "-example.com",
    "example-.com",
    'example.com" onload="x',
    "example.com/path",
    "javascript:alert(1)",
    "exam ple.com",
    "example.c",
    "..example.com",
  ]) {
    assert.equal(isValidDomain(d), false, d);
  }
});

test("resolveDomain returns the normalised domain when valid", () => {
  assert.equal(resolveDomain("Example.com"), "example.com");
  assert.equal(resolveDomain("https://Example.com/"), "example.com");
});

test("resolveDomain drops an empty or invalid domain rather than injecting it", () => {
  assert.equal(resolveDomain(""), null);
  assert.equal(resolveDomain("   "), null);
  assert.equal(resolveDomain(undefined), null);
  assert.equal(resolveDomain('bad" onload="x'), null);
  assert.equal(resolveDomain("not a domain"), null);
});

test("resolveApiOrigin trims, strips trailing slashes, and returns null when empty", () => {
  assert.equal(resolveApiOrigin(""), null);
  assert.equal(resolveApiOrigin("   "), null);
  assert.equal(resolveApiOrigin(undefined), null);
  assert.equal(resolveApiOrigin("https://proxy.example.com"), "https://proxy.example.com");
  assert.equal(resolveApiOrigin("https://proxy.example.com/"), "https://proxy.example.com");
  assert.equal(resolveApiOrigin("https://proxy.example.com///"), "https://proxy.example.com");
  assert.equal(resolveApiOrigin("  https://proxy.example.com  "), "https://proxy.example.com");
});

test("resolveApiOrigin defensively adds a scheme when one is missing", () => {
  assert.equal(resolveApiOrigin("proxy.example.com"), "https://proxy.example.com");
});

test("isAdminPath matches /admin and its subpaths only", () => {
  assert.equal(isAdminPath("/admin"), true);
  assert.equal(isAdminPath("/admin/"), true);
  assert.equal(isAdminPath("/admin/users/list/active"), true);
  assert.equal(isAdminPath("/"), false);
  assert.equal(isAdminPath("/t/some-topic/123"), false);
  // Must not false-positive on a path that merely starts with the same letters.
  assert.equal(isAdminPath("/administrivia-category"), false);
  assert.equal(isAdminPath(""), false);
  assert.equal(isAdminPath(undefined), false);
});

test("matchesOrigin compares the URL's origin, not a string prefix", () => {
  assert.equal(
    matchesOrigin(
      "https://pulse-api.ciphera.net/api/v1/events",
      "https://pulse-api.ciphera.net",
    ),
    true,
  );
  // A relative URL resolves against the explicit base.
  assert.equal(
    matchesOrigin("/api/v1/events", "https://pulse-api.ciphera.net", "https://pulse-api.ciphera.net/x"),
    true,
  );
  assert.equal(
    matchesOrigin(
      "https://evil.example.com/pulse-api.ciphera.net",
      "https://pulse-api.ciphera.net",
    ),
    false,
  );
  assert.equal(
    matchesOrigin("https://pulse-api.ciphera.net.evil.com/", "https://pulse-api.ciphera.net"),
    false,
  );
  assert.equal(matchesOrigin("not a url", "https://pulse-api.ciphera.net"), false);
});

test("shouldSuppressAdminTraffic is true only on /admin with track_admin off", () => {
  assert.equal(
    shouldSuppressAdminTraffic({ trackAdmin: false, pathname: "/admin/users/list" }),
    true,
  );
  assert.equal(
    shouldSuppressAdminTraffic({ trackAdmin: true, pathname: "/admin/users/list" }),
    false,
  );
  assert.equal(shouldSuppressAdminTraffic({ trackAdmin: false, pathname: "/" }), false);
  assert.equal(shouldSuppressAdminTraffic({ trackAdmin: true, pathname: "/" }), false);
});

test("normalizeServer lower-cases, trims and drops one trailing slash, and nothing else", () => {
  assert.equal(normalizeServer("  HTTPS://Analytics.Example.com/  "), "https://analytics.example.com");
  assert.equal(normalizeServer("https://analytics.example.com//"), "https://analytics.example.com/");
  assert.equal(normalizeServer("https://analytics.example.com/pulse"), "https://analytics.example.com/pulse");
  assert.equal(normalizeServer(undefined), "");
  assert.equal(normalizeServer(null), "");
});

test("isValidServer accepts an https origin with an optional port", () => {
  for (const s of [
    "https://analytics.example.com",
    "https://pulse.example.co.uk:8443",
    "https://a.example.com:65535",
  ]) {
    assert.equal(isValidServer(s), true, s);
  }
});

test("isValidServer refuses anything that is not an https origin", () => {
  for (const s of [
    "",
    "http://analytics.example.com",
    "analytics.example.com",
    "https://analytics.example.com/",
    "https://analytics.example.com/pulse",
    "https://analytics.example.com?x=1",
    "https://analytics.example.com#x",
    "https://user:pass@analytics.example.com",
    "https://analytics.example.com:0",
    "https://analytics.example.com:65536",
    "https://analytics.example.com:0443",
    "https://localhost",
    'https://a.com" onload="x',
    "javascript:alert(1)",
  ]) {
    assert.equal(isValidServer(s), false, s);
  }
});

test("resolveServer reads empty as Pulse Cloud and refuses an address it cannot use", () => {
  for (const s of [undefined, null, "", "   "]) {
    assert.deepEqual(resolveServer(s), { ok: true, server: null });
  }
  assert.deepEqual(resolveServer("https://analytics.example.com/"), {
    ok: true,
    server: "https://analytics.example.com",
  });
  assert.deepEqual(resolveServer("https://analytics.example.com/pulse"), { ok: false });
  assert.deepEqual(resolveServer("http://analytics.example.com"), { ok: false });
});

test("trackerApiOrigin: the api setting, else the server, else Pulse Cloud", () => {
  assert.equal(trackerApiOrigin({ customApi: null, server: null }), DEFAULT_API_ORIGIN);
  assert.equal(
    trackerApiOrigin({ customApi: null, server: "https://analytics.example.com" }),
    "https://analytics.example.com",
  );
  assert.equal(
    trackerApiOrigin({ customApi: "https://proxy.example.com", server: "https://analytics.example.com" }),
    "https://proxy.example.com",
  );
});

test("the admin gate matches the self-hosted server's requests when that is where events go", () => {
  const origin = trackerApiOrigin({ customApi: null, server: "https://analytics.example.com" });
  assert.equal(matchesOrigin("https://analytics.example.com/api/v1/events", origin), true);
  assert.equal(matchesOrigin("https://pulse-api.ciphera.net/api/v1/events", origin), false);
});

test("the console warning names the setting and what it needs", () => {
  assert.equal(
    SERVER_WARNING,
    "Pulse Analytics did not load: the Self-hosted server setting needs an https address with no path, such as https://analytics.example.com. Leave it empty to use Pulse Cloud.",
  );
});
