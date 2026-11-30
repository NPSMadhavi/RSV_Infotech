# RSV Infotech — website (React + Tailwind)

Vite · React 18 · React Router 6 · Tailwind CSS 3

| Route | Page |
|---|---|
| `/` | Home (`src/pages/Home.jsx`) |
| `/about` | About page (`src/pages/AboutPage.jsx`) |
| `/services` | Services page (`src/pages/ServicesPage.jsx`) — deep-link a card with `/services#voip` etc. |
| `/contact` | Contact page (`src/pages/ContactPage.jsx`) — consultation form, direct contact details, office map |

Nav, Contact and Footer are shared. Links go through `components/SmartLink.jsx`: paths starting
with `/` use the router, `#contact` stays an on-page anchor, everything else is a plain `<a>`.
`components/ScrollManager.jsx` scrolls to the `#hash` (or to the top) on every route change.

**Hosting:** this is a single-page app, so the host must serve `index.html` for unknown paths
(otherwise a direct visit to `/services` returns 404). Netlify: add `public/_redirects` with
`/*  /index.html  200`. Vercel: a rewrite of `/(.*)` → `/index.html`. Apache: `FallbackResource /index.html`.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
```

**Translations:** English copy lives in `src/data/content.en.js`; `src/data/content.js` re-exports it run
through `tr()`, which swaps every string that has an entry in `src/i18n/strings.json`
(`{ "English text": { "zh": "…", "ms": "…", "ta": "…" } }`). Strings written in components use `T("…")`.
Anything without an entry stays in English, so when you change English copy, add its translations too.
`<html lang>` is set to the chosen language and Noto Sans SC / Noto Sans Tamil load for those scripts.

**Contact form sending:** set `VITE_CONTACT_ENDPOINT` in a `.env` file to a form endpoint that
accepts JSON (e.g. `VITE_CONTACT_ENDPOINT=https://formspree.io/f/xxxxxxx`). The form (on /contact and in the pop-up) POSTs
`{ name, email, phone, message }` and shows a success or error state. Without it, submitting opens
the visitor's email app with the message pre-filled to `contact.email` — nothing is stored.

## Where things live

| What | File |
|---|---|
| **All copy** (headlines, services, stats, accordion) | `src/data/content.js` |
| **Brand colours** (shared by Tailwind and the canvas/WebGL code) | `src/theme.js` |
| Breakpoints, colour names, easing | `tailwind.config.js` |
| Logo, video, poster | `public/` |

Breakpoints are mobile-first: base = phones, `md:` = desktop (≥821px), `xs:` ≥421px,
`short:` = desktop laptops ≤860px tall, `flip:` = hover-capable desktops (service-card flip).

## Sections

| Component | Motion |
|---|---|
| `BowlGlow` | Fixed background glow drawn on a tiny 96×60 canvas, shape driven by scroll (`lib/bowl.js`) |
| `Nav` | Floating pill; CTA pops in once the About statement is 40% revealed (`lib/navStore.js`) |
| `Hero` | Headline reveals letter by letter on load; eyebrow, copy and CTA fade up |
| `About` | Pinned statement revealed by scroll → CTA → trust-indicator curve with count-up |
| `Services` | Pinned headline; 8 cards stream past with parallax; hover slides in the description |
| `WhyChooseUs` | Video starts full-bleed, shrinks into its column; accordion |
| `AboutPage` | Centred "About us" label and the company statement (`about.statement`, one colour) whose letters drop in from scattered, tilted positions, then four stat columns (label → number uncovered by a navy block wipe → description fading in word by word; numbers roll to blue on hover/focus). Then "Our mission" (statement fills in letter by letter on scroll); the home page video grows from an inset frame to full width; "Our core expertise" (centred heading + four cards with icon, title and description that rise in one after another; hover lifts the card and turns the icon blue); then "Why choose us" (headline + a fanned hand of three brand-coloured cards that deal in from below; hover/focus straightens and lifts a card; stacked with a slight tilt on phones) |
| `LanguageSwitcher` | Nav language menu (English / 中文 / Melayu / தமிழ்). Saves the choice (`localStorage` `rsv-lang`) and reloads; the site then renders in that language (see Translations) |
| `ConsultModal` | "Get Free IT Consultation" pop-up with the contact form, opened by the nav and hero buttons and the "Let's talk" badge (`useConsult()` → `onClick`). Grows out of the pressed button on desktop, slides up as a bottom sheet on phones; Esc / backdrop / × close it, focus stays inside and returns to the button. Links keep `href="/contact"`, so Ctrl/⌘-click opens the page |
| `ContactForm` | The form itself (validation, sending, thank-you), shared by `/contact` and the pop-up |
| `ContactPage` | "Back to home", "Contact us" label and headline (letters reveal on load) over the soft blue glow. Left: "Get Your Free IT Consultation" form card (name, email, phone optional, message) with inline validation, sending/error/thank-you states. Right: phones, email and hours, then a stylised street map with a dropping, pulsing pin and a "Visit Our Office" card linking to Google Maps |
| `ServicesPage` | "Back to home" link (returns to the previous spot if you came from the site) top-left; centred "Our services" label and headline over the home hero's soft blue glow, then a divider with a turning orange asterisk; numbered list with the service name on the left and description on the right. Desktop hover: row darkens and a floating preview card with an orange arrow slides to that service, following the pointer in the gap between name and description. Touch: the row nearest mid-screen is highlighted on scroll. `/services#slug` pre-highlights a row |
| `Contact` | Headline reveal on scroll, copy-email button, rotating "Let's talk" badge (26s per turn) |
| `Footer` | Curtain reveal: fixed under the page and uncovered by the last section; across one footer-height of scroll the content fades in, scales .9 → 1 from the bottom edge and sharpens (blur 6px → 0). Four columns, then a giant low-contrast "RSV INFOTECH" wordmark in its own full-width band, then a centred copyright bar |

## How the motion works

- **No re-renders on scroll.** `hooks/useScrollFrame.js` runs one shared, rAF-batched scroll
  listener. Sections write transforms straight to DOM refs. React state is only used for
  discrete steps (e.g. About's stage 0–3, the accordion).
- **`RevealText`** renders each character as a span and exposes `paint(p)` (p = 0…1) via ref.
  Screen readers get the plain sentence (`sr-only`); the letter spans are `aria-hidden`.
- Elements that are animated imperatively (letters, the About block, service cards, the
  video frame) never receive a React `style` prop for the same property,
  so a re-render can't overwrite the animation.
- `prefers-reduced-motion` is respected: the video sits in place,
  numbers don't count.

## Before launch

- Confirm with the client: **100+ clients**, **24/7 support**, **15+ vs 18 years**
  (founded 2008), and that they offer **cybersecurity** and **AI automation** (hero copy).
- `why.mp4` is AI-generated (Gemini watermark bottom-right) — client to approve or replace.
- Nav and footer "Contact" go to `/contact`; both "Get Free IT Consultation" buttons and the "Let's talk"
  badge open the consultation pop-up. Service "Learn more" links still scroll to the on-page `#contact` section.
- **Translations are a machine-quality draft.** Have native speakers (Chinese, Malay, Tamil) review
  `src/i18n/strings.json` before launch — especially headlines, legal lines and the service names.
- **Contact form:** set `VITE_CONTACT_ENDPOINT` before launch (see above), otherwise enquiries depend on the
  visitor having an email app set up. The map is a stylised illustration, not a real map.
- `contactPage.sub`, `aboutPage.statDesc`, `aboutPage.expertise.headline`, the expertise card descriptions and the `aboutPage.whyCards` footer tags in `content.js` are placeholder copy — get the client to approve.
- Footer: LinkedIn / Facebook URLs, Privacy Policy and Terms of Use pages are placeholders (`#`).
  Consider adding the company UEN to the copyright line.
