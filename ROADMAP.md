# Linktile roadmap

[Use Linktile](https://qrcodegen-rouge.vercel.app/) · [Releases](https://github.com/FloresTristan/qr_code_gen/releases) · [Development guide](README.md)

Keep QR creation free and private. Encode destinations directly on the device. No accounts, subscriptions, ads, watermarks, tracking, redirect service, cloud storage of inputs or artificial limits. Codes remain usable independently of Linktile while their destinations remain available. Target ₱0 in recurring infrastructure costs within free hosting limits.

## v1.0.0 — Released

The first release turns a website address into a static QR code. It adds HTTPS to bare domains, validates HTTP and HTTPS URLs, preserves paths, queries and fragments, and displays the encoded destination. Editing the URL clears stale output.

- Customize foreground and background colors with contrast protection and a live preview.
- Download a scalable SVG or a 256, 512, 1024 or 2048 px PNG. Level M correction, a four-module quiet zone and density warnings support scan reliability.
- Use the responsive keyboard-accessible form. All processing and bundled assets stay local to the browser.
- Build with Node.js and esbuild and deploy the static dist directory on Vercel.

Six Chromium tests passed, including independent decoding of both export formats. Remaining checks include physical Android and iOS scans, printed samples, Safari and Firefox downloads, screen readers and an automated production smoke test.

## v1.1 — Usability and reliability

Keep basic generation visible and group technical options under advanced settings. The next sprint prioritizes these eight items in order.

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

## Proposed later releases

| Release | User goal | Scope | Estimated developer days |
| --- | --- | --- | --- |
| v1.2 | Share more than links | Plain text, Wi-Fi, email, phone, SMS, WhatsApp and vCard, followed by locations and calendar events. Never save Wi-Fi passwords. | 5–8 |
| v1.3 | Brand a code | Local logo upload, rounded or dotted modules, finder styles, frames, captions, gradients and saved designs. Protect finder patterns, limit logo coverage, use high correction and recheck decoding. | 7–12 |
| v1.4 | Work in bulk or offline | CSV input, batch generation, ZIP and printable PDF exports, file and camera scanning, drag and drop, offline installation, local design library and print size guidance based on density and viewing distance. | 8–15 |
| v1.5 | Improve access and discovery | Accessibility review, privacy guide, FAQ, pages for each QR type, search metadata, social previews, structured data, sitemap and robots.txt for the chosen domain. | 3–5 |

The v1.1 estimate is 3–5 developer days. All estimates are tentative. Revisit scope after each release. Test representative codes on real phones and printed materials before relying on new visual styles.
