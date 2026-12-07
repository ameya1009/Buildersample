# Lumière Builders — Luxury Real Estate & Virtual Walkthrough Portfolio

A static HTML/CSS/JavaScript showcase website for **Lumière Builders**, featuring an interactive Canvas 2D hero particle system, a 6-room scroll-driven virtual tour, category-filterable project cards, animated stat counters, a testimonials carousel, and a client enquiry form — built with zero frameworks and zero build steps.

---

## Implemented Features

| Feature | Implementation | Source |
| :--- | :--- | :--- |
| Loading progress screen | Timed progress bar + `window.load` completion (`#loader`, `.loader.done`) | [`js/main.js`](js/main.js), [`css/hero.css`](css/hero.css) |
| Hero particle canvas | 80-particle Canvas 2D network with mouse repulsion (`ParticleSystem` on `#hero-canvas`) | [`js/particles.js`](js/particles.js) |
| Sticky navigation & mobile menu | Scroll `.scrolled` toggle, active section tracking, `#hamburger` drawer | [`js/main.js`](js/main.js), [`css/main.css`](css/main.css) |
| 6-room virtual walkthrough | `RoomWalkthrough` (`IntersectionObserver`, sticky `.room-nav-btn` pills, side `.room-indicator`, Arrow/PageUp/PageDown keys, `.tour-progress` bar) covering Lobby, Living Room, Kitchen, Master Bedroom, Bathroom, and Rooftop | [`js/walkthrough.js`](js/walkthrough.js), [`css/walkthrough.css`](css/walkthrough.css) |
| 3D tilt & scroll reveal counters | `TiltEffect` perspective hover on `.project-card`/`.value-card` + `ScrollReveal` / `animateCounter` for `[data-count]` stats | [`js/walkthrough.js`](js/walkthrough.js) |
| Filterable project gallery | `.filter-tab` buttons (`all`, `residential`, `commercial`, `interior`, `luxury`) filtering 6 `.proj-card` items | [`js/main.js`](js/main.js), [`css/portfolio.css`](css/portfolio.css) |
| Testimonials carousel | 3-slide `.testimonial-track` with `.testimonial-prev`/`.testimonial-next`, `.testimonial-dot` controls, and 5s auto-advance | [`js/main.js`](js/main.js), [`index.html`](index.html) |
| Client enquiry form | `.contact-form` submit handler toggling `.form-success.show` | [`js/main.js`](js/main.js), [`css/contact.css`](css/contact.css) |

---

## Local Verification & Serving

Run the automated contract tests (requires Node.js):

```bash
npm test
```

To preview locally in a browser, open `index.html` directly or serve the directory with any static HTTP server:

```bash
npx serve .
```

---

## Repository Structure

```text
Buildersample/
├── .gitattributes          # Linguist language classification (HTML/CSS/JS, docs, vendored tests)
├── README.md
├── package.json            # Test script (node --test tests/site.test.mjs)
├── index.html              # Single-page markup across Hero, Services, Tour, Portfolio, Process, About, Testimonials, Contact
├── assets/
│   └── images/             # 6 local PNG architectural & interior visuals referenced by CSS
│       ├── bathroom_luxury.png
│       ├── bedroom_master.png
│       ├── building_hero.png
│       ├── kitchen_room.png
│       ├── living_room.png
│       └── rooftop_terrace.png
├── css/
│   ├── main.css            # Design tokens, typography (Google Fonts import), buttons, navbar, footer
│   ├── hero.css            # Loader, hero layout, badges, featured marquee, services grid
│   ├── walkthrough.css     # 6-room tour transitions, sticky pills, indicators, spec cards
│   ├── portfolio.css       # Filter tabs, 12-col project grid, stats bar
│   ├── about.css           # Story split, timeline, leadership grid, core values
│   └── contact.css         # Contact split, floating-label enquiry form, map placeholder
├── js/
│   ├── particles.js        # Canvas 2D ParticleSystem
│   ├── walkthrough.js      # RoomWalkthrough, TiltEffect, ScrollReveal, animateCounter
│   └── main.js             # Initialization, navbar, portfolio filter, testimonials, contact form, cursor glow
└── tests/
    └── site.test.mjs       # Automated asset, DOM/CSS contract, filter, walkthrough, and form behavior tests
```

---

## Design System

- **Palette:** Navy (`#0A0E1A`, `#111827`, `#1C2537`), Gold (`#C8963E`, `#E8B96A`), Ivory (`#FAF8F3`), Slate (`#8898B0`)
- **Typography:** `Playfair Display`, `Inter`, and `Cormorant Garamond` (loaded via Google Fonts `@import` in [`css/main.css`](css/main.css))
