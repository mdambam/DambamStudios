# Dambam Studios Website

A responsive React prototype for the Dambam ecosystem:

- Dambam Media — commercials, original content and production
- Dambam Brand & Marketing — strategy, identity and creative direction
- Dambam Learn — a clean course catalogue, cart and student hub
- Dambam AI — AI media, assistants and creative workflows
- Dambam Next — the sister technology company

The experience takes inspiration from the pace and retracting-card interaction of TheSoul Group, but uses Dambam's own visual language, copy, colours and content architecture.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`. Do not open `index.html` with a `file://` URL; this is a Vite application and needs the development server.

Production check:

```bash
npm run build
npm run preview
```

## Prototype routes

- `/` — main Dambam ecosystem landing page
- `/media` — media categories and playable-project modal pattern
- `/brand` — brand strategy and consultation services
- `/learn` — course catalogue with add-to-cart and reservation actions
- `/ai` — AI media, assistant and automation services
- `/next` — verified Dambam Next positioning and presentation
- `/portfolio` — PDF/image/video case-study library
- `/account` — sample student learning hub
- `/admin/login` — browser-only demo admin login
- `/admin` — local course, media, enquiry and rate-card managers

Course titles, lesson counts, prices and dashboard figures are explicitly sample content. The Dambam Next copy is based on the supplied company presentation. No founder name, client logos, testimonials or performance claims were invented.

## What already works

- Responsive desktop, tablet and mobile layouts
- Keyboard focus styles, skip link and reduced-motion support
- Animated sticky/retracting service cards
- Filterable media library and project modals
- Persistent course cart, demo checkout and owned-course dashboard
- Demo student sign-in; passwords are never stored
- Embedded Dambam Next PDF viewer and download
- Enquiry and prepared-answer assistant flows
- Admin media entries saved to this browser with `localStorage`, then surfaced in both the public Media and Portfolio libraries
- Playable YouTube, Vimeo, Instagram and PDF embeds for supported admin URLs
- Admin-managed rate-card PDF links that appear on the public Brand & Marketing page
- Admin-managed courses that appear in Learn on the same browser

## Demo logins

Student login is prefilled in the interface. For Studio Admin use:

- Email: `admin@dambam.studio`
- Password: `dambam-admin`

These credentials are intentionally public and only gate a browser prototype. They are not secure authentication. Connect hosted auth and a database before using the admin for real customer or student data.

## Production connections still required

The interface deliberately does not pretend that a secure backend exists. Before publishing, connect:

1. **Database, authentication and storage** — recommended: Supabase or a managed PostgreSQL/auth stack. Add role-based student/admin access and private file storage.
2. **Payments** — connect Paystack or Flutterwave with server-side webhook verification. Never grant a course from a browser-only success screen.
3. **Course entitlements** — store purchases, seat count, assigned students, refund status and access expiry in the database.
4. **Telegram admission** — use a Telegram bot to create short-lived, single-use invite links only after a verified entitlement. A 3- or 4-seat order should create that exact number of claims.
5. **Media embeds** — save approved YouTube/Vimeo/Instagram URLs and poster images in the CMS. Load embeds lazily and use each platform's supported embed API.
6. **WhatsApp** — connect the official WhatsApp Business Cloud API for support and enquiry automation.
7. **Dambam AI tutor** — use an approved course knowledge base, server-side AI calls, moderation, rate limits and clear escalation to a human.
8. **Email/CRM** — send enquiries through a protected server endpoint to the chosen inbox or CRM, with consent and spam protection.
9. **Rate cards and portfolio uploads** — add versioned admin uploads, public/private visibility and secure download URLs.
10. **Hosting** — configure SPA rewrites so direct visits to routes such as `/learn` resolve to `index.html`.

## Content needed before launch

- Founder/CEO name, approved biography, portrait and social links
- Real course names, curricula, dates, prices and refund policy
- YouTube/Vimeo/Instagram project links and thumbnails
- Client-approved case studies, logos, credits and results
- Contact email, WhatsApp number and social URLs
- Service rate-card PDFs
- Privacy policy, terms, cookie choice and course terms
- Payment, Telegram, email, storage and AI credentials

## Editing in Codex

Add `/Users/muslimdambam/Desktop/Dambam Studios/Dambam Studios Website` as a saved project or open that folder in a new Codex task. The main experience is in `src/App.tsx`, the content models are in `src/data.ts`, and the complete visual system is in `src/styles.css`.
