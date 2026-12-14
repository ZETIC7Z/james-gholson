# James Gholson Jr. — Author Website

A responsive author website for James Gholson Jr. that brings together his books, biography, music career, reader ratings, gallery, blog, FAQs, contact information, and an optional interactive 3D bookshelf.

## Tech stack

- **Next.js 16.4.6** with the App Router and TypeScript
- **React 19**
- **Tailwind CSS 4** for application styles
- **Three.js**, **React Three Fiber**, and **Drei** for the 3D experience
- **GSAP** for animation support
- **v0 CMS** and **Zod 4** for typed, file-backed content
- **Vercel Web Analytics** in production
- **Geist / Geist Mono** fonts via `next/font`

The main landing page also retains the original Framer-exported page structure and assets, with the author and book content supplied from the CMS.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Main author site: responsive hero slideshow, biography, bookshelf, ratings, gallery, story list, FAQs, and contact sections. |
| `/books` | CMS-backed index of published books, linking to each title's detail page. |
| `/blog` | CMS-backed archive of dated author posts, with month-and-year labels. |
| `/blog/<post-slug>` | Article page for each published post, with its publication date, feature image, and related-story links. |
| `/<book-slug>` | Dynamic detail page for each published book, including responsive cover art, synopsis, Amazon link, and next/previous-book navigation. |
| `/experience` | Optional interactive 3D bookshelf experience. |
| `/framer` | Server route that serves the original Framer page template and injects current CMS content and the author-site behavior. The root route rewrites here. |

The page shell and original Framer-exported static assets are under `public/framer/` and `public/assets/`. The site-specific slideshow, bookshelf, accessibility, and copy behavior is in `public/jg-rebrand.js` and `public/jg-rebrand.css`.

## Replace images

All of the current author-site images that are intended to be replaced directly are in `public/images/`. Replace an image with a new file **using the same filename and a compatible aspect ratio** to keep existing CMS references intact. The slideshow uses separate files for desktop and mobile crops.

### Header slideshow and book covers

- **Desktop / landscape slideshow images:** `public/images/slideshow/desktop/`
- **Mobile / portrait slideshow images:** `public/images/slideshow/mobile/`

Each folder contains one image for each published title:

| Book | Desktop image | Mobile image |
| --- | --- | --- |
| The Apostles' Pouch | `the-apostles-pouch.jpg` | `the-apostles-pouch.jpg` |
| Demon in the Milky Way | `demon-in-the-milky-way.jpg` | `demon-in-the-milky-way.jpg` |
| Feets | `feets.jpg` | `feets.jpg` |
| Memnoire | `memnoire.jpg` | `memnoire.jpg` |
| Reading Rampage | `reading-rampage.jpg` | `reading-rampage.jpg` |
| Scrutineer's Wake | `scrutineers-wake.jpg` | `scrutineers-wake.jpg` |
| The Seasoned Clarinetist | `the-seasoned-clarinetist.jpg` | `the-seasoned-clarinetist.jpg` |
| Skully | `skully.jpg` | `skully.jpg` |
| Tight | `tight.jpg` | `tight.jpg` |
| The Cartwheel | `the-cartwheel.jpg` | `the-cartwheel.jpg` |
| Interview with Ed Bland: Cheers for Hip-Hoppers | `ed-bland-hip-hoppers-portrait.jpg` | `ed-bland-hip-hoppers-landscape.jpg` |

The corresponding CMS records are in `.v0-cms/books/<slug>.md`. The `landscapeImage` field points to the desktop image; `image` points to the mobile/portrait cover and is also used on the book detail page. If a title or its image path changes, update both fields in that record. The homepage slideshow and 3D bookshelf use the same book records, so adding or removing a published title in the CMS updates those experiences as well. The header slideshow rotates every 8 seconds; its timing is in `public/jg-rebrand.js` and does not need to change when you replace an image. The Interview with Ed Bland uses the supplied portrait artwork for mobile and the supplied landscape artwork for desktop.

### Blog artwork

- **Feets editorial feature image:** `public/images/blog/feets-memphis-forge.png`
- Blog post metadata and Markdown bodies live in `.v0-cms/blog/`; use ISO dates such as `2026-12-06` so the archive can display month and year consistently.

### Author portrait and gallery

- **Author portrait:** `public/images/author/james-gholson.jpg`
- **Gallery images:** `public/images/gallery/`
  - `james-gholson-with-clarinet.jpg`
  - `james-gholson-on-stage.jpg`

The first gallery entry reuses the author portrait file to avoid storing a duplicate. Gallery order, captions, and alt text are in the `gallery` list in `.v0-cms/authors/james-gholson.md`.

The same portrait is the share image for links posted on Facebook, Messenger, and other platforms. It is set as the `og:image` and `twitter:image` in `app/layout.tsx` and `app/framer/route.ts`. The author's About text (shown on the site) is the bio in `.v0-cms/authors/james-gholson.md`; each paragraph is shown separately.

To update an image while preserving its current placement, replace the file at the same path. To add or reorder a gallery item, edit the author record and provide a meaningful `alt` value and optional caption. When changing a path, use the public URL form, for example `/images/gallery/new-photo.jpg`, and ensure the new file is placed at `public/images/gallery/new-photo.jpg`.

## CMS content and editing

Content is stored as Markdown with YAML frontmatter in `.v0-cms/`:

- `.v0-cms/authors/` — author bio, portrait, gallery, links, and contact details
- `.v0-cms/books/` — book titles, summaries, status, order, covers, and retailer links
- `.v0-cms/reviews/` — reader ratings and review links
- `.v0-cms/blog/` — dated author posts and notes, including article bodies and feature images

The content model and field validation are defined in `v0-cms.config.ts`. Use the v0 CMS dashboard to edit content rather than changing the page templates. In this workspace the dashboard is available on its own preview tab. For a local checkout, run `npx v0-cms start` from the project root (the dashboard's default port is 3030).

Book records marked `status: published` appear on the site; `sortOrder` controls their order. Draft records should remain unpublished until ready.

## Project structure

```text
app/
  [slug]/page.tsx       Dynamic published-book detail page
  experience/page.tsx   Server entry for the 3D bookshelf
  framer/route.ts       Framer template + CMS-backed landing page response
  globals.css           Global theme and site styles
  layout.tsx            Root metadata, fonts, viewport, and analytics
components/
  author-experience.tsx 3D author bookshelf UI
lib/cms.ts              Typed CMS instance
.v0-cms/                Author, book, review, and blog content
public/
  framer/                Original Framer-exported HTML/template assets
  assets/                Original exported assets and fonts
  images/
    slideshow/desktop/   Wide images for the header and book pages
    slideshow/mobile/    Portrait images for mobile header and book pages
    author/              Author portrait
    gallery/             Additional author/gallery photos
  jg-rebrand.css         Author-site responsive styling
  jg-rebrand.js          CMS binding, slideshow, bookshelf, and UI behavior
v0-cms.config.ts         CMS collections and validation schema
next.config.mjs          Rewrites, tracing, and response headers
```

## Development

This project uses **pnpm** (lockfile: `pnpm-lock.yaml`).

```bash
pnpm install
pnpm dev
```

Useful project scripts:

- `pnpm dev` — start the Next.js development server
- `pnpm build` — create a production build
- `pnpm start` — serve the production build

The app preview runs on port **3000** in this workspace. The CMS dashboard runs separately on port **3030**.

## Maintenance notes

- Keep mobile portraits and desktop landscape images separately cropped; the responsive slideshow selects the matching CMS field by viewport.
- Use optimized, appropriately sized JPEG/WebP images when replacing large media. Preserve the existing filenames unless you also update the associated CMS fields.
- Keep all book content in `.v0-cms/books/`; do not add a second hard-coded book list in the page or slideshow code.
- Keep meaningful alternative text on author and gallery images. The image path controls the asset; the CMS `alt` field describes it for assistive technology.
- Next.js 16 requires route `params`, `searchParams`, `headers`, and `cookies` to be awaited when used; follow the existing async route patterns.
- Production response headers are configured once in `next.config.mjs`. Do not add duplicate copies in middleware or page metadata.
- Share previews: most platforms display a 1200x630 image best. The current preview uses the square author portrait, so platforms may crop it. Replace it with a 1200x630 image at the same path to improve previews.
- After a deploy that changes the title, description, or share image, refresh the link cache on Facebook's Sharing Debugger before sharing again, since platforms keep previous previews.

---

## 📁 Project Structure

```text
james-gholson/
├── app/
│   ├── layout.tsx                # Root metadata, Schema.org JSON-LD, pre-paint guard & splash
│   ├── framer/route.ts           # Main Framer landing route + SEO, favicons, splash & CMS injection
│   ├── books/page.tsx            # CMS-backed books index
│   ├── [slug]/page.tsx           # Dynamic book detail pages
│   ├── blog/                     # Blog index & article pages
│   ├── experience/page.tsx       # 3D bookshelf experience
│   ├── robots.ts                 # Dynamic robots.txt
│   └── sitemap.ts                # Dynamic XML sitemap
├── components/
│   └── site-protection.tsx       # Copy, drag, right-click & inspect protection
├── public/
│   ├── intro-splash.mp4          # Desktop HD intro splash video (1280x720)
│   ├── jg-intro-splash.js/.css   # Desktop-only splash controller, 3s click fade & 30m session expiry
│   ├── jg-hero-gate.js           # Anti-FOUT hero gate & staggered Framer entrance motion
│   ├── jg-protect.js             # Copy/save protection for Framer landing page
│   ├── jg-rebrand.js/.css        # Dynamic hero/book/gallery/contact/footer rebrand & animations
│   ├── og-image.jpg              # Social share banner (1024x576)
│   ├── favicon.ico               # Multi-size JG monogram favicon
│   └── images/slideshow/         # Text-free desktop (16:9) & mobile (3:4) hero artwork
├── .v0-cms/                      # Author, book, review & blog Markdown CMS records
├── .agent/memory/PROJECT_STATE.md
├── LICENSE                       # MIT License
├── next.config.mjs               # Security & immutable media caching headers
└── package.json
```

---

## 👨‍💻 Developer & Attribution

```text
SITE DEVELOPED BY: Sam Pangilinan · © 2026
```

- **Portfolio**: [https://www.zeticuz.xyz/](https://www.zeticuz.xyz/)
- **GitHub**: [@ZETIC7Z](https://github.com/ZETIC7Z)

---

## ⭐ Star History

<a href="https://star-history.com/#ZETIC7Z/james-gholson&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=ZETIC7Z/james-gholson&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=ZETIC7Z/james-gholson&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=ZETIC7Z/james-gholson&type=Date" />
 </picture>
</a>
