memorable — PRD
Original problem statement
"this is an ambitious platform. Let me plan the architecture and build, end-to-end: a catalog of 450 generated invitations (9 categories × 10 themes × 5 compositions), an editorial catalog with search/filters, an interactive invitation viewer with preloader + React Bits-style effects + countdown + calendar + maps + WhatsApp RSVP, and a design studio. Login , register." (+ pricing page with $69 MXN per-published-invitation flow and simulated checkout generating a shareable link; studio edits colors/gradients, palettes, fonts, composition, effect, preloader, motifs with live preview; viewer has mobile/desktop toggle and test panel.)

User choices: JWT email/password auth · simulated checkout · Spanish UI · designs saved per user in DB.

Architecture
Frontend: React (CRA + craco), Tailwind, framer-motion, lenis. Catalog of 450 generated client-side (src/lib/catalog.js). Canvas effects lazy-loaded (components/invitation/Effects.jsx).
Backend: FastAPI + MongoDB. Collections: users, designs (soft delete via status="deleted"), orders, login_attempts.
Auth: JWT access (15m) + refresh (7d), httpOnly cookies + Bearer fallback (localStorage), bcrypt, brute-force lockout, admin seed.
Routes
/, /catalogo, /invitacion/:templateId, /estudio[/:templateId], /estudio/d/:designId, /precios, /publicar/:designId, /cuenta, /i/:slug, /entrar, /registro

Implemented (2026-12-07)
Awwwards-style landing (masked hero reveal, 3D tilt phone with live invitation, parallax arch photo, marquee, spotlight photo, category index, aligned bento, process, price teaser)
Catalog: 450 templates, search, category chips, palette/composition filters, 4 sorts, load-more
Viewer: 5 preloaders, 10 canvas effects, countdown, .ics + Google Calendar, Maps/Waze, WhatsApp RSVP, device toggle, test panel
Studio: template/palette/colors/fonts/composition/effect/preloader/motif/data tabs, live preview, draft survives login, save/update
Simulated checkout ($69 MXN), slug + public link + QR (api.qrserver.com), account dashboard, public page
Implemented (2026-12-07, iteration 2)
Host photo upload (Emergent object storage): POST /api/uploads (auth, JPG/PNG/WEBP ≤ 8 MB), public GET /api/files/{id}; photo shown in Monolito (circle), Díptico (full panel), Bento (wide cell), Arco (arch image), Sobre (after opening). Viewer test panel uses local preview only.
Location buttons: Apple Maps, Google Maps, Waze
Save the date: server-generated .ics (GET /api/calendar.ics, opens natively on iPhone/Android) + Google Calendar
Implemented (2026-12-07, iteration 3)
Embedded Google map (keyless embed) of the venue inside every invitation, above Apple Maps / Google / Waze buttons
Public link (slug) only created after the simulated payment; public page renders the exact saved config + event the user edited
"Mi cuenta" thumbnails now reflect each user's own colors, composition and names
Implemented (2026-12-07, iteration 4)
Event itinerary (event.itinerary: label, time, venue, address; up to 6): editor in Studio/Viewer "Datos", timeline in every composition, each stop with its own embedded map + Apple Maps/Google/Waze. Sample itinerary for Bodas and XV.
Opening music: upload MP3/M4A/OGG/WAV (≤12 MB, object storage, Range support for iOS). With music, the preloader waits for "Toca el sello para abrir" tap (required by browser autoplay rules) and plays the song; Sobre seal also plays it; floating play/pause button.
Backlog
P1: Real payments (Stripe/MercadoPago), RSVP guest list tracking, photo upload for invitations
P2: Music on open, multi-language, password reset email, admin dashboard

