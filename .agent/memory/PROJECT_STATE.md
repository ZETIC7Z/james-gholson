# PROJECT_STATE (james-gholson)
- **Repo**: `ZETIC7Z/james-gholson` (https://github.com/ZETIC7Z/james-gholson)
- **Production**: https://james-gholson.vercel.app
- **Live Desktop Stream**: https://job-anniversary-columns-seven.trycloudflare.com/vnc.html?autoconnect=true&resize=scale
- **Site Tunnel**: https://alaska-continuing-resident-sheffield.trycloudflare.com

## Completed
- **Desktop Intro Splash**: `public/intro-splash.mp4` (`1280x720`), `public/jg-intro-splash.js` + `.css` injected in `app/framer/route.ts` and `app/layout.tsx`. Fullscreen `1920x1080`, no scrollbar, click 3s fade, same-tab reload skip, 30-min inactivity expiry redirects to `/`, hidden on `<1024px`/mobile.
- **OG/SEO & Favicons**: `public/og-image.jpg` (`1024x576`), `favicon.ico`, `icon-16x16.png`, `icon-32x32.png`, `icon-512x512.png`, `apple-icon.png`, JSON-LD (`WebSite` + `Person`), `sitemap.ts`, `robots.ts`, clean descriptions (no `—`).
- **Protection**: `public/jg-protect.js` + `components/site-protection.tsx` + CSS `user-select`/`user-drag` rules + `X-Frame-Options: SAMEORIGIN`.
- **Email & Contact Form**: `.v0-cms/authors/james-gholson.md` + footer `noslohg@duck.com` (`rgba(246,249,247,0.65)`, `15px`) + copyright + `mailto:noslohg@duck.com` wired on step 4 send. Step 3 chips & step 4 select updated to James's 11 books + `Other`.
- **Hero Slider & Motion**: Text-free full-bleed slides (`1344x756` desktop, `3:4` mobile, `cover`); `jg-rebrand.js` syncs live book `<h1>` & short `<p>` docked lower over dark scrim; `jg-hero-gate.js` + CSS eliminate FOUT.
- **About & Gallery**: `#about` auto-height + Framer-matched `70px` portrait rise & `310`-word staggered reveal; Gallery uses 6 eager `1000x1500` (`2:3`) portrait cards matching Framer sizing & motion.
- **GitHub Deliverables**: Added `LICENSE` (MIT, Sam Pangilinan / ZETICUZ) and standardized `README.md` sections.
