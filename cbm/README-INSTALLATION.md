# PowerSoft PWA & Offline Engine — CCV integration

## Confirmed deployment
- Cloudflare static assets directory: `./ccv`
- The contents of this package must be copied into that `ccv/` directory.
- The application is served from the domain root.
- `sw.js` must be at the root of the deployed assets: `https://your-domain/sw.js`.
- No Cloudflare Worker invocation is needed for these PWA files. Do not configure a catch-all Worker route for static asset requests.

## 1. Copy files
Copy the package contents into your repository's `ccv/` folder, preserving paths:
- `ccv/sw.js`
- `ccv/manifest.webmanifest`
- `ccv/offline.html` (offline fallback page)
- `ccv/pwa/...`
- `ccv/css/pwa.css`
- `ccv/js/pwa/...`

If your existing repository already has `ccv/css` and `ccv/js`, merge these folders; do not overwrite existing files.

## 2. Add tags to every HTML page
Inside `<head>`:
```html
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#850505">
<link rel="stylesheet" href="/css/pwa.css">
```
Immediately before `</body>`, after your existing scripts:
```html
<script src="/pwa/storage-manager.js" defer></script>
<script src="/pwa/device-manager.js" defer></script>
<script src="/pwa/update-manager.js" defer></script>
<script src="/pwa/menu-manager.js" defer></script>
<script src="/pwa/install-manager.js" defer></script>
<script src="/pwa/offline-manager.js" defer></script>
<script src="/pwa/pwa.js" defer></script>
```
Load these on every HTML page that should participate in the PWA. `pwa.js` waits for `FIREBASE_CONFIGS` and `dbjsConfig` to become available. It does not edit `dbjsConfig`.

## 3. Software configuration
Inside the relevant `FIREBASE_CONFIGS[softwareId]` object, after `phone`, configure:
```js
pwa: {
  enabled: true,
  installPrompt: true,
  offlineMode: true,
  offlineDownload: true,
  autoUpdate: true,
  deviceFeatures: true,
  showMenu: "optional", // "optional" | "required" | "not"
  offline: {
    strategy: "all-pages",
    discoverPages: true,
    downloadAllPages: true,
    maxPages: 0,
    maxFileSize: 0,
    includeAssets: true,
    includeCss: true,
    includeJavaScript: true,
    includeImages: true,
    includeFonts: true,
    exclude: ["/api/", "/admin/private/"]
  }
}
```
`showMenu` is the authoritative menu control:
- `optional`: install prompt offers a checkbox, initially checked.
- `required`: menu enabled on future page loads/config refreshes, even if the app was previously installed.
- `not`: menu disabled on future page loads/config refreshes.

The app's browser installation event is browser-controlled. The custom prompt appears only where the browser fires `beforeinstallprompt`; iOS Safari has a different manual Add to Home Screen flow.

## 4. Offline download behavior
The offline manager starts an automatic same-origin crawl when online. It begins from the current page and follows same-origin links and same-origin resource references it can discover in HTML. The Application Menu also provides “Download website for offline use”.

Important limits:
- This is a best-effort crawler, not a guarantee that every URL on a site can be discovered. A sitemap, reachable links, and a user session are needed for pages behind authentication.
- Pages that require a live API/backend still need an offline data strategy. Static HTML caching does not make Firebase writes, payments, login, or server operations work offline.
- Browser storage is quota-limited. `maxPages: 0` means no application-level page cap; it does not override browser/device storage quotas.
- Cross-origin assets are not crawled or cached by this same-origin engine.
- Excluded paths are intentionally skipped.
- The crawler also inspects same-origin CSS `url(...)` and `@import` references and common JavaScript module imports. Complex runtime-generated URLs, dynamically imported assets and resources assembled by application code may still require explicit handling.

## 5. Static manifest identity
`manifest.webmanifest` is a static file. Its name, short name and icons are currently CCV defaults. The custom install prompt uses the current software's business name and logo from `FIREBASE_CONFIGS`. For different deployed software origins, customize the manifest and icon files for each deployment at build time.

## 6. Verify after deployment
1. Open `https://your-domain/manifest.webmanifest` and confirm it returns JSON.
2. Open `https://your-domain/sw.js` and confirm JavaScript is returned (not an HTML fallback).
3. Open DevTools > Application > Service Workers and confirm `/sw.js` controls `/`.
4. Check the manifest and icon requests.
5. Open the site online, wait for automatic offline preparation, then test a cached page in airplane mode.
6. Test installation and the three `showMenu` modes on a supported browser.

## Notes about this first version
This package deliberately does not rewrite your current `index.html`, `configs.js`, or `db.js`. Merge the new assets and add the integration tags above. The repository's existing page links and scripts remain intact.
