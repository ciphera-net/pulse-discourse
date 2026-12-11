# The Theme-component category topic — Pulse Analytics

Discourse has no separate app store or directory to submit to. The "listing"
is a topic in the
[Theme component](https://meta.discourse.org/c/theme-component/) category on
meta.discourse.org, postable once the `@theme_authors` join request is
approved (see `RELEASING.md`). This file is that topic's copy, kept in
version control the way the Joomla and TYPO3 integrations keep theirs, rather
than living only as a forum post nobody can diff.

**Status:** not yet posted. Posting the topic first needs a meta.discourse.org
account for Ciphera and `@theme_authors` membership (`RELEASING.md` step 2).

## Title

> Pulse Analytics

(Discourse's own convention, followed by every component in this category, is
a plain product-name title — not "Discourse theme component for X".)

## Category and tags

**Category:** Theme component

**Tags:** `analytics` (the tag `discourse-matomo-analytics` and
`discourse-plausible` both carry — the closest thing this ecosystem has to a
"category" beyond the forum category itself)

## Short description (shown in the topic list / link previews)

> Pulse Analytics counts visitors on your forum without cookies or stored IP addresses. The script is about 3 KB.

## Body

Pulse Analytics adds privacy-first web analytics to a Discourse forum with one theme component. It sets no cookies and never stores IP addresses. The script is about 3 KB.

**Install**

1. Go to **Admin → Customize → Themes → Components → Install → From a git repository** and paste this repository's URL.
2. Add the component to your theme.
3. Open its settings and set **Domain** to the domain your forum is registered under in Pulse. If you leave it empty, the tracker uses the browser's own hostname, which is right for a forum served on one domain.
4. Visit [pulse.ciphera.net](https://pulse.ciphera.net) and watch visitors arrive.

**Settings**

| Setting | Default | What it does |
|---|---|---|
| Domain | empty | The domain this forum is registered under in Pulse. If it is empty, the tracker uses the browser's own hostname. |
| Self-hosted server | empty | Leave this empty to use Pulse Cloud. If you run Pulse Community Edition, enter your server's address, such as https://analytics.example.com. |
| Also track administration pages | off | Tracks administration pages too. They are excluded by default; the README explains how that is enforced on a single-page app. |
| Custom API origin | empty | Sends events through your own proxy origin. |

Scroll depth, outbound links, file downloads, and clicks, copies and form submits are each switched on or off in your site's settings in Pulse (Settings > General). The tag stays the same, so there is nothing to change here.

**What it measures**

Pulse counts pageviews, referrers, countries, devices, time on page and scroll depth, plus the goals, funnels and campaigns you set up, in one dashboard hosted in Switzerland. It does not count visitors whose browser sends Do Not Track or Global Privacy Control. The component excludes administration pages by default.

**Requirements**

You need Discourse 3.3 or later and a Pulse Analytics account with a site registered for the same domain. The free plan is enough to start.

**Source**

[`github.com/ciphera-net/pulse-discourse`](https://github.com/ciphera-net/pulse-discourse) · docs at [docs.ciphera.net/pulse](https://docs.ciphera.net/pulse)

## Logo

**None.** No policy of Discourse's own (the `DISCOURSE` wordmark/logo
trademark, held by Civilized Discourse Construction Kit, Inc.) was found that
affirmatively grants a third party permission to pair its logo with
Discourse's on a product card — the same silence-is-not-permission finding
that keeps every platform in this integration family at `svg: null` in
`pulse-framer/listing/platforms.mjs`. If an official Discourse brand-asset
policy surfaces that says otherwise, revisit this; until then, the listing
topic carries no Discourse logo, text only ("for Discourse").

## Screenshots

A Discourse "listing" is a forum topic, which conventionally carries one or
two screenshots rather than a fixed, store-mandated set:

1. The component's settings panel (**Admin → Customize → Themes →
   [component] → Settings**), showing the settings and their
   descriptions.
2. The Pulse Analytics dashboard for a real site, showing a Discourse forum's
   traffic — the same "it actually works" shot the Joomla and TYPO3 listings
   use.

Neither exists yet; both need a real installed instance to capture, which
needs the Docker-based `scripts/verify.sh` harness or a real forum, not this
task's local-toolchain constraints.
