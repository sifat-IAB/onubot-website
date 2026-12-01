# Inline hero conversation and wider connected-care banner

**Goal:** Answer directly in the hero composer, remove the duplicate interactive section below, and expand the connected-care graphic to the width of the screen.

**Approach:** Reuse the safe existing reply/doctor-card renderer in `assets/hero-chat.mjs`, with the hero as the only conversation form and log. Replies scroll inside that panel; submitting from the hero never navigates or scrolls the page. Topic shortcuts explicitly return to this same conversation. Remove the old preview section and floating input to eliminate duplicate entry points. Keep the initial Bengali typing hints and pause them during a conversation; reset restores the initial state. Preserve the existing demo reply data and app download links.

**Layout:** Enlarge the connected-care banner with small viewport gutters, a larger original SVG graphic, and responsive type. The inline chat has a bounded message log, compact follow-up input, clear preview label, and New chat action. Existing page sections, stacking behavior, videos, gallery, legal pages, and mail endpoints stay functional.

## Work

- [x] Add a failing browser check for inline replies and absence of the old section.
- [x] Move chat rendering and state to the hero and remove the old section/input.
- [x] Widen and improve the connected-care banner.
- [x] Verify no page jump, safe text, follow-ups, doctor cards, reset/cancellation, typing hints, mobile layouts, all tests, and the build.
- [x] Save on `NewDesign1`.

## Verification

All 51 existing tests, five-page site checks, module syntax checks, and the production build pass. Chrome checks cover 1440×900, 1280×800, 1024×768, 768×1024, 390×844, 320×568, and 844×390. The hero preserves page scroll position on submit with normal and reduced motion; replies remain inside its message log. Follow-ups, literal markup safety, retained drafts during pending replies, duplicate-submit prevention, sample doctor/app links, and timer cancellation on reset passed. The old `#demo` section and floating composer are absent. The connected-care banner spans the viewport with small gutters and no horizontal overflow.

Typing hints still pause correctly, and native card stacking, keyboard recovery, gallery controls, and reduced-motion behavior pass. Independent code review identified an inherited minimum-height rule that defeated the responsive chat size; `min-height:0` now restores the intended 180px log on short portrait and landscape viewports. No other concrete regressions were reported. No backend, mail configuration, original screenshot, or policy content changed.
