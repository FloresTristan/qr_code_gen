# Linktile

Free static QR codes for HTTP and HTTPS links, plain text, Wi-Fi networks, email, phone numbers, SMS, WhatsApp, vCard contacts, locations or calendar events. Website is the default. Plain text preserves whitespace and line breaks. The browser adds HTTPS to bare domains and shows the canonical destination before download. It rejects embedded credentials, unsupported schemes and malformed hosts. Validation cannot tell whether a site is safe or online.

The app never fetches, logs or stores the submitted address. Each code contains the destination itself and has no generator expiry. Anyone with the image can read the URL, so avoid sharing private links.

Wi-Fi codes support WPA/WPA2, WEP, open and hidden networks. The password is masked and cleared when you switch QR or security types. Anyone with the image can extract credentials. Test joining on your intended devices before sharing.

Email accepts a single common ASCII address and optional Unicode subject and message. Phone requires + and the country code. Validation uses locally bundled libphonenumber-js metadata and cannot confirm reachability. Generating a code never sends email or places a call. Test scanning with the intended mail or dialer app.

SMS and WhatsApp use international numbers and optional messages. SMS uses the standard sms URI with a body parameter. Some iOS and Android scanner or messaging apps ignore the body. Opening the wa.me link shares its contents with WhatsApp. Generation itself never contacts either service. Verify the draft on target devices before sharing.

Location encodes manually entered decimal degrees as a geo URI. It never requests your position or loads a map.

Calendar event exports iCalendar 2.0. Enter timed events in UTC, converting each endpoint separately across daylight saving changes. All-day dates have no time zone. Enter the last included date as the end. The file uses the following date as its exclusive end. Switching modes clears both dates. Check scanner and calendar app support before printing.

Contact (vCard) encodes a vCard 4.0 record with a required full name. Organization, title, international phone, email, website and multiline postal address are optional. The address is stored in the street component. Test importing on the intended device before printing.

## Development

Use Node.js 24 with npm. Chromium is only required for tests. From the repository root run

```sh
npm ci
npm start
```

`npm start` builds the site and serves it at http://127.0.0.1:5173. Use `npm run build` for a standalone build. Edit public/ for HTML and CSS or src/ for JavaScript. Rebuild and reload after edits. Stop the server before running `npm test`, which builds and serves the site itself. If /usr/bin/chromium is absent, run `npx playwright install chromium` first. In cloud shells with a read-only home use `npm ci --cache /tmp/qr-npm`.

## Design and checks

Each entry in `src/types.js` defines a QR type and serializes its input panel to a string. Add the matching `<type>-fields` panel inside `#payload-fields`. Type and content changes invalidate the preview. All formats share rendering, readability checks and exports.

Choose Square (default), Rounded or Dotted under Module shape. The canvas and SVG share the same module paths. Only data cells change shape, so scanner reference patterns stay square. For dense codes, try a larger size or return to Square. Reset design restores Square.

Theme defaults to System and tracks device appearance. Light and Dark overrides are stored locally when available. Switching themes leaves preview and export colors unchanged.

The browser checks the rendered PNG pixels against the exact encoded content after a brief pause. Transparent images are checked on white. The panel reports contrast, pixels per module and the selected margin. Test the final print or display with a phone even when the decoded URL matches.

The MVP uses vanilla JavaScript and a local bundle. Both exports use the same QR matrix. Advanced settings offer L, M (default), Q and H error correction. Higher levels improve damage tolerance at the cost of capacity. Adjust the quiet zone from 4 (default) to 16 modules per side in Advanced settings. PNG uses centered whole-pixel modules with at least four blank modules per edge. SVG uses a scalable viewBox. A 4.5 to 1 minimum contrast and warnings below four pixels per module are practical safeguards. Always scan before printing.

Playwright covers validation, keyboard generation, narrow and wide layouts, capacity errors, contrast, stale results and network activity. It downloads four PNG sizes and an SVG, renders the files separately and uses jsQR to verify the encoded link. Before release, scan printed and on-screen examples with iOS and Android, check Safari and Firefox downloads and review screen reader behavior. Device testing remains outstanding.

## Static deployment

### Vercel

Use the repository root and the Other framework preset. The checked-in vercel.json runs `npm run build` and publishes `dist/`. Remove conflicting dashboard overrides and redeploy. Serving `public/` directly omits the JavaScript bundle and font. Confirm that `/app.js` returns JavaScript with HTTP 200 and generating a code displays the preview without navigation. Keep the form-action policy in place.

### GitHub Pages

Confirm the repository qualifies for free GitHub Pages and that public release is approved. From a clean checkout with the lockfile committed, run

```sh
npm ci
npm test
npx gh-pages --dist dist
```

The last command requires Git write access and publishes build output to the gh-pages branch. In repository Settings → Pages choose that branch and its root, then enable HTTPS. Verify the published path, downloads and scans. Only dist/ is needed for hosting. No API keys or server runtime are required.

## Licenses

Project code uses MIT. The build copies the qrcode MIT notice, dijkstrajs license and DM Sans Open Font License into dist/ alongside the bundled assets. The locally bundled jsQR decoder includes its Apache 2.0 license. esbuild, Playwright and Prettier are development tools.

## Continuous integration

GitHub Actions runs the Chromium suite on pull requests and pushes to main.
The Playwright workflow uses Node.js 24, installs dependencies from the lockfile
and installs Chromium with its Linux dependencies. The test server starts
automatically. Check the **Chromium tests** job for failed assertions.
