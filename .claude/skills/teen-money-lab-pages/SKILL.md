---
name: teen-money-lab-pages
description: Add, rename or review public High School Finance pages, including new guides, lessons and calculators. Use when changing routes, GA4 coverage, Analytics disclosures or sitemap entries.
---

# High School Finance pages

Work from the repository root. Leave the reference directory `artifacts/` untouched.

- Start from the nearest existing page template. Keep its shared navigation, accessible headings, educational disclaimer and analytics notice. Adjust relative links for the new directory depth.
- Copy the Google tag from `index.html` once into the head. Keep the existing GA4 property and loader format so `scripts/preview.py` strips the loader locally. Avoid duplicate page views and keep names, financial inputs and free text out of tracking events and URLs.
- Include the visible `.analytics-notice` in the footer linking to `about.html#analytics`. Update that explanation if data collection changes.
- Link the page from the relevant directory or lesson. Use the same public URL in links, the canonical tag, Open Graph, JSON-LD and `sitemap.xml`. Use trailing slashes for directory indexes. Set a unique title and description, a sharing image and accurate breadcrumbs. Set lastmod to the date of the significant change.
- For a new top-level public directory, add it to `PUBLIC_DIRS` in `scripts/preview.py`. When moving a page, check old links and preserve shared URLs where possible.

Run `python3 tests/check_pages.py`. Preview the direct URL and its incoming link with `python3 scripts/preview.py` at phone and desktop widths. Check the Analytics link reaches the disclosure. Local previews suppress Analytics requests, so report production tracking separately from source validation.
