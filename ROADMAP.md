# Linktile roadmap

[Use Linktile](https://qrcodegen-rouge.vercel.app/) · [Releases](https://github.com/FloresTristan/qr_code_gen/releases) · [Development guide](README.md)

Keep QR creation free and private. Encode destinations directly on the device. No accounts, subscriptions, ads, watermarks, redirect service, cloud storage of inputs or artificial limits. Codes remain usable independently of Linktile while their destinations remain available. The hosted site loads Vercel Web Analytics. Keep all QR inputs out of analytics. Target ₱0 in recurring infrastructure costs within free hosting limits.

## v1.0.0 — Released

The first release turns a website address into a static QR code. It adds HTTPS to bare domains, validates HTTP and HTTPS URLs, preserves paths, queries and fragments, and displays the encoded destination. Editing the URL clears stale output.

- Customize foreground and background colors with contrast protection and a live preview.
- Download a scalable SVG or a 256, 512, 1024 or 2048 px PNG. Level M correction, a four-module quiet zone and density warnings support scan reliability.
- Use the responsive keyboard-accessible form. All processing and bundled assets stay local to the browser.
- Build with Node.js and esbuild and deploy the static dist directory on Vercel.

Six Chromium tests passed, including independent decoding of both export formats. Remaining checks include physical Android and iOS scans, printed samples, Safari and Firefox downloads, screen readers and an automated production smoke test.

## [v1.1.0](https://github.com/FloresTristan/qr_code_gen/releases/tag/v1.1.0) — Released

All eight items shipped. The clean build passed 21 Chromium tests. Physical scans, other browsers and screen reader checks remain outstanding.

[Track the v1.1 milestone](https://github.com/FloresTristan/qr_code_gen/milestone/1)

1. [Run Playwright in GitHub Actions](https://github.com/FloresTristan/qr_code_gen/issues/4)
1. [Copy the generated PNG to the clipboard](https://github.com/FloresTristan/qr_code_gen/issues/5)
1. [Export QR codes with transparent backgrounds](https://github.com/FloresTristan/qr_code_gen/issues/6)
1. [Choose QR error correction level](https://github.com/FloresTristan/qr_code_gen/issues/7)
1. [Adjust QR margins safely](https://github.com/FloresTristan/qr_code_gen/issues/8)
1. [Reset design settings and customize download filenames](https://github.com/FloresTristan/qr_code_gen/issues/9)
1. [Verify QR readability in the browser](https://github.com/FloresTristan/qr_code_gen/issues/10)
1. [Add an accessible dark mode](https://github.com/FloresTristan/qr_code_gen/issues/11)

Additional candidates if capacity permits include accessible color presets, native mobile sharing and remembering non-sensitive design preferences locally. Never retain submitted content.

## [v1.2.0](https://github.com/FloresTristan/qr_code_gen/releases/tag/v1.2.0) — Released

All ten [milestone items](https://github.com/FloresTristan/qr_code_gen/milestone/2) shipped. Website remains the default alongside nine new QR types. The Chromium suite passed on the release commit. Native app handling still needs physical device checks.

1. [Introduce QR type selection and shared generation](https://github.com/FloresTristan/qr_code_gen/issues/25)
1. [Generate plain text QR codes](https://github.com/FloresTristan/qr_code_gen/issues/26)
1. [Generate Wi-Fi QR codes](https://github.com/FloresTristan/qr_code_gen/issues/27)
1. [Generate email QR codes](https://github.com/FloresTristan/qr_code_gen/issues/28)
1. [Generate phone QR codes](https://github.com/FloresTristan/qr_code_gen/issues/29)
1. [Generate SMS QR codes](https://github.com/FloresTristan/qr_code_gen/issues/30)
1. [Generate WhatsApp QR codes](https://github.com/FloresTristan/qr_code_gen/issues/31)
1. [Generate vCard contact QR codes](https://github.com/FloresTristan/qr_code_gen/issues/32)
1. [Generate location QR codes](https://github.com/FloresTristan/qr_code_gen/issues/33)
1. [Generate calendar event QR codes](https://github.com/FloresTristan/qr_code_gen/issues/34)

## [v1.3 — Brand a QR code](https://github.com/FloresTristan/qr_code_gen/milestone/3)

Keep the current square design as the default. Start with shared rendering so the preview, clipboard and downloads agree. Verify each design by independently decoding PNG and SVG exports. Test combinations on dense codes and at small sizes.

1. [Share QR rendering and protect scan reliability](https://github.com/FloresTristan/qr_code_gen/issues/43)
1. [Add rounded and dotted QR modules](https://github.com/FloresTristan/qr_code_gen/issues/44)
1. [Customize QR finder patterns](https://github.com/FloresTristan/qr_code_gen/issues/45)
1. [Add local logo uploads with coverage limits](https://github.com/FloresTristan/qr_code_gen/issues/46)
1. [Add QR frames outside the quiet zone](https://github.com/FloresTristan/qr_code_gen/issues/47)
1. [Add optional captions to QR exports](https://github.com/FloresTristan/qr_code_gen/issues/48)
1. [Add contrast-checked QR gradients](https://github.com/FloresTristan/qr_code_gen/issues/49)
1. [Save and reuse local design presets](https://github.com/FloresTristan/qr_code_gen/issues/50)

Logos require high error correction and limited coverage. Keep frames and captions outside the quiet zone. Save only visual settings on explicit request. Exclude QR contents, filenames, captions and uploaded images from presets.

## Proposed later releases

| Release | User goal | Scope | Estimated developer days |
| --- | --- | --- | --- |
| v1.4 | Work in bulk or offline | CSV input, batch generation, ZIP and printable PDF exports, file and camera scanning, drag and drop, offline installation, local design library and print size guidance based on density and viewing distance. | 8–15 |
| v1.5 | Improve access and discovery | Accessibility review, privacy guide, FAQ, pages for each QR type, search metadata, social previews, structured data, sitemap and robots.txt for the chosen domain. | 3–5 |

The initial v1.3 estimate is 7–12 developer days. All estimates are tentative. Revisit scope after each release. Test representative codes on real phones and printed materials before relying on new visual styles.
