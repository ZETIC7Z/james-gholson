# Project guidance

- This is James Gholson Jr.'s author site, built with Next.js App Router and the v0 CMS.
- Keep editable authors, books, reviews, and blog content in `.v0-cms/`; use `cms.getEntry` / `cms.getEntries` rather than duplicating content in page components.
- Keep `/`, `/books`, `/blog`, and `/<book-slug>` navigation aligned. Use the existing author and book records for accurate copy.
- Blog entries need a valid ISO `date`, published status, descriptive alt text for images, and book-grounded article copy.
- Preserve the existing dark charcoal, parchment, and amber editorial palette; check mobile layout and keyboard access.
- Copyright years must come from the current year at runtime, not a hard-coded year.
- The optional 3D bookshelf is available at `/experience`; do not promote it in the site footer unless requested.
