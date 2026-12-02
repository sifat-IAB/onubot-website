# Onubot website

A responsive landing page built from the supplied CSS design handoff. Use Node.js 20.12+ and run `npm install`; Nodemailer handles server-side delivery of deletion requests.

## NewDesign1

The `NewDesign1` branch adds a Doctra-inspired alternative layout while retaining Onubot's original branding, assets, app previews, and mail endpoints. Its palette is derived from Onubot's muted blue logo and Anchorblock's cobalt/green symbol, with soft aqua and mint surfaces, slate typography, cobalt actions, and soft mint-green gradients across the download area and footer. Contact, privacy, terms and account-deletion links sit along the bottom beneath a divider; Facebook and Instagram retain their original icon cards. The original Onubot mark appears above the conversation heading, inside a subtle framed emblem. Inter is used with the existing Bengali fallback. Contact, deletion, and policy pages share the palette and navigation treatment; policy wording is unchanged.

`assets/design-one.css` supplies the main design layer, with `assets/hero-chat.css` styling the inline hero conversation and full-width connected-care banner. `assets/design-one-pages.css` styles supporting pages. Shared color tokens and component treatments live in `assets/brand-theme.css`, loaded last on all five pages and included by the legal-page generator. Bright Anchorblock green is reserved for accents; darker green and cobalt keep text and controls readable. Both original logo files remain unchanged. `assets/hero-chat.mjs` manages the single conversation, while `assets/design-one.mjs` connects example-topic shortcuts to it. There is no separate lower preview section or floating input. Menu resizing, keyboard focus, safe message rendering, and reduced-motion preferences are supported.

The hero composer shows rotating Bengali examples with a type/erase animation and cursor, controlled by `assets/typing-hints.mjs`. Grapheme segmentation keeps Bengali vowel marks and conjuncts together. The visual hint is hidden from assistive technology and never becomes the textarea's value; screen readers receive a static example description. Animation pauses for focus, visitor input, offscreen content, and hidden tabs. Reduced motion shows a single static example. The existing placeholder remains available on focus and without JavaScript.

The three main feature panels share a scroll stack inside `#capabilities`. `assets/card-stack.css` adds native sticky positioning and `assets/card-stack.mjs` supplies a subtle receding scale/shade as each new panel slides above the last. Pin offsets adapt to the card's actual height; tall panels scroll fully before settling, with a small safe margin at the viewport edge. Layout is remeasured after resizing or gallery-content changes. The controller uses passive events, coalesced animation frames, and no idle animation loop. Reduced motion and no JavaScript use ordinary document flow. Keyboard focus in an obscured card temporarily returns the stack to normal flow so controls remain visible.

The new page sequence is inline conversation hero → why Onubot/overview → prescription comparison → patient/doctor screens → full-width connected-care banner → example topics → paired films → FAQ → download/footer. The reference at https://doctra.ai/ informed the visual direction; no Doctra logos, images, copy, doctor profiles, testimonials, or compliance claims are used.

`assets/typography.css` sets a shared reading scale after the section styles: 15–16px main copy, 12–13px captions and labels, and 16px Bengali chat and form text. It also adjusts spacing for the larger text, keeps app cards compact and footer actions in their requested rows, and switches to the menu at tablet widths. Legal document body text is 16px in `legal.css`. The original app screenshots remain unchanged.

The home-page header stays fixed at the top. On `NewDesign1`, it is a translucent glass capsule with responsive side gutters. Its shared responsive height controls anchor offsets, keeping navigation destinations visible below it. The mobile menu scrolls within the available screen height.

The underlying homepage includes the shared patient/doctor app showcase, OCR comparison, paired videos, inline hero conversation, download, and FAQ/footer. `assets/refresh.css` supplies the earlier visual refinements, followed by the branch design and component styles. Phone presentations remain white, proportional, and uncropped.

The patient/doctor showcase keeps all ten original app screenshots available in one section. Tabs, screen buttons, previous/next arrows, keyboard navigation, a mobile selector, and touch swipes change the selected image. Each audience remembers its selected screen. Phones use CSS perspective and shadows with uncropped, proportional screenshots; reduced-motion settings remove transitions. The initial images load lazily, and later selections decode before appearing. `assets/showcase.mjs` contains the screen data and controller. Original image hashes remain recorded in `docs/original-app-images.json`, `docs/capability-images.json`, and `docs/assistant-images.json`.

The conversation starts in the hero composer and answers there without navigating or scrolling the page. A bounded message log contains replies and doctor cards, while the question field remains available for follow-ups. “New chat” clears the conversation and cancels pending replies. Quick example questions load the same supplied Bengali replies and sample doctor cards directly in the hero. App links still lead to the download section. The experience remains a clearly labeled scripted preview with no live AI connection or stored messages. Main copy is 15–16px, labels are at least 12px, and Bengali text is 16px.

The fixed header keeps anchor destinations visible. Homepage contact actions lead to `contact.html`; the desktop floating contact hides while the chat or footer is visible. Facebook links to the supplied official page, while Instagram remains a labeled placeholder. The footer keeps four legal/contact actions together and Google Play on its own row. Repeated download badges and presentation notes have been removed.

## Contact page

`contact.html` follows the supplied reference: a warm off-white background, four contact cards, social links, an app-feedback shortcut, and a white message form. Scoped styles are in `assets/contact.css`, and the form controller and validation are in `assets/contact.mjs`. The desktop columns stack on mobile; controls support keyboard focus and reduced motion. Only the supplied Facebook profile is active; the other social profiles are labeled placeholders. App feedback focuses and prefills the same form.

Messages post to `/api/contact` and use the existing SMTP configuration below to reach **sifat@anchorblock.vc**, with the visitor's email as Reply-To. `lib/form-handler.mjs` shares body limits, validation, origin checks, honeypot handling, rate limits, and provider-acceptance checks with the deletion endpoint. Success requires mail acceptance; failed submissions retain the visitor's text. Live delivery needs valid SMTP credentials. No external email application opens when submitting the form, and no real email is sent by automated tests.

`delete-account.html` is linked from the footer’s “Delete Account & Data” action. It includes the supplied deletion, retention, identity-verification, and 30-day processing information, plus a validated form for full-account or specific-data requests. Submitting posts JSON to `/api/deletion-request`; the server sends a plain-text email directly to **admin@anchorblock.vc** with the subject “Data deletion request”. The submitted account email is used as Reply-To, and the recipient cannot be overridden by the visitor. The form opens no email application and shows success only after SMTP acceptance. Errors keep the entered fields available for retry. Requests do not delete account data automatically. Original PDF policy text remains intact.

The handlers in `api/deletion-request.mjs` and `api/contact.mjs` work in the local server and as Vercel Node.js functions. They validate requests, limit payload size, reject cross-site submissions, and apply a honeypot plus per-instance rate limiting. SMTP credentials and server code are excluded from the public static build. Form contents and raw SMTP errors are not logged.

### Mail configuration

Google Workspace SMTP defaults for the supplied domain are in `.env.example`. The local server reads `.env.local` on startup; restart it after changing that file. Set these same server-side environment variables in the Vercel project before deploying:

- `SMTP_HOST`: `smtp.gmail.com`
- `SMTP_PORT`: `465`
- `SMTP_USER`: `admin@anchorblock.vc`
- `SMTP_FROM`: `Onubot <admin@anchorblock.vc>`
- `SMTP_PASS`: the mailbox’s app password or the authenticated SMTP provider’s password

The password is deliberately blank in the template and local setup. Delivery is unavailable until valid mail credentials are configured; the form reports a failure rather than confirming an unsent request. Keep credentials out of browser code and Git. Another SMTP provider can be used by changing these values. See [Nodemailer SMTP configuration](https://nodemailer.com/smtp) and [Vercel Node.js functions](https://vercel.com/docs/functions/runtimes/node-js).

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000. Set `PORT` to use another port.

```sh
npm test
npm run build
```

The build produces the public website in `dist/`. The deletion form also requires the server endpoint; uploading only `dist/` to a static-only host will not enable email submission.

## Deploy on Vercel

Import `sifat-IAB/onubot-website` at https://vercel.com/new. The included `vercel.json` selects the Other framework preset, runs `npm run build`, and publishes `dist/`. Use the repository root as the Root Directory so Vercel also builds `api/deletion-request.mjs`. Configure the SMTP environment variables above for direct email delivery. Vercel runs the server function; a separate persistent Node.js server is unnecessary. JavaScript modules are served with an explicit JavaScript content type, and the legal pages keep their existing `.html` URLs.

After the first deployment, pushes to the connected production branch trigger new deployments. To use `onubot.anchorblock.vc`, add it in the Vercel project's Domains settings and apply the DNS records Vercel provides after verifying the new deployment.

## Media and interactions


- The supplied overview image and two films are preserved, with optimized WebP, 720p video copies, and lightweight posters used for display.
- Both complete 16:9 videos appear once in `#patient-story`, side by side on larger screens and stacked on phones. Native controls support playback, sound, seeking, and fullscreen. Gentle opposing parallax is bounded to 8px on desktop and 5px on mobile. Playback pauses offscreen; reduced-motion and data-saving preferences disable automatic playback.
- The dedicated OCR comparison uses the supplied prescription/result assets with a small CSS scan animation and replay control. It illustrates the example rather than performing OCR in the browser. Reduced-motion visitors see a still comparison.
- The connected-care graphic uses the real Onubot mark and smiling doctor/patient illustrations. Its lightweight connection pulses pause offscreen and when the tab is hidden.
- The download section uses the original phone cutout and installed-app screen with glass, depth, and soft shadows. Its automatic install preview loops while visible, has no replay button, and holds a still completed screen for reduced motion. Google Play links open the actual app listing.
- Menu controls, gallery controls, FAQ disclosures, and forms support keyboard focus. All user chat content is rendered with `textContent`; demo messages stay in the page.

## Legal content and attribution

Terms & Conditions and Privacy Policy pages contain the full text extracted from the supplied PDFs, with section navigation and original PDF downloads. Independent responsive and print styles live in `legal.css`. The extraction is in `docs/legal/` and source PDFs in `assets/legal/`. Tests compare the policy text with the extraction and verify the source hashes. `npm run legal:generate` regenerates the pages.

The footer displays the supplied Anchorblock logo and “Built by Anchorblock Technology Ltd.” The original company AVIF remains unchanged; `docs/company-logo.json` records its hash. “Chat with us” and footer contact links open the contact page, which also offers a direct email link. The account-deletion form uses the separate server endpoint described above.

## Project structure and validation

`index.html` contains page content; `styles.css` and section styles establish the base layout. `assets/typography.css` and `assets/refresh.css` supply the final reading scale and visual refinements. `app.mjs` coordinates browser interactions, `demo.mjs` defines sample replies, and the media/OCR/install modules control their respective previews. Legacy `journey.css` and `journey.mjs` remain in the repository but are no longer loaded by the homepage.

Run `npm run check` for local links, anchors, and page structure; `npm test` covers conversation modes, gallery grouping and original image hashes, video/install behavior, legal documents, deletion validation, and the server endpoint. `npm run build` produces the public assets. Google Fonts has local fallback fonts if unavailable.
