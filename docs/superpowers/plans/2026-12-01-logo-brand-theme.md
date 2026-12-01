# Logo-based brand theme

**Goal:** Replace the decorative hero star with the actual Onubot logo and align the whole website palette with the supplied Onubot and Anchorblock artwork.

**Direction:** Use Onubot's muted blue linework and a soft aqua canvas, plus the cobalt/green of Anchorblock's original symbol. Use darker derived green for readable labels and cobalt for primary buttons; reserve the bright green for decorative accents. Preserve original logos, app screenshots, glass navigation, stacking cards, inline chat, and working routes.

**Implementation:** Add one shared `assets/brand-theme.css` with semantic color variables and component color treatments, loaded last on all five pages. Keep the legal-page generator consistent. Render the original `onubot-mark.png` inside a subtle blue/green-framed emblem above the hero title. Keep the emblem compact during a conversation so it does not crowd the composer.

## Work

- [x] Inspect both original logos and sample their color families.
- [x] Apply the hero logo and shared theme across all pages.
- [x] Verify contrast, mobile layouts, chat, typing hints, original image hashes, legal text, site checks and build.
- [x] Save on `NewDesign1`.

## Verification

- Site structure/link checks passed for all five pages, all 51 tests passed, and the production build succeeded.
- Browser checks passed at desktop, tablet, phone and short landscape sizes; the original hero logo loads, glass navigation remains, chat stays inline, and there is no horizontal overflow.
- Inline chat layout and Bengali typing-hint checks passed; supporting pages use the shared palette.
- Inspected desktop/mobile hero, download, footer and contact screenshots.
- Key text/background pairs exceed 4.5:1: white/cobalt 8.28, reset label 4.63, green label 5.23, body copy on aqua 4.93, footer copy 7.27, and download caption on slate 4.75.
- Code review caught a low-contrast footer focus ring; the footer and download now use a 3px mint outline. Browser verification confirms the visible keyboard-focus treatment.
