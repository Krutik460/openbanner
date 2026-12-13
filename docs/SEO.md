# SEO log

What has been changed for search, why, and what to check next. Read this before changing titles, routing, `robots.txt` or the prerender step. Add to it when you do.

## Stage

Early, coverage-building. The site has three indexable pages, no Search Console data yet, and no known traffic. At this stage new useful pages matter more than polishing existing ones. (Inferred on 2026-12-13 from the repository and the live site; no traffic figures were available.)

## Baseline before 2026-12-13

Observed on the live site, `https://openbanner.krutikpatel.dev`, before the first SEO change:

- Every page was an empty `<div id="root">`. All content was drawn by JavaScript, so crawlers that don't run it (AI search bots, LinkedIn/Slack/X link previews, Bing in part) saw nothing.
- `/robots.txt` and `/sitemap.xml` returned the app's HTML with status 200.
- Any made-up path returned the home page with status 200 (soft 404s).
- `/templates/` and `/templates` both returned 200 (duplicate URLs).
- No canonical tags, Open Graph or Twitter tags, share image or structured data. `/edit` was indexable.
- `http://` returned 200 instead of redirecting to `https://` (see open items).

## Changelog

### 2026-12-13: SEO foundations

- **Prerendering.** `npm run build` now renders `/`, `/templates` and `/linkedin-banner-size` to static HTML (`src/entry-server.tsx` and `scripts/prerender.mjs`), and `src/main.tsx` hydrates it. Each page gets its own title, description, canonical URL, Open Graph and Twitter tags. Why: so non-JavaScript crawlers and link previews get the real page.
- **Real 404s.** `wrangler.jsonc` switched from `single-page-application` to `404-page`, with `drop-trailing-slash`. Unknown paths now return `404.html` with status 404. `/templates/` and `/templates.html` redirect to `/templates`. Why: soft 404s and duplicate URLs.
- **Crawl files.** `robots.txt` and `sitemap.xml` are generated from `src/lib/seo.ts`, so the sitemap always lists exactly the indexable pages.
- **Editor noindex.** `/edit` has `<meta name="robots" content="noindex">` and an `X-Robots-Tag: noindex` header (`public/_headers`). It deliberately has no canonical tag.
- **Structured data.** `WebSite` and `WebApplication` on the home page, `Article` on the guide.
- **Share image.** `public/og.png`, 1200 × 630.
- **New page.** `/linkedin-banner-size`, a guide to the banner size, what the profile photo covers, safe zones and text size. It is linked from the header, the footer, two homepage feature tiles and the templates page intro.
- **Titles.** The home title moved the search term first: "Free LinkedIn banner maker with profile preview | Openbanner" (was "Openbanner - free LinkedIn banner maker"). The templates page H1 is now "LinkedIn banner templates" (was "Templates").
- **Caching.** `/assets/*` (hashed file names) are now cached for a year.

## Decisions

- **Prerender and hydrate rather than switch frameworks.** The app is a Vite SPA with three public pages. A small build step gets the SEO benefit without a framework migration. It hydrates instead of re-rendering so the landing page's entrance animation doesn't play twice. The app passes `prerendered` to `App` because zustand reports the store's initial state while hydrating (`screen: 'loading'`). Without that prop, React silently left an orphaned copy of the page. Don't remove it.
- **A returning visitor with a saved design is hidden from the landing page until the editor opens** (inline script in `index.html`, keyed on the `openbanner:current-design` localStorage entry). This only applies on `/`. On `/templates` and the guide, a returning visitor stays on the page they asked for, because they probably arrived there from a search result.
- **No ratings in structured data.** Google shows a Software App rich result only with a rating or review. Openbanner has none, so the `WebApplication` markup is there to describe the site, not to win a rich result. Never add made-up ratings.
- **The FAQ is plain headings, not `FAQPage` markup.** Google no longer shows FAQ rich results for sites like this one.
- **The guide is credited to Openbanner, not a named person.** Add a real byline only if a real person wrote or reviewed it.
- **The guide states the photo positions are Openbanner's own measurements.** LinkedIn's help page says the cover image sits behind the profile photo but publishes no positions. The numbers come from `AVATAR` in `src/lib/constants.ts` and the page reads them from there, so they stay in step with the editor.
- **`/edit` is noindexed, not disallowed in robots.txt.** A blocked page's `noindex` is never seen, so a disallowed URL can still be indexed from links.

## Sources checked on 2026-12-13

- LinkedIn's cover image specification: JPG or PNG, under 8 MB, 1584 × 396 recommended. [LinkedIn Help](https://www.linkedin.com/help/linkedin/answer/a568217/add-or-change-the-background-photo-on-your-profile). Several third-party guides wrongly say 4 MB or list GIF.
- Google: [site names](https://developers.google.com/search/docs/appearance/site-names) (`WebSite` with `name` and `url`, home page only) and [software apps](https://developers.google.com/search/docs/appearance/structured-data/software-app) (a rating or review is required for the rich result).

## Open items and review dates

- [ ] **Turn on "Always Use HTTPS"** for the zone in the Cloudflare dashboard (SSL/TLS → Edge Certificates). `http://` currently serves 200. This can't be set from the repository.
- [ ] **Connect Google Search Console and Bing Webmaster Tools** (both free; verify with a DNS record) and submit `https://openbanner.krutikpatel.dev/sitemap.xml`. Every later decision is guesswork without query data.
- [ ] **Validate after deploy:** run the guide and home page through the Rich Results Test, the home page through the Schema Markup Validator (site names aren't in the Rich Results Test), and the home URL through LinkedIn's Post Inspector to refresh any cached preview.
- [ ] **Recheck indexing on 2027-01-10, 2027-02-07 and 2027-03-07** (about 4, 8 and 12 weeks after deploy): indexed pages, and impressions and clicks for "linkedin banner size" and "linkedin banner maker". Check Google's data-anomalies page before trusting a trend.
- [ ] **Review the guide by 2027-06-13**, or sooner if LinkedIn changes its profile layout or the cover image spec. If `AVATAR` in `src/lib/constants.ts` changes, update `updated` for the guide in `src/lib/seo.ts`.
- [ ] **Cloudflare injects `agent:*` meta tags** (its AI Search "search for agents" feature) into every page. This is a zone setting; decide whether you want it.
- [ ] **Next content, once Search Console has data:** candidates are a company page cover size guide (a different size; verify it with LinkedIn first) and per-profession template pages. Build these only where there is demand, and check each against the existing pages for duplicate intent first.
