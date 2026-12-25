export default {
  async fetch(request) {
    const url = new URL(request.url);

    // =====================================================
    // SERVICE WORKER
    // =====================================================

    if (url.pathname === "/sw.js") {
      const sw = `

const CACHE_NAME = "ccv-offline-v12";
const CACHE_PREFIX = "ccv-offline-";

// =====================================================
// BEAUTIFUL OFFLINE PAGE
// =====================================================

const OFFLINE_PAGE =
'<!DOCTYPE html>' +
'<html lang="en">' +
'<head>' +
'<meta charset="UTF-8">' +
'<meta name="viewport" content="width=device-width,initial-scale=1">' +
'<meta name="theme-color" content="#850505">' +
'<title>CCV - Offline</title>' +
'<style>' +
'*{box-sizing:border-box}' +
'body{' +
'margin:0;min-height:100vh;display:flex;' +
'align-items:center;justify-content:center;padding:22px;' +
'font-family:Arial,Helvetica,sans-serif;color:white;' +
'background:radial-gradient(circle at top,#421b26,#151827 55%,#090d18)' +
'}' +
'.card{' +
'width:100%;max-width:430px;text-align:center;padding:38px 25px;' +
'border:1px solid rgba(255,255,255,.12);' +
'border-radius:25px;background:rgba(255,255,255,.07);' +
'box-shadow:0 25px 70px rgba(0,0,0,.35)' +
'}' +
'.logo{' +
'width:76px;height:76px;margin:0 auto 23px;border-radius:23px;' +
'display:grid;place-items:center;' +
'background:linear-gradient(145deg,#b21c2c,#65000b);' +
'font-size:27px;font-weight:900;letter-spacing:1px;' +
'box-shadow:0 12px 30px rgba(168,23,37,.35)' +
'}' +
'.status{' +
'display:inline-flex;align-items:center;gap:8px;' +
'color:#ffb7b7;background:rgba(220,40,55,.12);' +
'border:1px solid rgba(255,100,100,.2);' +
'border-radius:30px;padding:9px 14px;' +
'font-size:11px;font-weight:bold;letter-spacing:1px;' +
'margin-bottom:22px' +
'}' +
'.dot{' +
'width:7px;height:7px;border-radius:50%;background:#ff6262' +
'}' +
'h1{font-size:25px;margin:0 0 13px}' +
'p{' +
'font-size:14px;line-height:1.8;color:#c7cbd5;' +
'margin:0 0 25px' +
'}' +
'button{' +
'border:0;border-radius:12px;padding:15px 22px;width:100%;' +
'background:linear-gradient(135deg,#b21c2c,#71000b);' +
'color:white;font-weight:bold;font-size:14px;cursor:pointer' +
'}' +
'small{' +
'display:block;color:#858b9a;margin-top:23px;font-size:11px' +
'}' +
'</style>' +
'</head>' +
'<body>' +
'<div class="card">' +
'<div class="logo">CCV</div>' +
'<div class="status">' +
'<span class="dot"></span> YOU ARE OFFLINE' +
'</div>' +
'<h1>Connection Unavailable</h1>' +
'<p>' +
'This page is not currently available on your device. ' +
'Please check your internet connection and try again.' +
'</p>' +
'<button onclick="location.reload()">Try Again</button>' +
'<small>Chindo Communication Ventures · CCV</small>' +
'</div>' +
'</body>' +
'</html>';

// =====================================================
// URL NORMALIZATION
// =====================================================

function normalizeURL(value) {
  const url = new URL(value, self.location.origin);
  url.hash = "";

  // Blogger mobile URLs must share the same cache entry.
  url.search = "";

  return url;
}

// =====================================================
// FIND SAVED PAGE
// =====================================================

async function findCachedPage(request) {
  const url = normalizeURL(request.url);
  const names = await caches.keys();

  const ordered = [
    CACHE_NAME,
    ...names.filter(name =>
      name.startsWith(CACHE_PREFIX) &&
      name !== CACHE_NAME
    )
  ];

  for (const name of ordered) {
    if (!names.includes(name)) continue;

    const cache = await caches.open(name);
    const saved = await cache.match(url.href, {
      ignoreSearch: true
    });

    if (saved) return saved;
  }

  return null;
}

// =====================================================
// SAVE RESPONSE SAFELY
// =====================================================

async function saveResponse(request, response) {
  try {
    if (!response || !response.ok) return;

    const url = normalizeURL(request.url);
    const cache = await caches.open(CACHE_NAME);

    await cache.put(
      url.href,
      response.clone()
    );
  } catch (error) {
    console.warn("CCV cache write error:", error);
  }
}

// =====================================================
// INSTALL
// =====================================================

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    await caches.open(CACHE_NAME);
    await self.skipWaiting();
  })());
});

// =====================================================
// ACTIVATE
// =====================================================

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    await self.clients.claim();
  })());
});

// =====================================================
// MESSAGES FROM BLOGGER DOWNLOADER
// =====================================================

self.addEventListener("message", event => {
  const data = event.data || {};
  const port = event.ports && event.ports[0];

  if (data.type === "SKIP_WAITING") {
    event.waitUntil(self.skipWaiting());
    return;
  }

  if (data.type === "CACHE_PAGE") {
    event.waitUntil((async () => {
      try {
        const pageURL = normalizeURL(data.url);

        // Allow homepage plus the same Blogger /p/*.html
        // pages used by the offline controller.
        const isHomePage = pageURL.pathname === "/";
        const isStaticPage =
          pageURL.pathname.startsWith("/p/") &&
          pageURL.pathname.toLowerCase().endsWith(".html");

        if (
          pageURL.origin !== self.location.origin ||
          (!isHomePage && !isStaticPage)
        ) {
          throw new Error("Invalid CCV page URL");
        }

        const response = await fetch(pageURL.href, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          redirect: "follow"
        });

        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }

        const finalURL = normalizeURL(response.url);

        // Preserve the original redirect protection.
        if (
          finalURL.origin !== pageURL.origin ||
          finalURL.pathname !== pageURL.pathname
        ) {
          throw new Error("Page redirected to another address");
        }

        const contentType =
          response.headers.get("content-type") || "";

        if (!contentType.toLowerCase().includes("text/html")) {
          throw new Error("Response is not HTML");
        }

        const cache = await caches.open(CACHE_NAME);

        await cache.put(
          pageURL.href,
          response.clone()
        );

        // Confirm the page is actually present in the cache.
        const saved = await cache.match(pageURL.href);

        if (!saved) {
          throw new Error("Page cache verification failed");
        }

        if (port) {
          port.postMessage({
            ok: true,
            verified: true,
            url: pageURL.href
          });
        }
      } catch (error) {
        if (port) {
          port.postMessage({
            ok: false,
            verified: false,
            url: data.url,
            error: error.message || "Download failed"
          });
        }
      }
    })());
  }
});

// =====================================================
// FETCH HANDLER
// NORMAL PAGES + ANDROID IFRAMES
// =====================================================

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET") return;
  if (url.origin !== self.location.origin) return;

  if (
    url.pathname === "/sw.js" ||
    url.pathname === "/manifest.webmanifest"
  ) return;

  // A page navigation can be a normal page or an iframe.
  // Both receive the original offline handling.
  const isDocument =
    request.mode === "navigate" ||
    request.destination === "document";

  if (isDocument) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);

        if (response && response.ok) {
          const type =
            response.headers.get("content-type") || "";

          if (type.toLowerCase().includes("text/html")) {
            await saveResponse(request, response);
          }
        }

        return response;
      } catch (error) {
        const saved = await findCachedPage(request);

        if (saved) {
          return saved;
        }

        // If the requested page was never downloaded,
        // display the original custom CCV offline page.
        return new Response(OFFLINE_PAGE, {
          status: 503,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store"
          }
        });
      }
    })());

    return;
  }

  // ===================================================
  // OTHER SAME-ORIGIN RESOURCES
  // Original behaviour retained.
  // ===================================================

  event.respondWith((async () => {
    try {
      const saved = await findCachedPage(request);
      if (saved) return saved;

      const response = await fetch(request);

      if (response && response.ok) {
        await saveResponse(request, response);
      }

      return response;
    } catch (error) {
      return new Response("", {
        status: 503,
        statusText: "Offline"
      });
    }
  })());
});

`;

      return new Response(sw, {
        headers: {
          "Content-Type": "application/javascript; charset=UTF-8",
          "Cache-Control": "no-cache, no-store, must-revalidate",
          "Service-Worker-Allowed": "/"
        }
      });
    }

    // =====================================================
    // MANIFEST
    // =====================================================

    if (url.pathname === "/manifest.webmanifest") {
      const manifest = {
        name: "CCV - Chindo Communication Ventures",
        short_name: "CCV",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#101827",
        theme_color: "#850505",
        icons: [
          {
            src: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgbSBQA7xl8Brx73qcKRD4Wpxsln1Kbtb_5EOzDBWI2N1WCzE3N0cFJFgRE3R_g93iM2ffZlEKcp9H4TRNpr3iQBoR-y4KR7HTlbO6__UUcWJ5Q9Ru98Sz4AmHfh3ncK_g0bY8Uyor4ViLpQwz3F96amDK_NJFYUYaFcyh9jLluM5OwJiOI2QfiLFpQyBk/s2000/logo9_20_115022.jpeg",
            sizes: "2000x2000",
            type: "image/jpeg",
            purpose: "any"
          }
        ]
      };

      return new Response(JSON.stringify(manifest), {
        headers: {
          "Content-Type": "application/manifest+json; charset=UTF-8",
          "Cache-Control": "no-cache"
        }
      });
    }

    return new Response("Not Found", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=UTF-8"
      }
    });
  }
};
