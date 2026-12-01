# Stacking feature cards

**Goal:** On `NewDesign1`, make the three main feature panels overlap as the visitor scrolls, as shown in the supplied reference.

**Approach:** Place the overview, OCR comparison, and patient/doctor showcase inside one shared stack. Native CSS sticky positioning pins each panel; the next panel slides above it. A small, event-driven controller provides a subtle receding scale and shade, calculates safe pin offsets for tall cards, and responds to content/viewport changes. Keep the current light palette, original assets, controls, and glass navigation.

**Accessibility/performance:** No scroll hijacking, inner scrollbars, animation library, or continuous idle loop. Reduced motion and no-JavaScript visitors get normal document flow. Tall cards scroll their complete contents before settling. Covered keyboard controls switch the stack to normal flow while focus remains inside it.

## Work

- [x] Write a failing browser check for actual pinning, overlap order, and reduced motion.
- [x] Recompose the existing panels under a shared container, preserving all IDs and content.
- [x] Add responsive stacking styles and the lightweight controller.
- [x] Verify desktop/mobile/landscape scrolling, reverse scroll, keyboard access, gallery changes, original images, site checks, tests, and build.
- [x] Save changes on `NewDesign1`.

## Verification

Chrome checks confirmed actual sticky positions and incoming-card paint order for both overlaps, with reverse scrolling and subtle receding motion. Responsive checks covered 1440×900, 1024×768, 768×1024, 390×844, 320×568, and 844×390, including tall-card reading space, keyboard focus recovery, live gallery changes, reduced-motion changes, and no horizontal overflow or browser errors. No-JavaScript cards stay in normal flow. The original hero/topic/composer handoff still passes. Independent review reported no concrete regressions.

Existing unit/API tests and source-image/policy checks remain unchanged. Card visuals use the current light theme, original assets, and existing controls; no backend or mail configuration changed.
