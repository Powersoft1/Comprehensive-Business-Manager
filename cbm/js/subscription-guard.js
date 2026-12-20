// ============================================================
// subscription-guard.js
// ------------------------------------------------------------
// Guards the MAIN project (the app running right now).
//
// BLOCKING CONDITIONS (all fail-closed):
//   1. system/subscription doc does NOT exist
//   2. subscriptionEnd field missing / null / unparseable
//   3. Expiry date is TODAY or in the PAST
//      (matches Firestore rules: `timestamp < request.time`)
//   4. DB not available / read error
//
// ACTIVE CONDITIONS:
//   • Expiry date is strictly in the FUTURE
//     → admin gets green toast
//     → if 1 or 2 days remain → admin gets orange warning alert
//
// NO LOGOUT — only the Firestore handle is detached.
//
// Uses ONLY db.js: `window.firebaseDb`, `window.firebaseAuth`.
//
// ------------------------------------------------------------
// SKIP PAGES (self-disable)
// ------------------------------------------------------------
// This guard must NEVER run on login, index, or public pages,
// because the user is not yet authenticated and the guard's
// fail-closed logic would delete the Firebase app and break
// the login flow entirely.
//
// The guard auto-skips when the current page's filename matches
// any entry in SKIP_PAGES (case-insensitive, extension optional).
// You can also skip via query string: ?subscriptionGuard=off
// ============================================================

(function () {
    'use strict';

    // ============================================================
    // 0) SKIP-LIST — pages where the guard must not run
    // ============================================================
    // Match is done against the *lowercased filename* of the current
    // page (without query string). ".html" is optional in this list.
    // Add any page that should never be guarded.
    var SKIP_PAGES = [
        'login',
        'login.html',
        'index',
        'index.html',
        'public',
        'public.html',
        'signup',
        'signup.html',
        'register',
        'register.html',
        'forgot-password',
        'forgot-password.html',
        'reset-password',
        'reset-password.html'
    ];

    // Also skip if the URL path contains any of these fragments
    // (useful for pages inside /login/, /public/, etc.)
    var SKIP_PATH_FRAGMENTS = [
        '/login/',
        '/public/',
        '/signup/',
        '/register/'
    ];

    function currentPageFilename() {
        try {
            var path = window.location.pathname || '';
            var last = path.substring(path.lastIndexOf('/') + 1);
            // If path ends with "/", browser serves index.html
            if (!last) last = 'index.html';
            return last.toLowerCase();
        } catch (e) {
            return '';
        }
    }

    function currentPageNoExt() {
        var f = currentPageFilename();
        var dot = f.lastIndexOf('.');
        return dot === -1 ? f : f.substring(0, dot);
    }

    function shouldSkipGuard() {
        // 1) Query string override: ?subscriptionGuard=off
        try {
            var s = window.location.search || '';
            if (s) {
                var q = s.charAt(0) === '?' ? s.substring(1) : s;
                var parts = q.split('&');
                for (var i = 0; i < parts.length; i++) {
                    var p = parts[i];
                    if (!p) continue;
                    var eq = p.indexOf('=');
                    var k = eq === -1 ? decodeURIComponent(p) : decodeURIComponent(p.substring(0, eq));
                    var v = eq === -1 ? '' : decodeURIComponent(p.substring(eq + 1));
                    if (k.toLowerCase() === 'subscriptionguard') {
                        var val = String(v).toLowerCase();
                        if (val === 'off' || val === 'false' || val === '0' || val === 'no') {
                            return 'query:subscriptionGuard=off';
                        }
                    }
                }
            }
        } catch (e) {}

        // 2) Filename match (with or without extension)
        var file = currentPageFilename();
        var noExt = currentPageNoExt();

        for (var i = 0; i < SKIP_PAGES.length; i++) {
            var candidate = String(SKIP_PAGES[i]).toLowerCase();
            if (file === candidate || noExt === candidate) {
                return 'file:' + file;
            }
        }

        // 3) Path-fragment match (e.g. /login/whatever.html)
        try {
            var lowerPath = (window.location.pathname || '').toLowerCase();
            for (var j = 0; j < SKIP_PATH_FRAGMENTS.length; j++) {
                if (lowerPath.indexOf(SKIP_PATH_FRAGMENTS[j]) !== -1) {
                    return 'path:' + SKIP_PATH_FRAGMENTS[j];
                }
            }
        } catch (e) {}

        return null;
    }

    // ============================================================
    // SKIP EARLY — before anything else happens
    // ============================================================
    var skipReason = shouldSkipGuard();
    if (skipReason) {
        console.log('[MainSubGuard] ⏭️ Skipping guard on this page (' + skipReason + ').');
        // Expose a harmless no-op API so other code that references
        // window.MainSubscriptionGuard doesn't throw.
        window.MainSubscriptionGuard = {
            check: function () {},
            isExpired: function () { return false; },
            isBlocked: function () { return false; },
            fetchSubscription: function () { return Promise.resolve({ ok: false }); },
            isAdminUser: function () { return Promise.resolve(false); },
            _skipped: true,
            _skipReason: skipReason
        };
        return;
    }

    // ============================================================
    // CONFIG
    // ============================================================
    var STYLE_ID        = 'sub-guard-styles';
    var OVERLAY_ID      = 'sub-guard-overlay';
    var TOAST_ID        = 'sub-guard-toast';
    var GUARD_RAN_FLAG  = '__MAIN_SUB_GUARD_RAN__';
    var BLOCKED_FLAG    = '__MAIN_SUB_BLOCKED__';
    var TOAST_AUTO_HIDE = 5000; // ms

    // ============================================================
    // LOGGING
    // ============================================================
    function log() {
        var a = Array.prototype.slice.call(arguments);
        a.unshift('[MainSubGuard]');
        console.log.apply(console, a);
    }
    function warn() {
        var a = Array.prototype.slice.call(arguments);
        a.unshift('[MainSubGuard]');
        console.warn.apply(console, a);
    }
    function errLog() {
        var a = Array.prototype.slice.call(arguments);
        a.unshift('[MainSubGuard]');
        console.error.apply(console, a);
    }

    // ============================================================
    // DATE HELPERS
    // ------------------------------------------------------------
    // IMPORTANT: matches Firestore rule semantics.
    //   Rules use: subscriptionExpiry < request.time  → expired
    //   That means at 00:00 of the expiry day, it is ALREADY expired.
    //   So the guard must treat "end of yesterday" as the cutoff, not
    //   "end of today". We do this by comparing the expiry's date to
    //   the START OF TODAY (00:00:00). If expiry <= start-of-today
    //   → block.
    // ============================================================
    function startOfToday() {
        var x = new Date();
        x.setHours(0, 0, 0, 0);
        return x;
    }
    function parseDate(v) {
        if (!v) return null;
        if (typeof v === 'object' && typeof v.toDate === 'function') {
            try { return v.toDate(); } catch (e) {}
        }
        if (typeof v === 'object' && typeof v.seconds === 'number') {
            return new Date(v.seconds * 1000);
        }
        var d = new Date(v);
        if (isNaN(d.getTime())) return null;
        return d;
    }

    function isExpired(subscriptionEnd) {
        var end = parseDate(subscriptionEnd);
        if (!end) return true;
        var cutoff = startOfToday();
        var endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
        return endDay.getTime() <= cutoff.getTime();
    }

    function daysUntil(subscriptionEnd) {
        var end = parseDate(subscriptionEnd);
        if (!end) return null;
        var cutoff = startOfToday();
        var endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
        var diffMs = endDay.getTime() - cutoff.getTime();
        return Math.round(diffMs / (1000 * 60 * 60 * 24));
    }

    function formatDate(d) {
        if (!d) return '—';
        try {
            return d.toLocaleDateString('en-NG', {
                day: 'numeric', month: 'long', year: 'numeric'
            });
        } catch (e) { return d.toDateString(); }
    }
    function escapeHtml(str) {
        if (str === undefined || str === null) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // ============================================================
    // EXTRACT subscriptionEnd
    // ============================================================
    function extractEndDate(sub) {
        if (!sub || typeof sub !== 'object') {
            return { found: false, value: null };
        }
        var candidates = [
            'subscriptionEnd', 'subscription_end', 'subscriptionExpiry',
            'expiryDate', 'expiry_date', 'expiresAt', 'expires_at',
            'endDate', 'end_date', 'end', 'expiresOn', 'expires_on',
            'subscriptionEndDate', 'subscription_expires_at'
        ];
        var sawField = false;
        for (var i = 0; i < candidates.length; i++) {
            var k = candidates[i];
            if (sub[k] !== undefined && sub[k] !== null && sub[k] !== '') {
                sawField = true;
                var d = parseDate(sub[k]);
                if (d) return { found: true, value: d };
            } else if (k in sub) {
                sawField = true;
            }
        }
        return { found: sawField, value: null };
    }

    function extractAppName(sub) {
        if (!sub || typeof sub !== 'object') return 'This Application';
        return sub.businessName || sub.appName || sub.applicationName
            || sub.projectName || sub.shortName || sub.name || 'This Application';
    }

    // ============================================================
    // ROLE DETECTION
    // ============================================================
    async function isAdminUser() {
        try {
            var auth = window.firebaseAuth;
            var user = auth && auth.currentUser;
            if (!user && typeof firebase !== 'undefined' && firebase.auth) {
                try { user = firebase.auth().currentUser; } catch (e) {}
            }
            if (!user || !user.uid) return false;

            var database = window.firebaseDb;
            if (!database) return false;

            var doc = await database.collection('users').doc(user.uid).get();
            if (!doc.exists) return false;
            var data = doc.data() || {};
            var role = data.role || '';
            return role === 'admin' || role === 'project manager';
        } catch (e) {
            warn('isAdminUser check failed:', e && e.message);
            return false;
        }
    }

    // ============================================================
    // STYLES
    // ============================================================
    function injectStyles() {
        if (document.getElementById(STYLE_ID)) return;
        var style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = [
            '.sub-guard-overlay{',
            '  position:fixed;inset:0;',
            '  background:rgba(15,23,42,0.55);',
            '  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);',
            '  display:flex;align-items:center;justify-content:center;',
            '  z-index:2147483000;padding:20px;',
            '  animation:sgFade 0.25s ease;',
            '}',
            '@keyframes sgFade{from{opacity:0;}to{opacity:1;}}',
            '.sub-guard-card{',
            '  background:#ffffff !important;color:#1a202c !important;',
            '  border-radius:22px;max-width:520px;width:100%;',
            '  padding:38px 32px 32px;',
            '  box-shadow:0 40px 120px -20px rgba(231,76,60,0.45),0 20px 60px rgba(0,0,0,0.25);',
            '  border-top:6px solid #e74c3c;',
            '  position:relative;overflow:hidden;text-align:center;',
            '  animation:sgPop 0.45s cubic-bezier(0.34,1.56,0.64,1);',
            '  font-family:"Segoe UI",Tahoma,Geneva,Verdana,sans-serif;',
            '}',
            '@keyframes sgPop{from{transform:scale(0.85) translateY(20px);opacity:0;}to{transform:scale(1) translateY(0);opacity:1;}}',
            '.sub-guard-card::before{content:"";position:absolute;top:-80px;right:-70px;width:230px;height:230px;background:radial-gradient(circle,rgba(231,76,60,0.12),transparent 70%);border-radius:50%;pointer-events:none;}',
            '.sub-guard-card::after{content:"";position:absolute;bottom:-90px;left:-60px;width:200px;height:200px;background:radial-gradient(circle,rgba(243,156,18,0.10),transparent 70%);border-radius:50%;pointer-events:none;}',
            '.sub-guard-card.warn{border-top-color:#f39c12;}',
            '.sub-guard-card.warn::before{background:radial-gradient(circle,rgba(243,156,18,0.14),transparent 70%);}',
            '.sub-guard-card.warn .sub-guard-icon{background:linear-gradient(135deg,#f39c12,#d68910);box-shadow:0 15px 40px rgba(243,156,18,0.45);animation:sgPulseWarn 2.2s ease-in-out infinite;}',
            '@keyframes sgPulseWarn{0%,100%{transform:scale(1);box-shadow:0 15px 40px rgba(243,156,18,0.45);}50%{transform:scale(1.05);box-shadow:0 20px 55px rgba(243,156,18,0.65);}}',
            '.sub-guard-card.denied{border-top-color:#64748b;}',
            '.sub-guard-card.denied::before{background:radial-gradient(circle,rgba(100,116,139,0.15),transparent 70%);}',
            '.sub-guard-card.denied .sub-guard-icon{background:linear-gradient(135deg,#64748b,#334155);box-shadow:0 15px 40px rgba(100,116,139,0.45);animation:none;}',
            '.sub-guard-icon{width:92px;height:92px;margin:0 auto 20px;border-radius:50%;background:linear-gradient(135deg,#e74c3c,#c0392b);display:flex;align-items:center;justify-content:center;color:#fff;font-size:2.3rem;box-shadow:0 15px 40px rgba(231,76,60,0.45);position:relative;z-index:1;animation:sgPulse 2.2s ease-in-out infinite;}',
            '@keyframes sgPulse{0%,100%{transform:scale(1);box-shadow:0 15px 40px rgba(231,76,60,0.45);}50%{transform:scale(1.05);box-shadow:0 20px 55px rgba(231,76,60,0.65);}}',
            '.sub-guard-title{font-size:1.45rem;font-weight:800;color:#1a202c !important;margin:0 0 10px 0;letter-spacing:-0.4px;position:relative;z-index:1;}',
            '.sub-guard-app{display:inline-flex;align-items:center;gap:8px;padding:6px 16px;margin-bottom:18px;background:rgba(67,97,238,0.08);border-radius:20px;font-size:0.82rem;font-weight:700;color:#4361ee;position:relative;z-index:1;}',
            '.sub-guard-msg{font-size:0.95rem;line-height:1.65;color:#4a5568 !important;margin:0 0 22px 0;position:relative;z-index:1;}',
            '.sub-guard-msg strong{color:#c0392b !important;font-weight:800;}',
            '.sub-guard-card.warn .sub-guard-msg strong{color:#d68910 !important;}',
            '.sub-guard-card.denied .sub-guard-msg strong{color:#334155 !important;}',
            '.sub-guard-dates{display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-bottom:24px;position:relative;z-index:1;}',
            '.sub-guard-date{background:#f7f9fc;border:1px solid #e2e8f0;border-radius:12px;padding:12px 18px;min-width:150px;text-align:center;}',
            '.sub-guard-date .lbl{font-size:0.68rem;font-weight:700;color:#6c757d !important;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;}',
            '.sub-guard-date .val{font-size:0.92rem;font-weight:800;color:#1a202c !important;}',
            '.sub-guard-date.expired .val{color:#c0392b !important;}',
            '.sub-guard-date.today .val{color:#4361ee !important;}',
            '.sub-guard-date.soon .val{color:#d68910 !important;}',
            '.sub-guard-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;position:relative;z-index:1;}',
            '.sub-guard-btn{padding:13px 32px;border:none;border-radius:12px;font-weight:700;font-size:0.9rem;cursor:pointer;display:inline-flex;align-items:center;gap:8px;transition:all 0.25s ease;white-space:nowrap;font-family:inherit;}',
            '.sub-guard-btn-secondary{background:#f1f3f5;color:#4a5568;border:1.5px solid #e2e8f0;}',
            '.sub-guard-btn-secondary:hover{background:#e9ecef;}',
            '.sub-guard-blocked-tag{margin-top:16px;font-size:0.72rem;color:#95a5a6 !important;font-weight:600;letter-spacing:0.5px;display:inline-flex;align-items:center;gap:6px;position:relative;z-index:1;}',
            '.sub-guard-ref{margin-top:10px;font-size:0.68rem;color:#b0b8c4 !important;font-family:"Courier New",monospace;letter-spacing:0.5px;position:relative;z-index:1;}',

            '#sub-guard-toast{',
            '  position:fixed;top:14px;right:14px;z-index:2147482500;',
            '  display:flex;align-items:center;gap:10px;',
            '  padding:12px 18px 12px 14px;background:#ffffff;color:#1a202c;',
            '  border-radius:30px;',
            '  font-family:"Segoe UI",Tahoma,Geneva,Verdana,sans-serif;',
            '  font-size:0.8rem;font-weight:700;',
            '  box-shadow:0 12px 40px rgba(46,204,113,0.28),0 4px 12px rgba(0,0,0,0.08);',
            '  border:1px solid #d4f4e2;border-left:4px solid #2ecc71;',
            '  opacity:0;transform:translateY(-14px) scale(0.92);',
            '  transition:opacity .35s ease,transform .35s ease;',
            '  max-width:min(92vw,380px);pointer-events:auto;',
            '}',
            '#sub-guard-toast.show{opacity:1;transform:translateY(0) scale(1);}',
            '#sub-guard-toast .icon{width:30px;height:30px;border-radius:50%;flex-shrink:0;background:linear-gradient(135deg,#2ecc71,#27ae60);color:#fff;display:flex;align-items:center;justify-content:center;font-size:0.85rem;box-shadow:0 4px 12px rgba(46,204,113,0.35);animation:sgToastPulse 2s ease-in-out infinite;}',
            '@keyframes sgToastPulse{0%,100%{transform:scale(1);}50%{transform:scale(1.08);}}',
            '#sub-guard-toast .txt{line-height:1.2;min-width:0;}',
            '#sub-guard-toast .txt b{display:block;font-weight:800;color:#1a202c;font-size:0.82rem;}',
            '#sub-guard-toast .txt span{display:block;font-weight:500;color:#6c757d;font-size:0.7rem;margin-top:2px;}',

            '@media (max-width:520px){',
            '  .sub-guard-card{padding:30px 22px 24px;border-radius:18px;}',
            '  .sub-guard-icon{width:74px;height:74px;font-size:1.9rem;}',
            '  .sub-guard-title{font-size:1.2rem;}',
            '  .sub-guard-msg{font-size:0.88rem;}',
            '  .sub-guard-actions{flex-direction:column;}',
            '  .sub-guard-btn{width:100%;justify-content:center;}',
            '  .sub-guard-date{min-width:130px;padding:10px 14px;}',
            '  #sub-guard-toast{top:10px;right:10px;left:10px;padding:11px 16px 11px 12px;font-size:0.75rem;}',
            '  #sub-guard-toast .txt b{font-size:0.76rem;}',
            '  #sub-guard-toast .txt span{font-size:0.66rem;}',
            '}'
        ].join('');
        document.head.appendChild(style);
    }

    // ============================================================
    // GREEN TOAST (admin-only, active)
    // ============================================================
    function showActiveToast(subtitle) {
        injectStyles();
        var existing = document.getElementById(TOAST_ID);
        if (existing) existing.remove();

        var toast = document.createElement('div');
        toast.id = TOAST_ID;
        toast.innerHTML = [
            '<span class="icon"><i class="fas fa-check"></i></span>',
            '<span class="txt">',
            '  <b>Subscription Active</b>',
            (subtitle ? '  <span>' + escapeHtml(subtitle) + '</span>' : ''),
            '</span>'
        ].join('');
        document.body.appendChild(toast);
        requestAnimationFrame(function () { toast.classList.add('show'); });
        setTimeout(hideToast, TOAST_AUTO_HIDE);
    }

    function hideToast() {
        var toast = document.getElementById(TOAST_ID);
        if (!toast) return;
        toast.classList.remove('show');
        setTimeout(function () {
            if (toast && toast.parentNode) toast.parentNode.removeChild(toast);
        }, 400);
    }

    // ============================================================
    // READ system/subscription
    // ============================================================
    async function fetchMainSubscription() {
        var database = window.firebaseDb;
        if (!database) {
            warn('firebaseDb not available.');
            return { ok: false, reason: 'no-db' };
        }
        try {
            var doc = await database.collection('system').doc('subscription').get();
            if (!doc.exists) {
                log('system/subscription does not exist.');
                return { ok: true, exists: false, data: null };
            }
            return { ok: true, exists: true, data: doc.data() || {} };
        } catch (e) {
            errLog('Failed to read system/subscription:', e && e.message);
            return { ok: false, reason: 'read-error', error: e };
        }
    }

    // ============================================================
    // DISCONNECT MAIN FIREBASE — NO LOGOUT
    // ============================================================
    async function disconnectMainFirebase() {
        try {
            Object.defineProperty(window, 'firebaseDb', {
                configurable: false,
                get: function () { return null; }
            });
        } catch (e) { window.firebaseDb = null; }

        try {
            if (typeof firebase !== 'undefined' && firebase.apps) {
                var apps = firebase.apps.slice();
                for (var i = 0; i < apps.length; i++) {
                    try { await apps[i].delete(); } catch (e) {}
                }
                log('Firebase apps deleted (user session preserved — no logout).');
            }
        } catch (e) {
            warn('Failed to delete Firebase apps:', e && e.message);
        }
    }

    function blockAllDatabaseOperations() {
        if (window[BLOCKED_FLAG]) return;
        window[BLOCKED_FLAG] = true;
        window.isMainDatabaseBlocked = function () { return true; };
        warn('MAIN Firestore operations are now BLOCKED.');
    }

    // ============================================================
    // ALERT RENDERER
    // ============================================================
    function showAlert(opts) {
        if (document.getElementById(OVERLAY_ID)) return;
        injectStyles();

        opts = opts || {};
        var kind      = opts.kind || 'expired';
        var cardClass = 'sub-guard-card' +
            (kind === 'warn' ? ' warn' : '') +
            (kind === 'denied' ? ' denied' : '');
        var title     = opts.title || 'Notice';
        var appName   = opts.appName || 'This Application';
        var message   = opts.message || '';
        var iconClass = opts.icon || 'fa-hourglass-end';
        var endDate   = opts.endDate || null;
        var showBlockedTag = opts.showBlockedTag !== false;
        var today     = new Date();
        var refId     = 'SUB-' + Date.now().toString(36).toUpperCase().slice(-6);

        var overlay = document.createElement('div');
        overlay.id = OVERLAY_ID;
        overlay.className = 'sub-guard-overlay';
        overlay.innerHTML = [
            '<div class="' + cardClass + '" role="alertdialog" aria-modal="true" aria-labelledby="sg-title">',
            '  <div class="sub-guard-icon"><i class="fas ' + iconClass + '"></i></div>',
            '  <h2 class="sub-guard-title" id="sg-title">' + escapeHtml(title) + '</h2>',
            '  <div class="sub-guard-app"><i class="fas fa-crown"></i> ' + escapeHtml(appName) + '</div>',
            '  <p class="sub-guard-msg">' + message + '</p>',
            (endDate
                ? [
                    '  <div class="sub-guard-dates">',
                    '    <div class="sub-guard-date ' + (kind === 'warn' ? 'soon' : 'expired') + '">',
                    '      <div class="lbl">' + (kind === 'warn' ? 'Expires On' : 'Expired On') + '</div>',
                    '      <div class="val">' + escapeHtml(formatDate(endDate)) + '</div>',
                    '    </div>',
                    '    <div class="sub-guard-date today">',
                    '      <div class="lbl">Today</div>',
                    '      <div class="val">' + escapeHtml(formatDate(today)) + '</div>',
                    '    </div>',
                    '  </div>'
                  ].join('')
                : ''),
            '  <div class="sub-guard-actions">',
            '    <button type="button" class="sub-guard-btn sub-guard-btn-secondary" id="sg-close">',
            '      <i class="fas fa-times"></i> Dismiss',
            '    </button>',
            '  </div>',
            (showBlockedTag
                ? '  <div class="sub-guard-blocked-tag"><i class="fas fa-lock"></i> Database operations blocked</div>'
                : ''),
            '  <div class="sub-guard-ref">Ref: ' + escapeHtml(refId) + '</div>',
            '</div>'
        ].join('');
        document.body.appendChild(overlay);

        var closeBtn = overlay.querySelector('#sg-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', function () { overlay.remove(); });
        }
        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) overlay.remove();
        });
        document.addEventListener('keydown', function escHandler(e) {
            if (e.key === 'Escape' && document.getElementById(OVERLAY_ID)) {
                overlay.remove();
                document.removeEventListener('keydown', escHandler);
            }
        });
    }

    // ============================================================
    // BLOCK + ALERT BY ROLE
    // ============================================================
    async function enforceBlock(config) {
        await disconnectMainFirebase();
        blockAllDatabaseOperations();

        if (config.isAdmin) {
            showAlert(config.adminAlert);
        } else {
            showAlert({
                kind: 'denied',
                icon: 'fa-lock',
                title: 'Access Denied',
                appName: config.userAlert && config.userAlert.appName
                    ? config.userAlert.appName
                    : 'This Application',
                message:
                    'We are unable to grant access to this application right now. ' +
                    'This may be a temporary system restriction. ' +
                    'Please try again later, or contact your administrator if the issue continues.'
            });
        }
    }

    // ============================================================
    // MAIN CHECK
    // ============================================================
    var _ran = false;

    async function runCheck() {
        if (_ran || window[GUARD_RAN_FLAG]) return;
        window[GUARD_RAN_FLAG] = true;
        _ran = true;

        log('══════════════════════════════════════════');
        log('Checking MAIN project subscription...');

        var isAdmin = await isAdminUser();
        log('User is admin/project manager:', isAdmin);

        var res = await fetchMainSubscription();

        // -----------------------------------------------------
        // 1) DB ERROR → BLOCK
        // -----------------------------------------------------
        if (!res.ok) {
            warn('Could not read system/subscription:', res.reason);

            await enforceBlock({
                isAdmin: isAdmin,
                adminAlert: {
                    kind: 'warn',
                    icon: 'fa-triangle-exclamation',
                    title: 'Database Not Available',
                    appName: 'This Application',
                    message:
                        'The system could not connect to the database to verify the subscription. ' +
                        'All database operations and Plugins have been disabled for safety. ' +
                        'Please try again later, or contact support if the issue persists.'
                },
                userAlert: { title: 'Access Denied' }
            });
            return;
        }

        // -----------------------------------------------------
        // 2) DOC MISSING → BLOCK
        // -----------------------------------------------------
        if (!res.exists) {
            warn('system/subscription doc does NOT exist → blocking.');

            await enforceBlock({
                isAdmin: isAdmin,
                adminAlert: {
                    kind: 'expired',
                    icon: 'fa-times-circle',
                    title: 'Subscription Not Found',
                    appName: 'This Application',
                    message:
                        'No subscription record was found for this software. ' +
                        'All database operation and Plugins have disabled until the subscription is activated.'
                },
                userAlert: { title: 'Access Denied' }
            });
            return;
        }

        var sub = res.data;
        log('system/subscription:', sub);

        var endResult = extractEndDate(sub);
        var appName = extractAppName(sub);

        // -----------------------------------------------------
        // 3) subscriptionEnd MISSING / INVALID → BLOCK
        // -----------------------------------------------------
        if (!endResult.found || !endResult.value) {
            warn('subscriptionEnd field is missing or unparseable → blocking.');

            await enforceBlock({
                isAdmin: isAdmin,
                adminAlert: {
                    kind: 'expired',
                    icon: 'fa-times-circle',
                    title: 'Subscription End Missing',
                    appName: appName,
                    message:
                        'The subscription record is missing a valid expiry date (subscriptionEnd). ' +
                        'All database operation and Plugins have disabled until the expiry date is set.'
                },
                userAlert: { title: 'Access Denied' }
            });
            return;
        }

        var endDate = endResult.value;
        var days = daysUntil(endDate);
        log('Subscription end date:', endDate.toISOString(), '· Days left:', days);

        // -----------------------------------------------------
        // 4) EXPIRED (today or past) → BLOCK
        // -----------------------------------------------------
        if (isExpired(endDate)) {
            log('✖ Subscription EXPIRED (today or past) → blocking.');

            await enforceBlock({
                isAdmin: isAdmin,
                adminAlert: {
                    kind: 'expired',
                    icon: 'fa-hourglass-end',
                    title: 'Subscription Expired',
                    appName: appName,
                    endDate: endDate,
                    message:
                        'The subscription for this software has expired. ' +
                        'All database operation and Plugins have disabled until the subscription is renewed.'
                },
                userAlert: { title: 'Access Denied', appName: appName }
            });
            return;
        }

        // -----------------------------------------------------
        // 5) ACTIVE (future expiry)
        // -----------------------------------------------------
        log('✔ Subscription ACTIVE.');

        window[BLOCKED_FLAG] = false;
        window.isMainDatabaseBlocked = function () { return false; };

        if (!isAdmin) return;

        // Admin + 1 or 2 days left → WARNING ALERT
        if (days === 1 || days === 2) {
            var dayWord = days === 1 ? 'day' : 'days';
            log('⚠ Subscription expiring in ' + days + ' day(s) — warning admin.');
            showAlert({
                kind: 'warn',
                icon: 'fa-triangle-exclamation',
                title: 'Subscription Expiring Soon',
                appName: appName,
                endDate: endDate,
                message:
                    'This software\u2019s subscription will expire in <strong>' +
                    days + ' ' + dayWord + '</strong>. ' +
                    'Please renew soon to avoid service interruption.',
                showBlockedTag: false
            });
            return;
        }

        // Admin + more than 2 days left → green toast
        var subtitle = 'Expires in ' + days + ' day' + (days === 1 ? '' : 's')
                     + ' \u00b7 ' + formatDate(endDate);
        showActiveToast(subtitle);
    }

    // ============================================================
    // BOOTSTRAP
    // ============================================================
    function waitFor(conditionFn, timeoutMs, intervalMs) {
        timeoutMs = timeoutMs || 8000;
        intervalMs = intervalMs || 100;
        return new Promise(function (resolve) {
            var start = Date.now();
            var t = setInterval(function () {
                var ok = false;
                try { ok = conditionFn(); } catch (e) { ok = false; }
                if (ok) { clearInterval(t); resolve(true); return; }
                if (Date.now() - start > timeoutMs) { clearInterval(t); resolve(false); }
            }, intervalMs);
        });
    }

    async function bootstrap() {
        if (document.readyState === 'loading') {
            await new Promise(function (r) {
                document.addEventListener('DOMContentLoaded', r, { once: true });
            });
        }

        log('Waiting for db.js to expose firebaseDb...');

        var ready = await waitFor(function () {
            return typeof firebase !== 'undefined'
                && firebase.apps && firebase.apps.length > 0
                && !!window.firebaseDb;
        }, 10000, 120);

        if (!ready) {
            warn('firebaseDb never became ready within timeout → blocking.');

            var isAdmin = await isAdminUser();

            await enforceBlock({
                isAdmin: isAdmin,
                adminAlert: {
                    kind: 'warn',
                    icon: 'fa-triangle-exclamation',
                    title: 'Database Not Available',
                    appName: 'This Application',
                    message:
                        'The application could not connect to the database to verify the subscription. ' +
                        'All database operations and Plugins have been disabled for safety.'
                },
                userAlert: { title: 'Access Denied' }
            });
            return;
        }

        await new Promise(function (r) { setTimeout(r, 300); });
        runCheck();
    }

    // ============================================================
    // PUBLIC API
    // ============================================================
    window.MainSubscriptionGuard = {
        check: runCheck,
        isExpired: isExpired,
        isBlocked: function () { return !!window[BLOCKED_FLAG]; },
        fetchSubscription: fetchMainSubscription,
        isAdminUser: isAdminUser
    };

    bootstrap();
    log('subscription-guard.js loaded');
})();