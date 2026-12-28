// ============================================================
// db.js — Firebase bootstrap & business-config loader
// ------------------------------------------------------------
// SCHEMA (per software + section):
//
//   softwares/{softwareId}                         (doc)
//     sections                                     (collection)
//       {section}                                  (doc)
//         database1                                (collection)
//           inventory                              (doc, fixed 'inventory')
//             products / categories / labels /
//             stock_movements / stock_allocations   (collections)
//           sales / orders / customers /
//           students / classes                     (fixed docs + collections)
//
// Software-root collections (users, login_history, notices,
// activationCodes, system, settings, system_config) live at
//   softwares/{softwareId}/{collection}
// ============================================================

(function () {
    'use strict';

    var CONFIGS_SRC  = 'js/configs.js';
    var DB_PATHS_SRC = 'js/db-paths.js';

    // ------------------------------------------------------------
    // 0. DEPENDENCY LOADER
    // ------------------------------------------------------------
    function depsLoaded() {
        return typeof window.FIREBASE_CONFIGS !== 'undefined' &&
               typeof window.DEFAULT_BUSINESS !== 'undefined' &&
               typeof window.DB_PATHS !== 'undefined';
    }

    function loadScript(src) {
        return new Promise(function (resolve, reject) {
            var s = document.createElement('script');
            s.src = src;
            s.async = false;
            s.onload = function () { resolve(true); };
            s.onerror = function () { reject(new Error('Failed to load ' + src)); };
            (document.head || document.body || document.documentElement).appendChild(s);
        });
    }

    function ensureDeps() {
        if (depsLoaded()) return Promise.resolve(true);
        var tasks = [];
        if (typeof window.FIREBASE_CONFIGS === 'undefined' ||
            typeof window.DEFAULT_BUSINESS === 'undefined') {
            tasks.push(loadScript(CONFIGS_SRC));
        }
        if (typeof window.DB_PATHS === 'undefined') {
            tasks.push(loadScript(DB_PATHS_SRC));
        }
        return Promise.all(tasks)
            .then(function () { return depsLoaded(); })
            .catch(function (err) {
                console.error('[DB] Dependency load failed:', err);
                return false;
            });
    }

    ensureDeps().then(function (ok) {
        if (!ok) {
            console.error('[DB] Critical deps missing — window.DB will be null.');
            window.DB = null;
            return;
        }
        try {
            bootDatabase();
        } catch (e) {
            console.error('[DB] bootDatabase threw:', e);
            window.DB = null;
        }
    });

    // ------------------------------------------------------------
    // 1. HELPERS
    // ------------------------------------------------------------
    function readUrlParam(name) {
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
                    if (k.toLowerCase() === name.toLowerCase()) return v;
                }
            }
            if (typeof URLSearchParams !== 'undefined') {
                return new URLSearchParams(s).get(name);
            }
        } catch (e) {}
        return null;
    }

    // ------------------------------------------------------------
    // 2. BOOT
    // ------------------------------------------------------------
    function bootDatabase() {
        var FIREBASE_CONFIGS = window.FIREBASE_CONFIGS;
        var DEFAULT_BUSINESS = window.DEFAULT_BUSINESS;
        var POWERSOFT_LOGO   = window.POWERSOFT_LOGO || '';

        var cfg                 = window.dbjsConfig || {};
        var cfgSoftwareId       = cfg.softwareId || null;
        var cfgProjectId        = cfg.projectId  || null;
        var allowSoftwareChange = cfg.allowSoftwareChange !== false;
        var allowProjectChange  = cfg.allowProjectChange  !== false;

        // ---------- URL / LOCK RESOLUTION ----------
        var urlSoftwareId = readUrlParam('softwareId');
        var urlProjectId  = readUrlParam('project');
        var urlChange     = readUrlParam('change');
        var urlChangeBool = null;
        if (urlChange !== null) {
            var lc = String(urlChange).trim().toLowerCase();
            if (lc === 'true'  || lc === '1' || lc === 'yes') urlChangeBool = true;
            else if (lc === 'false' || lc === '0' || lc === 'no') urlChangeBool = false;
        }

        var softwareLocked = !!(cfgSoftwareId && cfg.allowSoftwareChange === false);
        var projectLocked  = !!(cfgProjectId  && cfg.allowProjectChange  === false);

        var effectiveAllowSoftwareChange = softwareLocked
            ? false
            : (urlChangeBool !== null ? urlChangeBool : allowSoftwareChange);
        var effectiveAllowProjectChange  = projectLocked
            ? false
            : (urlChangeBool !== null ? urlChangeBool : allowProjectChange);

        var lsSoftwareId = localStorage.getItem('selectedSoftwareId') || null;
        var resolvedSoftwareId;
        if (cfgSoftwareId) {
            if (softwareLocked) {
                resolvedSoftwareId = cfgSoftwareId;
                localStorage.setItem('selectedSoftwareId', cfgSoftwareId);
            } else {
                resolvedSoftwareId = lsSoftwareId || cfgSoftwareId;
                if (!lsSoftwareId) localStorage.setItem('selectedSoftwareId', cfgSoftwareId);
            }
        } else if (urlSoftwareId) {
            resolvedSoftwareId = urlSoftwareId;
            localStorage.setItem('selectedSoftwareId', urlSoftwareId);
        } else {
            resolvedSoftwareId = lsSoftwareId;
        }

        var lsProjectId = localStorage.getItem('selectedProject') || null;
        var resolvedProjectId;
        if (cfgProjectId) {
            if (projectLocked) {
                resolvedProjectId = cfgProjectId;
                localStorage.setItem('selectedProject', cfgProjectId);
            } else {
                resolvedProjectId = lsProjectId || cfgProjectId;
                if (!lsProjectId) localStorage.setItem('selectedProject', cfgProjectId);
            }
        } else if (urlProjectId) {
            resolvedProjectId = urlProjectId;
            localStorage.setItem('selectedProject', urlProjectId);
        } else {
            resolvedProjectId = lsProjectId;
        }

        // ---------- CONFIG ACCESSORS ----------
        function getSoftwareConfig(id) { return FIREBASE_CONFIGS[id] || null; }

        function getProjectsForSoftware(id) {
            var s = getSoftwareConfig(id);
            return s ? (s.projects || null) : null;
        }
        function getProjectConfig(swId, prj) {
            var sw = getSoftwareConfig(swId);
            return sw && sw.projects ? (sw.projects[prj] || null) : null;
        }

        function getBusinessDetailsForProject(swId, prj) {
            var pc = getProjectConfig(swId, prj);
            var sc = getSoftwareConfig(swId);
            if (pc) {
                return {
                    businessName: pc.businessName || (sc && sc.businessName) || DEFAULT_BUSINESS.businessName,
                    shortName:    pc.shortName    || (sc && sc.shortName)    || DEFAULT_BUSINESS.shortName,
                    logo:         pc.logo         || (sc && sc.logo)         || DEFAULT_BUSINESS.logo,
                    address:      pc.address      || (sc && sc.address)      || DEFAULT_BUSINESS.address,
                    email:        pc.email        || (sc && sc.email)        || DEFAULT_BUSINESS.email,
                    phone:        pc.phone        || (sc && sc.phone)        || DEFAULT_BUSINESS.phone,
                    projectName:  pc.projectName  || prj,
                    projectShortName: pc.shortName || prj
                };
            }
            if (sc) {
                return {
                    businessName: sc.businessName || DEFAULT_BUSINESS.businessName,
                    shortName:    sc.shortName    || DEFAULT_BUSINESS.shortName,
                    logo:         sc.logo         || DEFAULT_BUSINESS.logo,
                    address:      sc.address      || DEFAULT_BUSINESS.address,
                    email:        sc.email        || DEFAULT_BUSINESS.email,
                    phone:        sc.phone        || DEFAULT_BUSINESS.phone,
                    projectName:  prj || 'Unknown',
                    projectShortName: prj || 'Unknown'
                };
            }
            return Object.assign({}, DEFAULT_BUSINESS);
        }

        function getBusinessDetailsForSoftware(swId) {
            var s = getSoftwareConfig(swId);
            if (s) {
                return {
                    businessName: s.businessName || DEFAULT_BUSINESS.businessName,
                    shortName:    s.shortName    || DEFAULT_BUSINESS.shortName,
                    logo:         s.logo         || DEFAULT_BUSINESS.logo,
                    address:      s.address      || DEFAULT_BUSINESS.address,
                    email:        s.email        || DEFAULT_BUSINESS.email,
                    phone:        s.phone        || DEFAULT_BUSINESS.phone
                };
            }
            return Object.assign({}, DEFAULT_BUSINESS);
        }

        // ---------- SELECTED IDS ----------
        function getSelectedSoftwareId() {
            if (cfgSoftwareId && effectiveAllowSoftwareChange === false) return cfgSoftwareId;
            return localStorage.getItem('selectedSoftwareId') || null;
        }
        function setSelectedSoftwareId(id) {
            if (cfgSoftwareId && effectiveAllowSoftwareChange === false) {
                localStorage.setItem('selectedSoftwareId', cfgSoftwareId);
                return;
            }
            localStorage.setItem('selectedSoftwareId', id);
        }
        function getSelectedProject() {
            if (cfgProjectId && effectiveAllowProjectChange === false) return cfgProjectId;
            return localStorage.getItem('selectedProject') || null;
        }
        function setSelectedProject(prj) {
            if (cfgProjectId && effectiveAllowProjectChange === false) {
                localStorage.setItem('selectedProject', cfgProjectId);
                return;
            }
            localStorage.setItem('selectedProject', prj);
        }

        function getCurrentBusinessDetails() {
            var saved = localStorage.getItem('businessDetails');
            if (saved) { try { return JSON.parse(saved); } catch (e) {} }
            var sw  = getSelectedSoftwareId();
            var prj = getSelectedProject();
            var details;
            if (sw && prj)  details = getBusinessDetailsForProject(sw, prj);
            else if (sw)    details = getBusinessDetailsForSoftware(sw);
            else            details = Object.assign({}, DEFAULT_BUSINESS);
            localStorage.setItem('businessDetails', JSON.stringify(details));
            return details;
        }

        function saveCurrentBusinessDetails(sw, prj) {
            var d;
            if (sw && prj)  d = getBusinessDetailsForProject(sw, prj);
            else if (sw)    d = getBusinessDetailsForSoftware(sw);
            else            d = Object.assign({}, DEFAULT_BUSINESS);
            localStorage.setItem('businessDetails', JSON.stringify(d));
            return d;
        }

        function getCurrentFirebaseConfig() {
            var sw  = getSelectedSoftwareId();
            var prj = getSelectedProject();
            if (!sw || !prj) return null;
            return getProjectConfig(sw, prj);
        }

        // ------------------------------------------------------------
        // WRITE-RESILIENCY (v1 — patch every call, proven working)
        // ------------------------------------------------------------
        //
        // Firestore's enablePersistence() queues offline writes but
        // keeps the returned promise PENDING until the server ACKs.
        // So an awaited `docRef.update()` hangs forever offline and
        // the caller's spinner never stops.
        //
        // The fix: intercept every db.collection() call, and every
        // .doc() it returns, and wrap set / update / delete / add
        // in a Promise.race against a 1500 ms timer. Whichever
        // settles first wins for the caller. The real Firestore
        // promise stays alive in the background; when connectivity
        // returns, the SDK flushes the queued write.
        //
        // Firestore returns a FRESH ref object on every call, so we
        // patch every call fresh. No dedup needed — the wrapper
        // captures the SDK's original method which is never touched.
        // ------------------------------------------------------------
        function applyOfflineWriteResiliency(db) {
            if (!db || db._isOfflinePatched) return;

            function wrapDocRef(docRef) {
                if (!docRef) return docRef;

                ['set', 'update', 'delete'].forEach(function (method) {
                    var original = docRef[method];
                    if (typeof original !== 'function') return;

                    docRef[method] = function () {
                        var args = arguments;
                        var real;
                        try {
                            real = original.apply(docRef, args);
                        } catch (e) {
                            return Promise.reject(e);
                        }
                        return Promise.race([
                            Promise.resolve(real).catch(function () { return null; }),
                            new Promise(function (resolve) { setTimeout(resolve, 1500); })
                        ]);
                    };
                });

                return docRef;
            }

            function wrapColRef(colRef) {
                if (!colRef) return colRef;

                var originalDoc = colRef.doc.bind(colRef);
                var originalAdd = colRef.add.bind(colRef);

                colRef.doc = function (docPath) {
                    return wrapDocRef(originalDoc(docPath));
                };

                colRef.add = function (data) {
                    var real;
                    try {
                        real = originalAdd(data);
                    } catch (e) {
                        return Promise.reject(e);
                    }
                    return Promise.race([
                        Promise.resolve(real).catch(function () { return null; }),
                        new Promise(function (resolve) { setTimeout(resolve, 1500); })
                    ]);
                };

                return colRef;
            }

            var originalCollection = db.collection.bind(db);
            db.collection = function (path) {
                return wrapColRef(originalCollection(path));
            };

            if (typeof db.doc === 'function') {
                var originalDbDoc = db.doc.bind(db);
                db.doc = function (path) {
                    return wrapDocRef(originalDbDoc(path));
                };
            }

            Object.defineProperty(db, '_isOfflinePatched', { value: true, writable: false });
            console.log('[Firestore] ✅ Offline write resiliency applied.');
        }

        // ------------------------------------------------------------
        // OFFLINE INDICATOR PILL
        // ------------------------------------------------------------
        function initSyncUI(db) {
            var currentPage = window.location.pathname.split('/').pop().toLowerCase() || 'index.html';
            var excludePages = ['dashboard-menu.html', 'login.html', 'index.html'];
            if (excludePages.indexOf(currentPage) !== -1) return;

            if (document.getElementById('sync-status-pill')) return;

            var style = document.createElement('style');
            style.textContent = `
                #sync-status-pill {
                    position: fixed; top: 12px; left: 12px;
                    background: #ef4444; color: white;
                    padding: 4px 10px; border-radius: 20px;
                    display: flex; align-items: center; gap: 6px;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    font-size: 11px; font-weight: 700;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
                    z-index: 2147483647;
                    transform: translateY(-150%);
                    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    cursor: default; pointer-events: none;
                }
                #sync-status-pill.visible { transform: translateY(0); }
            `;
            document.head.appendChild(style);

            var pill = document.createElement('div');
            pill.id = 'sync-status-pill';
            pill.innerHTML = `<i class="fas fa-wifi"></i><span>Offline</span>`;
            document.body.appendChild(pill);

            function updateStatus() {
                if (navigator.onLine) pill.classList.remove('visible');
                else pill.classList.add('visible');
            }

            window.addEventListener('online', updateStatus);
            window.addEventListener('offline', updateStatus);
            updateStatus();
            console.log('[Firestore] ✅ Offline indicator initialized.');
        }

        function initializeFirebaseForProject(softwareId, project) {
            var sw  = softwareId || getSelectedSoftwareId();
            var prj = project   || getSelectedProject();
            if (!sw || !prj) return null;
            var config = getProjectConfig(sw, prj);
            if (!config) return null;

            try {
                if (firebase.apps.length > 0) {
                    var existing = firebase.app();
                    var opts = existing.options || {};
                    if (opts.apiKey !== config.apiKey || opts.projectId !== config.projectId) {
                        try { existing.delete(); } catch (e) {}
                    } else {
                        var dbExisting = firebase.firestore();
                        dbExisting.settings({
                            cacheSizeBytes: firebase.firestore.CACHE_SIZE_UNLIMITED
                        });
                        dbExisting.enablePersistence({ synchronizeTabs: true })
                            .catch(function (err) {
                                console.warn('[Firestore] Persistence warning:', err.code);
                            });
                        applyOfflineWriteResiliency(dbExisting);
                        initSyncUI(dbExisting);
                        return {
                            app: existing,
                            auth: firebase.auth(),
                            db: dbExisting
                        };
                    }
                }

                var app  = firebase.initializeApp(config);
                var auth = firebase.auth();
                var db   = firebase.firestore();

                db.settings({
                    cacheSizeBytes: firebase.firestore.CACHE_SIZE_UNLIMITED
                });
                db.enablePersistence({ synchronizeTabs: true })
                    .catch(function (err) {
                        console.warn('[Firestore] Persistence warning:', err.code);
                    });

                applyOfflineWriteResiliency(db);
                initSyncUI(db);

                return { app: app, auth: auth, db: db };
            } catch (e) {
                console.error('[Firebase] Initialization error:', e);
                try {
                    var firstSw  = Object.keys(FIREBASE_CONFIGS)[0];
                    var firstPrj = Object.keys(FIREBASE_CONFIGS[firstSw].projects)[0];
                    var fallback = FIREBASE_CONFIGS[firstSw].projects[firstPrj];
                    var a2 = firebase.initializeApp(fallback);
                    var db2 = firebase.firestore();
                    db2.settings({ cacheSizeBytes: firebase.firestore.CACHE_SIZE_UNLIMITED });
                    db2.enablePersistence({ synchronizeTabs: true }).catch(function(){});
                    applyOfflineWriteResiliency(db2);
                    initSyncUI(db2);
                    return { app: a2, auth: firebase.auth(), db: db2 };
                } catch (e2) {
                    console.error('[Firebase] Fallback failed:', e2);
                    return null;
                }
            }
        }

        var initResult = initializeFirebaseForProject();
        var auth = initResult ? initResult.auth : null;
        var db   = initResult ? initResult.db   : null;

        // ------------------------------------------------------------
        // AUTH GUARD
        // ------------------------------------------------------------
        var guardBusy  = false;
        var guardShown = false;

        var ADMIN_ROLES = (function () {
            var list = (cfg.authGuardAdminRoles && Array.isArray(cfg.authGuardAdminRoles))
                ? cfg.authGuardAdminRoles
                : ['admin', 'project manager'];
            var out = [];
            for (var i = 0; i < list.length; i++) {
                var r = String(list[i] || '').trim().toLowerCase();
                if (r) out.push(r);
            }
            return out;
        })();

        function isAdminRole(role) {
            var r = String(role || '').trim().toLowerCase();
            if (!r) return false;
            return ADMIN_ROLES.indexOf(r) !== -1;
        }

        function showAuthGuardOverlay(title, message, isUpdate, onConfirm) {
            if (guardShown) return;
            guardShown = true;

            var existing = document.getElementById('__auth_guard_overlay__');
            if (existing) existing.remove();

            var overlay = document.createElement('div');
            overlay.id = '__auth_guard_overlay__';
            overlay.setAttribute('style', [
                'position:fixed', 'inset:0', 'z-index:2147483647',
                'background:rgba(15,23,42,0.65)',
                'backdrop-filter:blur(8px)', '-webkit-backdrop-filter:blur(8px)',
                'display:flex', 'align-items:center', 'justify-content:center',
                'padding:20px',
                'font-family:"Segoe UI",Tahoma,Geneva,Verdana,sans-serif'
            ].join(';'));

            var actionsHTML = isUpdate
                ? '<button id="__ag_update_btn" style="background:#f39c12;color:#fff;border:none;padding:12px 24px;border-radius:8px;font-weight:700;font-size:0.9rem;cursor:pointer;width:100%;">Continue</button>'
                : '<div style="font-size:0.78rem;color:#95a5a6;">Signing you out…</div>';

            overlay.innerHTML =
                '<div style="background:#ffffff;color:#1a202c;border-radius:18px;max-width:460px;width:100%;padding:36px 30px 30px;' +
                    'box-shadow:0 40px 120px -20px rgba(231,76,60,0.45),0 20px 60px rgba(0,0,0,0.25);' +
                    'border-top:6px solid ' + (isUpdate ? '#f39c12' : '#e74c3c') + ';' +
                    'text-align:center;position:relative;overflow:hidden;">' +
                    '<button id="__ag_close_btn" type="button" aria-label="Close" title="Close" ' +
                        'style="position:absolute;top:12px;right:14px;border:0;background:transparent;color:#718096;' +
                        'font-size:1.6rem;line-height:1;cursor:pointer;padding:4px 8px;">&times;</button>' +
                    '<div style="width:88px;height:88px;margin:0 auto 20px;border-radius:50%;' +
                        'background:' + (isUpdate
                            ? 'linear-gradient(135deg,#f39c12,#d68910)'
                            : 'linear-gradient(135deg,#e74c3c,#c0392b)') + ';' +
                        'display:flex;align-items:center;justify-content:center;color:#fff;font-size:2.2rem;' +
                        'box-shadow:0 15px 40px rgba(0,0,0,0.15);">⚠</div>' +
                    '<h2 style="margin:0 0 10px;font-size:1.35rem;font-weight:800;color:#1a202c;">' +
                        String(title || 'Access Denied') +
                    '</h2>' +
                    '<p style="margin:0 0 22px;color:#4a5568;font-size:0.92rem;line-height:1.55;">' +
                        String(message || 'You are not authorized to access this project.') +
                    '</p>' +
                    actionsHTML +
                '</div>';

            document.body.appendChild(overlay);

            var closeBtn = document.getElementById('__ag_close_btn');
            if (closeBtn) {
                closeBtn.addEventListener('click', function () {
                    overlay.remove();
                    guardShown = false;
                });
            }

            if (isUpdate && onConfirm) {
                var btn = document.getElementById('__ag_update_btn');
                if (btn) {
                    btn.addEventListener('click', function () {
                        btn.disabled = true;
                        btn.innerHTML = 'Updating...';
                        onConfirm();
                    });
                }
            }
        }

        async function enforceAuthGuard(user) {
            if (!user || guardBusy || !cfg.enforceAuthGuard) return;
            guardBusy = true;

            try {
                if (!window.DB) { guardBusy = false; return; }

                var selectedProject = getSelectedProject();
                var authData = {};
                try { authData = JSON.parse(localStorage.getItem('authData') || '{}'); } catch (e) {}
                var selectedSection = authData.section || null;

                var snap;
                try {
                    snap = await window.DB.getUser(user.uid).get();
                } catch (readErr) {
                    guardBusy = false;
                    return;
                }

                if (!snap.exists) {
                    showAuthGuardOverlay('Account Not Found',
                        'Your account record could not be found. Please contact your administrator.');
                    
                    return;
                }

                var data   = snap.data() || {};
                var role   = (data.role || 'user').toString().trim().toLowerCase();
                var status = (data.status || 'active').toString().toLowerCase();

                if (status !== 'active') {
                    showAuthGuardOverlay(
                        'Account ' + status.charAt(0).toUpperCase() + status.slice(1),
                        'Your account is currently <strong>' + status + '</strong>. Please contact your administrator.'
                    );
                    await signOutAndMaybeRedirect();
                    return;
                }

                if (isAdminRole(role)) {
                    guardBusy = false;
                    return;
                }

                var userProject  = data.project || data.branch || null;
                var userSection  = data.selectedSection || null;
                var projectMismatch = (selectedProject && userProject && userProject !== selectedProject);
                var sectionMismatch = (selectedSection && userSection && userSection !== selectedSection);

                if (projectMismatch || sectionMismatch) {
                    var title         = projectMismatch ? 'Wrong Project' : 'Wrong Section';
                    var targetProject = userProject  || selectedProject;
                    var targetSection = userSection  || 'section1';
                    var msg = '';
                    if (projectMismatch) {
                        msg = 'Your account is assigned to <strong>' + targetProject +
                              '</strong>, but this page is set to <strong>' + selectedProject + '</strong>.';
                    } else {
                        msg = 'Your account is set to section <strong>' + targetSection +
                              '</strong>, but you are logging in to <strong>' + selectedSection + '</strong>.';
                    }

                    showAuthGuardOverlay(title, msg, true, function () {
                        var cur = {};
                        try { cur = JSON.parse(localStorage.getItem('authData') || '{}'); } catch (e) {}
                        cur.section = targetSection;
                        cur.project = targetProject;
                        localStorage.setItem('authData', JSON.stringify(cur));
                        if (targetProject) localStorage.setItem('selectedProject', targetProject);
                        window.location.reload();
                    });
                    return;
                }
            } catch (e) {
                console.warn('[AuthGuard] Unexpected error:', e && e.message);
            } finally {
                guardBusy = false;
            }
        }

        async function signOutAndMaybeRedirect() {
            try {
                try { localStorage.removeItem('authData'); } catch (e) {}
                if (auth && auth.currentUser) await auth.signOut();
            } catch (e) {
                console.warn('[AuthGuard] signOut error:', e && e.message);
            }
            var redirect = cfg.authGuardRedirect;
            if (redirect) setTimeout(function () { window.location.href = redirect; }, 2500);
        }

        if (auth) {
            auth.onAuthStateChanged(function (user) {
                if (!user) return;
                var tries = 0;
                var iv = setInterval(function () {
                    tries++;
                    if (window.DB || tries > 100) {
                        clearInterval(iv);
                        if (window.DB) setTimeout(function () { enforceAuthGuard(user); }, 100);
                    }
                }, 100);
            });
        }
        window.enforceAuthGuard = enforceAuthGuard;

        // ------------------------------------------------------------
        // NAMESPACE BUILDER
        // ------------------------------------------------------------
        function buildNamespace(firestore) {
            var dbPathsConfig = (window.DB_PATHS && window.DB_PATHS.CONFIG) || { useSoftwarePath: false };
            var paths = (window.DB_PATHS && window.DB_PATHS.paths) || {};

            function getAuthContext() {
                try {
                    var authData = {};
                    try { authData = JSON.parse(localStorage.getItem('authData') || '{}'); } catch (e) {}

                    var rawSoftwareId = authData.softwareId || null;
                    if (!rawSoftwareId) {
                        try { rawSoftwareId = localStorage.getItem('selectedSoftwareId'); } catch (e) {}
                    }
                    var safeSoftwareId = rawSoftwareId ? String(rawSoftwareId).replace(/\//g, '-') : null;

                    var section = authData.section || null;
                    if (!section) {
                        try { section = localStorage.getItem('selectedSection'); } catch (e) {}
                    }
                    if (!section) section = 'section1';

                    return { softwareId: safeSoftwareId, section: section };
                } catch (e) {
                    return { softwareId: null, section: 'section1' };
                }
            }

            function getBaseSoftwareRef() {
                var c = getAuthContext();
                if (dbPathsConfig.useSoftwarePath) {
                    if (!c.softwareId) {
                        console.warn('[DBPaths] Missing softwareId in authData/localStorage.');
                        return null;
                    }
                    return firestore.collection('softwares').doc(c.softwareId);
                }
                return firestore;
            }

            function getBaseDatabaseRef() {
                var c = getAuthContext();
                if (!dbPathsConfig.useSoftwarePath) return firestore;
                if (!c.softwareId) {
                    console.warn('[DBPaths] Missing softwareId for database1 anchor.');
                    return null;
                }
                return firestore
                    .collection('softwares').doc(c.softwareId)
                    .collection('sections').doc(c.section)
                    .collection('database1');
            }

            var resolved = {};
            var ctx = getAuthContext();

            resolved['__database1__'] = {
                kind: 'collection',
                build: function () {
                    var ref = getBaseDatabaseRef();
                    if (!ref) {
                        throw new Error('[DBPaths] __database1__ unavailable: no softwareId/section context.');
                    }
                    return ref;
                }
            };

            var DB = {
                _firestore: firestore,
                _paths: paths,
                _resolved: resolved,
                _context: getAuthContext,
                serverTimestamp: function () { return firebase.firestore.FieldValue.serverTimestamp(); },
                increment:      function (n) { return firebase.firestore.FieldValue.increment(n); },
                arrayUnion:     function (v) { return firebase.firestore.FieldValue.arrayUnion(v); },
                arrayRemove:    function (v) { return firebase.firestore.FieldValue.arrayRemove(v); },
                deleteField:    function () { return firebase.firestore.FieldValue.delete(); }
            };

            var maxPasses = Object.keys(paths).length + 4;
            var pass = 0;
            while (pass++ < maxPasses) {
                var progressed = false;

                Object.keys(paths).forEach(function (key) {
                    if (resolved[key]) return;
                    var spec = paths[key];
                    if (!spec || !spec.type) return;

                    if (spec.type === 'collection') {
                        if (!spec.name) return;
                        resolved[key] = {
                            kind: 'collection',
                            build: (function (specName, target) {
                                return function () {
                                    var base = (target === 'database')
                                        ? getBaseDatabaseRef()
                                        : getBaseSoftwareRef();
                                    if (!base) {
                                        throw new Error('[DBPaths] Missing context for collection "' + specName + '".');
                                    }
                                    return base.collection(specName);
                                };
                            })(spec.name, spec.target)
                        };
                        progressed = true;
                        return;
                    }

                    if (spec.type === 'doc' || spec.type === 'subdoc') {
                        if (!spec.parent) return;
                        var pCol = resolved[spec.parent];
                        if (!pCol || pCol.kind !== 'collection') return;

                        var fixedId = spec.fixedId || null;
                        resolved[key] = {
                            kind: 'doc',
                            build: (function (parentKey, fid, k) {
                                if (fid) {
                                    return function () {
                                        return resolved[parentKey].build().doc(fid);
                                    };
                                }
                                return function (id) {
                                    if (!id) throw new Error('[DBPaths] ' + k + ' requires a document id.');
                                    return resolved[parentKey].build().doc(String(id));
                                };
                            })(spec.parent, fixedId, key)
                        };
                        progressed = true;
                        return;
                    }

                    if (spec.type === 'subcol') {
                        if (!spec.parent || !spec.name) return;
                        var pDoc = resolved[spec.parent];
                        if (!pDoc || pDoc.kind !== 'doc') return;

                        resolved[key] = {
                            kind: 'collection',
                            build: (function (parentKey, subName) {
                                return function () {
                                    return resolved[parentKey].build().collection(subName);
                                };
                            })(spec.parent, spec.name)
                        };
                        progressed = true;
                        return;
                    }
                });

                if (!progressed) break;
            }

            var unresolved = Object.keys(paths).filter(function (k) {
                return k !== '__database1__' && !resolved[k];
            });
            if (unresolved.length) {
                console.warn('[DBPaths] ⚠️ Unresolved paths:', unresolved);
            }

            Object.keys(resolved).forEach(function (key) {
                if (key === '__database1__') return;
                var spec   = paths[key] || {};
                var getter = spec.getter || ('get' + key.charAt(0).toUpperCase() + key.slice(1));
                DB[getter] = function () {
                    return resolved[key].build.apply(null, arguments);
                };
            });

            DB.getDatabase1 = function () {
                return resolved['__database1__'].build();
            };

            return DB;
        }

        if (!db) {
            console.error('[DB] Firestore unavailable — window.DB will be null.');
            window.DB = null;
        } else {
            window.DB = buildNamespace(db);
            window.DB.forFirestore = function (otherDb) {
                if (!otherDb) throw new Error('[DBPaths] forFirestore: no Firestore supplied');
                return buildNamespace(otherDb);
            };
            console.log('[DBPaths] ✅ Installed. Context:', window.DB._context());
        }

        // ------------------------------------------------------------
        // GLOBALS
        // ------------------------------------------------------------
        window.firebaseAuth = auth;
        window.firebaseDb   = db;
        window.auth = auth;
        window.db   = db;

        window.FIREBASE_CONFIGS = FIREBASE_CONFIGS;
        window.DEFAULT_BUSINESS = DEFAULT_BUSINESS;
        window.POWERSOFT_LOGO   = POWERSOFT_LOGO;
        window.dbjsConfig = cfg;

        window.getSoftwareConfig = getSoftwareConfig;
        window.getProjectsForSoftware = getProjectsForSoftware;
        window.getProjectConfig = getProjectConfig;
        window.getBusinessDetailsForProject = getBusinessDetailsForProject;
        window.getBusinessDetailsForSoftware = getBusinessDetailsForSoftware;
        window.getCurrentBusinessDetails = getCurrentBusinessDetails;
        window.saveCurrentBusinessDetails = saveCurrentBusinessDetails;

        window.getAllSoftwareIds = function () {
            return Object.keys(FIREBASE_CONFIGS);
        };
        window.getAllProjectsForSoftware = function (softwareId) {
            var c = getSoftwareConfig(softwareId);
            return c ? Object.keys(c.projects || {}) : [];
        };
        window.getProjectDisplayName = function (softwareId, projectKey) {
            var d = getBusinessDetailsForProject(softwareId, projectKey);
            return d.projectName || d.businessName || projectKey;
        };
        window.getProjectShortName = function (softwareId, projectKey) {
            var d = getBusinessDetailsForProject(softwareId, projectKey);
            return d.projectShortName || d.shortName || projectKey;
        };

        window.setSelectedSoftwareId = setSelectedSoftwareId;
        window.setSelectedProject = setSelectedProject;
        window.getSelectedSoftwareId = getSelectedSoftwareId;
        window.getSelectedProject = getSelectedProject;
        window.initializeFirebaseForProject = initializeFirebaseForProject;
        window.getCurrentFirebaseConfig = getCurrentFirebaseConfig;

        window.getBranchesForSoftware      = getProjectsForSoftware;
        window.getBranchConfig             = getProjectConfig;
        window.getBusinessDetailsForBranch = getBusinessDetailsForProject;
        window.getAllBranchesForSoftware   = window.getAllProjectsForSoftware;
        window.getBranchDisplayName        = window.getProjectDisplayName;
        window.getBranchShortName          = window.getProjectShortName;
        window.setSelectedBranch           = setSelectedProject;
        window.getSelectedBranch           = getSelectedProject;
        window.initializeFirebaseForBranch = initializeFirebaseForProject;
    }
})();
