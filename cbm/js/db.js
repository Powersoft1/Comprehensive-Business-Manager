// ============================================================
// db.js — Firebase bootstrap & business-config loader
// ------------------------------------------------------------
// Edit `dbjsConfig` below per website.
// Firebase configs live in the external js/configs.js file,
// which db.js injects automatically.
//
// URL PARAMETERS (all optional):
//   ?softwareId=<id>            override software
//   ?project=<key>              override project
//   ?change=true|false          allow/disallow localStorage overrides
//
//   Examples:
//     page.html?softwareId=WAP/PCP/23002
//     page.html?softwareId=WAP/PCP/23002&project=Main
//     page.html?softwareId=WAP/PCP/23002&project=Main&change=true
//     page.html?project=Main
//     page.html?change=false
//
// PRIORITY for each field independently:
//   1. dbjsConfig value (if set) — URL is SKIPPED for that field
//      └ if corresponding allow...Change === false → LOCKED
//   2. URL parameter (used ONLY when dbjsConfig value is null)
//   3. localStorage
//   4. null → DEFAULT_BUSINESS
// ============================================================

// ============================================================
// SITE-LEVEL CONFIG — edit per website
// ------------------------------------------------------------
//   softwareId          : if set, db.js uses it and IGNORES the
//                         URL softwareId for this site.
//                         if null → URL / localStorage are used.
//   projectId           : if set, db.js uses it and IGNORES the
//                         URL project for this site.
//                         if null → URL / localStorage are used.
//   allowSoftwareChange : false → softwareId LOCKED.
//                         true  → softwareId default, but localStorage
//                                 can still override.
//   allowProjectChange  : false → projectId LOCKED.
//                         true  → projectId default, but localStorage
//                                 can still override.
//
//   enforceAuthGuard    : true  → on every auth state change, verify
//                                 the user doc:
//                                   • must exist
//                                   • status must be 'active'
//                                   • user.project must match the
//                                     currently selected project
//                                   • UNLESS role is in authGuardAdminRoles
//                                 If any check fails → show error,
//                                 sign out, and (optionally) redirect.
//                         false → skip the guard entirely.
//   authGuardRedirect   : page to redirect to after logout when the
//                         guard fails (default: 'login.html').
//                         Set to null to stay on the current page.
//   authGuardAdminRoles : roles that BYPASS the project-match check.
//                         They still must exist and be 'active'.
//                         Matched case-insensitively.
// ============================================================
var dbjsConfig = {
    softwareId: 'POWERSOFT/CBM/DEV',           // e.g. 'POWERSOFT/PCP/DEV'  |  null
    projectId:  null,           // e.g. 'development1'       |  null
    allowSoftwareChange: true,  // false → LOCKED, true → default (localStorage can override)
    allowProjectChange:  true,   // false → LOCKED, true → default (localStorage can override)

    // ----- AUTH GUARD -----
    enforceAuthGuard: true,
    authGuardRedirect: 'login.html',
    authGuardAdminRoles: ['admin', 'project manager']
};

// ============================================================
// DB.JS INTERNALS
// ============================================================
(function () {
    'use strict';

    // ============================================================
    // 1) INJECT js/configs.js (once)
    // ============================================================
    var CONFIGS_SRC = 'js/configs.js';

    var alreadyLoaded =
        typeof window.FIREBASE_CONFIGS !== 'undefined' &&
        typeof window.DEFAULT_BUSINESS !== 'undefined';

    if (!alreadyLoaded && !document.querySelector('script[data-configs-src]')) {
        var s = document.createElement('script');
        s.src = CONFIGS_SRC;
        s.async = false;
        s.setAttribute('data-configs-src', '1');
        var head = document.head || document.getElementsByTagName('head')[0];
        (head || document.body || document.documentElement).appendChild(s);
    }

    // ============================================================
    // 2) WAIT for configs.js to expose its globals
    // ============================================================
    function bootDatabase() {
        if (typeof window.FIREBASE_CONFIGS === 'undefined' ||
            typeof window.DEFAULT_BUSINESS === 'undefined') {
            setTimeout(bootDatabase, 50);
            return;
        }

        var FIREBASE_CONFIGS = window.FIREBASE_CONFIGS;
        var DEFAULT_BUSINESS = window.DEFAULT_BUSINESS;
        var POWERSOFT_LOGO   = window.POWERSOFT_LOGO || "";

        // ========================================================
        // 3) SOFTWARE / PROJECT RESOLUTION
        // --------------------------------------------------------
        // Rules (per field independently):
        //   1. dbjsConfig value set  → USE IT.
        //      • if corresponding allow...Change === false
        //          → LOCKED (overwrite localStorage, ignore URL)
        //      • if allow...Change === true
        //          → DEFAULT (localStorage can override, ignore URL)
        //      URL is SKIPPED whenever dbjsConfig value is set.
        //   2. dbjsConfig value null → URL wins (if present),
        //      otherwise localStorage.
        // ========================================================
        var cfg                 = window.dbjsConfig || dbjsConfig || {};
        var cfgSoftwareId       = cfg.softwareId || null;
        var cfgProjectId        = cfg.projectId  || null;
        var allowSoftwareChange = cfg.allowSoftwareChange !== false;
        var allowProjectChange  = cfg.allowProjectChange  !== false;

        // ---------- Read URL parameters ----------
        function readUrlParam(name) {
            try {
                var search = (window.location.search || '');
                if (search) {
                    var q = search.charAt(0) === '?' ? search.substring(1) : search;
                    var parts = q.split('&');
                    for (var i = 0; i < parts.length; i++) {
                        var p = parts[i];
                        if (!p) continue;
                        var eq = p.indexOf('=');
                        var k, v;
                        if (eq === -1) { k = decodeURIComponent(p); v = ''; }
                        else {
                            k = decodeURIComponent(p.substring(0, eq));
                            v = decodeURIComponent(p.substring(eq + 1));
                        }
                        if (k.toLowerCase() === name.toLowerCase()) return v;
                    }
                }
            } catch (e) {}
            try {
                if (typeof URLSearchParams !== 'undefined') {
                    var sp = new URLSearchParams(window.location.search);
                    return sp.get(name);
                }
            } catch (e) {}
            return null;
        }

        var urlSoftwareId = readUrlParam('softwareId');
        var urlProjectId  = readUrlParam('project');
        var urlChange     = readUrlParam('change');

        var urlChangeBool = null;
        if (urlChange !== null) {
            var lc = String(urlChange).trim().toLowerCase();
            if (lc === 'true'  || lc === '1' || lc === 'yes') urlChangeBool = true;
            else if (lc === 'false' || lc === '0' || lc === 'no') urlChangeBool = false;
        }

        // ---------- Effective allow flags ----------
        var softwareLocked = !!(cfgSoftwareId && cfg.allowSoftwareChange === false);
        var projectLocked  = !!(cfgProjectId  && cfg.allowProjectChange  === false);

        var effectiveAllowSoftwareChange;
        if (softwareLocked) {
            effectiveAllowSoftwareChange = false;
        } else if (urlChangeBool !== null) {
            effectiveAllowSoftwareChange = urlChangeBool;
        } else {
            effectiveAllowSoftwareChange = allowSoftwareChange;
        }

        var effectiveAllowProjectChange;
        if (projectLocked) {
            effectiveAllowProjectChange = false;
        } else if (urlChangeBool !== null) {
            effectiveAllowProjectChange = urlChangeBool;
        } else {
            effectiveAllowProjectChange = allowProjectChange;
        }

        // ---------- Resolve softwareId ----------
        var lsSoftwareId = localStorage.getItem('selectedSoftwareId') || null;
        var resolvedSoftwareId;

        if (cfgSoftwareId) {
            if (softwareLocked) {
                resolvedSoftwareId = cfgSoftwareId;
                if (lsSoftwareId !== cfgSoftwareId) {
                    localStorage.setItem('selectedSoftwareId', cfgSoftwareId);
                }
            } else {
                resolvedSoftwareId = lsSoftwareId || cfgSoftwareId;
                if (!lsSoftwareId) {
                    localStorage.setItem('selectedSoftwareId', cfgSoftwareId);
                }
            }
        } else if (urlSoftwareId) {
            resolvedSoftwareId = urlSoftwareId;
            localStorage.setItem('selectedSoftwareId', urlSoftwareId);
        } else {
            resolvedSoftwareId = lsSoftwareId;
        }

        // ---------- Resolve projectId ----------
        var lsProjectId = localStorage.getItem('selectedProject') || null;
        var resolvedProjectId;

        if (cfgProjectId) {
            if (projectLocked) {
                resolvedProjectId = cfgProjectId;
                if (lsProjectId !== cfgProjectId) {
                    localStorage.setItem('selectedProject', cfgProjectId);
                }
            } else {
                resolvedProjectId = lsProjectId || cfgProjectId;
                if (!lsProjectId) {
                    localStorage.setItem('selectedProject', cfgProjectId);
                }
            }
        } else if (urlProjectId) {
            resolvedProjectId = urlProjectId;
            localStorage.setItem('selectedProject', urlProjectId);
        } else {
            resolvedProjectId = lsProjectId;
        }

        // ========================================================
        // 4) CORE LOOKUP FUNCTIONS
        // ========================================================
        function getSoftwareConfig(softwareId) {
            return FIREBASE_CONFIGS[softwareId] || null;
        }

        function getProjectsForSoftware(softwareId) {
            var config = getSoftwareConfig(softwareId);
            return config ? config.projects : null;
        }

        function getProjectConfig(softwareId, projectName) {
            var software = getSoftwareConfig(softwareId);
            if (!software) return null;
            return software.projects ? software.projects[projectName] : null;
        }

        // ========================================================
        // 5) BUSINESS DETAILS
        // ========================================================
        function getBusinessDetailsForProject(softwareId, projectName) {
            var projectConfig  = getProjectConfig(softwareId, projectName);
            var softwareConfig = getSoftwareConfig(softwareId);

            if (projectConfig) {
                return {
                    businessName: projectConfig.businessName || (softwareConfig && softwareConfig.businessName) || DEFAULT_BUSINESS.businessName,
                    shortName: projectConfig.shortName || (softwareConfig && softwareConfig.shortName) || DEFAULT_BUSINESS.shortName,
                    logo: projectConfig.logo || (softwareConfig && softwareConfig.logo) || DEFAULT_BUSINESS.logo,
                    address: projectConfig.address || (softwareConfig && softwareConfig.address) || DEFAULT_BUSINESS.address,
                    email: projectConfig.email || (softwareConfig && softwareConfig.email) || DEFAULT_BUSINESS.email,
                    phone: projectConfig.phone || (softwareConfig && softwareConfig.phone) || DEFAULT_BUSINESS.phone,
                    projectName: projectConfig.projectName || projectName,
                    projectShortName: projectConfig.shortName || projectName
                };
            }

            if (softwareConfig) {
                return {
                    businessName: softwareConfig.businessName || DEFAULT_BUSINESS.businessName,
                    shortName: softwareConfig.shortName || DEFAULT_BUSINESS.shortName,
                    logo: softwareConfig.logo || DEFAULT_BUSINESS.logo,
                    address: softwareConfig.address || DEFAULT_BUSINESS.address,
                    email: softwareConfig.email || DEFAULT_BUSINESS.email,
                    phone: softwareConfig.phone || DEFAULT_BUSINESS.phone,
                    projectName: projectName || 'Unknown',
                    projectShortName: projectName || 'Unknown'
                };
            }

            return Object.assign({}, DEFAULT_BUSINESS);
        }

        function getBusinessDetailsForSoftware(softwareId) {
            var config = getSoftwareConfig(softwareId);
            if (config) {
                return {
                    businessName: config.businessName || DEFAULT_BUSINESS.businessName,
                    shortName: config.shortName || DEFAULT_BUSINESS.shortName,
                    logo: config.logo || DEFAULT_BUSINESS.logo,
                    address: config.address || DEFAULT_BUSINESS.address,
                    email: config.email || DEFAULT_BUSINESS.email,
                    phone: config.phone || DEFAULT_BUSINESS.phone
                };
            }
            return Object.assign({}, DEFAULT_BUSINESS);
        }

        // ========================================================
        // 6) STORAGE HELPERS — respect effective locks
        // ========================================================
        function getSelectedSoftwareId() {
            if (cfgSoftwareId && effectiveAllowSoftwareChange === false) return cfgSoftwareId;
            return localStorage.getItem('selectedSoftwareId') || null;
        }

        function setSelectedSoftwareId(softwareId) {
            if (cfgSoftwareId && effectiveAllowSoftwareChange === false) {
                localStorage.setItem('selectedSoftwareId', cfgSoftwareId);
                return;
            }
            localStorage.setItem('selectedSoftwareId', softwareId);
        }

        function getSelectedProject() {
            if (cfgProjectId && effectiveAllowProjectChange === false) return cfgProjectId;
            return localStorage.getItem('selectedProject') || null;
        }

        function setSelectedProject(project) {
            if (cfgProjectId && effectiveAllowProjectChange === false) {
                localStorage.setItem('selectedProject', cfgProjectId);
                return;
            }
            localStorage.setItem('selectedProject', project);
        }

        function getCurrentBusinessDetails() {
            var saved = localStorage.getItem('businessDetails');
            if (saved) {
                try { return JSON.parse(saved); } catch (e) {}
            }

            var softwareId = getSelectedSoftwareId();
            var project    = getSelectedProject();

            if (softwareId && project) {
                var details = getBusinessDetailsForProject(softwareId, project);
                localStorage.setItem('businessDetails', JSON.stringify(details));
                return details;
            }

            if (softwareId) {
                var details2 = getBusinessDetailsForSoftware(softwareId);
                localStorage.setItem('businessDetails', JSON.stringify(details2));
                return details2;
            }

            return Object.assign({}, DEFAULT_BUSINESS);
        }

        function saveCurrentBusinessDetails(softwareId, project) {
            var details;
            if (softwareId && project) {
                details = getBusinessDetailsForProject(softwareId, project);
            } else if (softwareId) {
                details = getBusinessDetailsForSoftware(softwareId);
            } else {
                details = Object.assign({}, DEFAULT_BUSINESS);
            }
            localStorage.setItem('businessDetails', JSON.stringify(details));
            return details;
        }

        // ========================================================
        // 7) FIREBASE INITIALIZATION
        // ========================================================
        function getCurrentFirebaseConfig() {
            var softwareId = getSelectedSoftwareId();
            var project    = getSelectedProject();
            if (!softwareId || !project) return null;
            return getProjectConfig(softwareId, project);
        }

        function initializeFirebaseForProject(softwareId, project) {
            var selectedSoftware = softwareId || getSelectedSoftwareId();
            var selectedProject  = project || getSelectedProject();

            if (!selectedSoftware || !selectedProject) {
                return null;
            }

            var config = getProjectConfig(selectedSoftware, selectedProject);
            if (!config) {
                return null;
            }

            try {
                if (firebase.apps.length > 0) {
                    var currentApp = firebase.app();
                    if (currentApp.name !== '[DEFAULT]') {
                        currentApp.delete();
                    } else {
                        var currentOptions = currentApp.options;
                        if (currentOptions.apiKey !== config.apiKey ||
                            currentOptions.projectId !== config.projectId) {
                            currentApp.delete();
                        }
                    }
                }

                if (firebase.apps.length === 0) {
                    var app = firebase.initializeApp(config);
                    return { app: app, auth: firebase.auth(), db: firebase.firestore() };
                } else {
                    return { app: firebase.app(), auth: firebase.auth(), db: firebase.firestore() };
                }
            } catch (error) {
                try {
                    var firstSoftware = Object.keys(FIREBASE_CONFIGS)[0];
                    var firstProject = Object.keys(FIREBASE_CONFIGS[firstSoftware].projects)[0];
                    var fallbackConfig = FIREBASE_CONFIGS[firstSoftware].projects[firstProject];
                    var app2 = firebase.initializeApp(fallbackConfig);
                    return { app: app2, auth: firebase.auth(), db: firebase.firestore() };
                } catch (fallbackError) {
                    return null;
                }
            }
        }

        // --------------------------------------------------------
        // Initialize Firebase with default configuration
        // --------------------------------------------------------
        var firebaseApp = initializeFirebaseForProject();

        var auth = firebaseApp ? firebaseApp.auth : null;
        var db   = firebaseApp ? firebaseApp.db   : null;

        // ========================================================
        // 7b) AUTH GUARD
        // --------------------------------------------------------
        // On every onAuthStateChanged:
        //   1. If no user → nothing to do (login page handles it).
        //   2. Load users/{uid} from Firestore.
        //   3. Reject if:
        //        • user doc does not exist
        //        • status !== 'active'
        //        • user.project !== selectedProject
        //          — UNLESS the user's role is in cfg.authGuardAdminRoles
        //            (default: ['admin', 'project manager']).
        //   4. On reject → show overlay, sign out, optionally redirect.
        // ========================================================
        var guardBusy = false;
        var guardShown = false;

        // Normalize admin-roles list once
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

        function showAuthGuardOverlay(title, message) {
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

            var card = document.createElement('div');
            card.setAttribute('style', [
                'background:#ffffff', 'color:#1a202c',
                'border-radius:18px', 'max-width:460px', 'width:100%',
                'padding:36px 30px 30px',
                'box-shadow:0 40px 120px -20px rgba(231,76,60,0.45),0 20px 60px rgba(0,0,0,0.25)',
                'border-top:6px solid #e74c3c',
                'text-align:center', 'position:relative', 'overflow:hidden',
                'animation:__ag_pop 0.4s cubic-bezier(0.34,1.56,0.64,1)'
            ].join(';'));

            if (!document.getElementById('__auth_guard_kf__')) {
                var st = document.createElement('style');
                st.id = '__auth_guard_kf__';
                st.textContent =
                    '@keyframes __ag_pop{from{transform:scale(0.85) translateY(20px);opacity:0;}' +
                    'to{transform:scale(1) translateY(0);opacity:1;}}';
                document.head.appendChild(st);
            }

            card.innerHTML =
                '<div style="width:88px;height:88px;margin:0 auto 20px;border-radius:50%;' +
                    'background:linear-gradient(135deg,#e74c3c,#c0392b);display:flex;' +
                    'align-items:center;justify-content:center;color:#fff;font-size:2.2rem;' +
                    'box-shadow:0 15px 40px rgba(231,76,60,0.45);">' +
                    '<i class="fas fa-user-slash" style="font-family:inherit;">⚠</i>' +
                '</div>' +
                '<h2 style="margin:0 0 10px;font-size:1.35rem;font-weight:800;color:#1a202c;">' +
                    String(title || 'Access Denied') +
                '</h2>' +
                '<p style="margin:0 0 22px;color:#4a5568;font-size:0.92rem;line-height:1.55;">' +
                    String(message || 'You are not authorized to access this project.') +
                '</p>' +
                '<div style="font-size:0.78rem;color:#95a5a6;">Signing you out…</div>';

            overlay.appendChild(card);
            document.body.appendChild(overlay);
        }

        async function enforceAuthGuard(user) {
            if (!user) return;                    // not signed in → nothing to guard
            if (guardBusy) return;                // don't run twice simultaneously
            if (!cfg.enforceAuthGuard) return;    // guard disabled in config
            guardBusy = true;

            try {
                var selectedProject  = getSelectedProject();
                var selectedSoftware = getSelectedSoftwareId();

                var database = window.firebaseDb || (firebaseApp && firebaseApp.db);
                if (!database) {
                    console.warn('[AuthGuard] Firestore not available — skipping guard.');
                    guardBusy = false;
                    return;
                }

                var snap;
                try {
                    snap = await database.collection('users').doc(user.uid).get();
                } catch (readErr) {
                    console.warn('[AuthGuard] Could not read user doc:', readErr && readErr.message);
                    guardBusy = false;
                    return;   // don't punish transient read errors
                }

                // ---- Check 1: user doc exists ----
                if (!snap.exists) {
                    showAuthGuardOverlay(
                        'Account Not Found',
                        'Your account record could not be found. Please contact your administrator.'
                    );
                    await signOutAndMaybeRedirect();
                    return;
                }

                var data = snap.data() || {};
                var role = (data.role || 'user').toString().trim().toLowerCase();

                // ---- Check 2: status must be 'active' ----
                var status = (data.status || 'active').toString().toLowerCase();
                if (status !== 'active') {
                    showAuthGuardOverlay(
                        'Account ' + status.charAt(0).toUpperCase() + status.slice(1),
                        'Your account is currently <strong>' + status + '</strong>. ' +
                        'Please contact your administrator to reactivate it.'
                    );
                    await signOutAndMaybeRedirect();
                    return;
                }

                // ---- Check 3: admin roles bypass the project-match check ----
                if (isAdminRole(role)) {
                    console.log('[AuthGuard] ✅ Admin/manager role "' + role +
                                '" — project check bypassed. status="' + status + '"');
                    guardBusy = false;
                    return;
                }

                // ---- Check 4: user's project must match the selected project ----
                // Accept both `project` (current) and `branch` (legacy).
                var userProject = data.project || data.branch || null;

                if (selectedProject && userProject && userProject !== selectedProject) {
                    showAuthGuardOverlay(
                        'Wrong Project',
                        'Your account is assigned to <strong>' + String(userProject) + '</strong>, ' +
                        'but this page is set to <strong>' + String(selectedProject) + '</strong>. ' +
                        'Please log in to the correct project.'
                    );
                    await signOutAndMaybeRedirect();
                    return;
                }

                // All good
                console.log('[AuthGuard] ✅ User OK. status="' + status +
                            '", role="' + role +
                            '", project="' + (userProject || '(none)') + '"');

            } catch (e) {
                console.warn('[AuthGuard] Unexpected error:', e && e.message);
            } finally {
                guardBusy = false;
            }
        }

        async function signOutAndMaybeRedirect() {
            try {
                // Clear local auth data too so the login page doesn't auto-redirect
                try { localStorage.removeItem('authData'); } catch (e) {}

                if (auth && auth.currentUser) {
                    await auth.signOut();
                }
            } catch (e) {
                console.warn('[AuthGuard] signOut error:', e && e.message);
            }

            var redirect = cfg.authGuardRedirect;
            if (redirect) {
                // Small delay so the overlay is visible for a moment
                setTimeout(function () {
                    window.location.href = redirect;
                }, 1800);
            }
        }

        // Wire the guard to onAuthStateChanged (if auth is available)
        if (auth) {
            auth.onAuthStateChanged(function (user) {
                if (!user) return;      // nothing to do when signed out
                setTimeout(function () { enforceAuthGuard(user); }, 0);
            });
        }

        // Also expose manually for pages that want to re-check
        window.enforceAuthGuard = enforceAuthGuard;

        // ========================================================
        // 8) HELPER FUNCTIONS
        // ========================================================
        function getAllSoftwareIds() {
            return Object.keys(FIREBASE_CONFIGS);
        }

        function getAllProjectsForSoftware(softwareId) {
            var config = getSoftwareConfig(softwareId);
            if (!config || !config.projects) return [];
            return Object.keys(config.projects);
        }

        function getProjectDisplayName(softwareId, projectKey) {
            var details = getBusinessDetailsForProject(softwareId, projectKey);
            return details.projectName || details.businessName || projectKey;
        }

        function getProjectShortName(softwareId, projectKey) {
            var details = getBusinessDetailsForProject(softwareId, projectKey);
            return details.projectShortName || details.shortName || projectKey;
        }

        // ========================================================
        // 9) EXPOSE TO GLOBAL
        // ========================================================
        window.firebaseAuth = auth;
        window.firebaseDb = db;

        // Backwards-compat: expose `db` and `auth` as globals too.
        window.db = db;
        window.auth = auth;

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

        window.getAllSoftwareIds = getAllSoftwareIds;
        window.getAllProjectsForSoftware = getAllProjectsForSoftware;
        window.getProjectDisplayName = getProjectDisplayName;
        window.getProjectShortName = getProjectShortName;

        window.setSelectedSoftwareId = setSelectedSoftwareId;
        window.setSelectedProject = setSelectedProject;
        window.getSelectedSoftwareId = getSelectedSoftwareId;
        window.getSelectedProject = getSelectedProject;
        window.initializeFirebaseForProject = initializeFirebaseForProject;
        window.getCurrentFirebaseConfig = getCurrentFirebaseConfig;

        // Backwards-compat aliases (old name → new name)
        window.getBranchesForSoftware      = getProjectsForSoftware;
        window.getBranchConfig             = getProjectConfig;
        window.getBusinessDetailsForBranch = getBusinessDetailsForProject;
        window.getAllBranchesForSoftware   = getAllProjectsForSoftware;
        window.getBranchDisplayName        = getProjectDisplayName;
        window.getBranchShortName          = getProjectShortName;
        window.setSelectedBranch           = setSelectedProject;
        window.getSelectedBranch           = getSelectedProject;
        window.initializeFirebaseForBranch = initializeFirebaseForProject;
    }

    // Start the waiter
    bootDatabase();
})();