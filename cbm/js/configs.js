// ============================================================
// configs.js
// ------------------------------------------------------------
// External configuration file for db.js.
// Exposes:
//   • window.FIREBASE_CONFIGS   → all software + project configs
//   • window.DEFAULT_BUSINESS   → fallback business info
//   • window.POWERSOFT_LOGO     → PowerSoft logo URL
//
// Automatically injected by db.js — no <script> tag required.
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
//                                   • user.selectedSection must match the
//                                     section in localStorage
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
    softwareId: 'WAP/CBM/25013',           // e.g. 'POWERSOFT/PCP/DEV'  |  null
    projectId:  null,           // e.g. 'development1'       |  null
    allowSoftwareChange: true,  // false → LOCKED, true → default (localStorage can override)
    allowProjectChange:  true,   // false → LOCKED, true → default (localStorage can override)

    // ----- AUTH GUARD -----
    enforceAuthGuard: true,
    authGuardRedirect: 'login.html',
    authGuardAdminRoles: ['admin', 'project manager']
};

(function () {
    'use strict';

    // ============================================================
    // FIREBASE CONFIGURATIONS
    // ============================================================
    window.FIREBASE_CONFIGS = {

        'POWERSOFT/CBM/DEV': {
            businessName: "PowerSoft Developers (CBM)",
            shortName: "PowerSoft Dev",
            logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgbSBQA7xl8Brx73qcKRD4Wpxsln1Kbtb_5EOzDBWI2N1WCzE3N0cFJFgRE3R_g93iM2ffZlEKcp9H4TRNpr3iQBoR-y4KR7HTlbO6__UUcWJ5Q9Ru98Sz4AmHfh3ncK_g0bY8Uyor4ViLpQwz3F96amDK_NJFYUYaFcyh9jLluM5OwJiOI2QfiLFpQyBk/s2000/logo9_20_115022.jpeg",
            address: "NO23 PowerSoft Office, Abuja, Nigeria",
            email: "developers@powersoft1.site",
            phone: "08134675678",
            projects: {
                development1: {
                    apiKey: "AIzaSyCii4rTKlCYN6YuZ-wwS_aL1fzRI5rNutY",
                    authDomain: "powersoft-testing-project-1.firebaseapp.com",
                    databaseURL: "https://powersoft-testing-project-1-default-rtdb.firebaseio.com",
                    projectId: "powersoft-testing-project-1",
                    storageBucket: "powersoft-testing-project-1.firebasestorage.app",
                    messagingSenderId: "353454625435",
                    appId: "1:353454625435:web:93f4f525ab7f1085fcec3e",
                    measurementId: "G-2FTSFVZB7L",
                    businessName: "PowerSoft Developers (CBM) Development 1",
                    shortName: "PowerSoft Development 1",
                    logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjcEBOOP0BPBvipJJ3dBQBdDn5FqvUETGR07UA9whjS31Ebg3PYsXnx-0WVyNBKnjMupt3Dgy6kcQW6hsJ6c1r96g7S2ss1JYWwCRNZBbDGnDSddKp68KcaBSkM8KG3mhqz8RNEr0hcgd0UoLo5A7rkfldpN6CjMI99BgBb6wfkAs3zgpuIopqdd8HcYFI/s320/Gemini_Generated_Image_sbginjsbginjsbgi.png",
                    address: "No25 PowerSoft Office, Abuja, Nigeria",
                    email: "developers@powersoft1.site",
                    phone: "08134675678"
                },
                development2: {
                    apiKey: "AIzaSyADLJW6p_H4BiYaPS8Yx4HhqFGEda9z9tw",
                    authDomain: "testing-project-b88c4.firebaseapp.com",
                    databaseURL: "https://testing-project-b88c4-default-rtdb.firebaseio.com",
                    projectId: "testing-project-b88c4",
                    storageBucket: "testing-project-b88c4.firebasestorage.app",
                    messagingSenderId: "277304232672",
                    appId: "1:277304232672:web:a00bf74f956836b5bade85",
                    businessName: "PowerSoft Developers (CBM) Development 2",
                    shortName: "PowerSoft Development 2",
                    logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjcEBOOP0BPBvipJJ3dBQBdDn5FqvUETGR07UA9whjS31Ebg3PYsXnx-0WVyNBKnjMupt3Dgy6kcQW6hsJ6c1r96g7S2ss1JYWwCRNZBbDGnDSddKp68KcaBSkM8KG3mhqz8RNEr0hcgd0UoLo5A7rkfldpN6CjMI99BgBb6wfkAs3zgpuIopqdd8HcYFI/s320/Gemini_Generated_Image_sbginjsbginjsbgi.png",
                    address: "No25 PowerSoft Office, Abuja, Nigeria",
                    email: "developers@powersoft1.site",
                    phone: "08134675678"
                }
            }
        },

        'WAP/CBM/25013': {
            businessName: "Abu Alkhair Store",
        shortName: "AAS",
        logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEju3rcVcabUdN7KVGETgVC8bphcOGjhPqWoAyUn5OrBjbqRccQ_F1nnu6e3jDnkpYCwjNMY5P914cbeXr3g4aTXESd2iAGZVyVkVrx6m_BB2QxgJeAVkxUqnSEoJuiFFZ0mMGxtrbUY4FLrMKfEr7SANW9FwGEq3Yedl-hgcLxtNUlNYl4-y0jsRCoCz8Y/s907/Gemini_Generated_Image_nzt5g0nzt5g0nzt5.png",
        address: "Near Izala No3 Mosque Water boaed; Malumfashi L.G.A; Katsina",
        email: "khaleedtukur@gmail.com",
        phone: "08028287800",
        projects: {
            provision: {
                apiKey: "AIzaSyCFfM1o7scujAPFyVqhcFIpYiqmx74IgPU",
                authDomain: "kherlyd-tl-global.firebaseapp.com",
                databaseURL: "https://kherlyd-tl-global-default-rtdb.firebaseio.com",
                projectId: "kherlyd-tl-global",
                storageBucket: "kherlyd-tl-global.firebasestorage.app",
                messagingSenderId: "671291918427",
                appId: "1:671291918427:web:be6f6743432979fc2ed77e",
                measurementId: "G-CE6BHWRC00",
                businessName: "Abu Alkhair Store",
                shortName: "AAS",
                logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEju3rcVcabUdN7KVGETgVC8bphcOGjhPqWoAyUn5OrBjbqRccQ_F1nnu6e3jDnkpYCwjNMY5P914cbeXr3g4aTXESd2iAGZVyVkVrx6m_BB2QxgJeAVkxUqnSEoJuiFFZ0mMGxtrbUY4FLrMKfEr7SANW9FwGEq3Yedl-hgcLxtNUlNYl4-y0jsRCoCz8Y/s907/Gemini_Generated_Image_nzt5g0nzt5g0nzt5.png",
                address: "Near Izala No3 Mosque Water boaed; Malumfashi L.G.A; Katsina",
                email: "khaleedtukur@gmail.com",
                phone: "08028287800",
            }
        }
    },

    };

    // ============================================================
    // DEFAULT BUSINESS (fallback when no software/project chosen)
    // ============================================================
    window.DEFAULT_BUSINESS = {
        businessName: "Comprehensive Business Manager (CBM)",
    shortName: "CBM",
    logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjGo3HFIVGSnQKKEe4LEAgCc7fG2BNv22fcO8P-M_ymou6SCMsi_TCwNKQ4sAW7XW93DNE0ejKjmq1UtwPKzG1lTM914dHr9h3R9RPs1b4FhPmt4lI78gJ-SflbjKTLwErM97dy0opUyUiTx2No-NmpQrLudrlOPbjQ-SIr859b1Z8-24kkI1sbVsJDaOo/s916/Gemini_Generated_Image_st2or0st2or0st2o.png",
    address: "123 PowerSoft Office, Malumfashi, Nigeria",
    email: "cvm@powersoft1.site",
    phone: "08149559154"
    };

    // ============================================================
    // POWERSOFT LOGO
    // ============================================================
    window.POWERSOFT_LOGO = "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjcEBOOP0BPBvipJJ3dBQBdDn5FqvUETGR07UA9whjS31Ebg3PYsXnx-0WVyNBKnjMupt3Dgy6kcQW6hsJ6c1r96g7S2ss1JYWwCRNZBbDGnDSddKp68KcaBSkM8KG3mhqz8RNEr0hcgd0UoLo5A7rkfldpN6CjMI99BgBb6wfkAs3zgpuIopqdd8HcYFI/s320/Gemini_Generated_Image_sbginjsbginjsbgi.png";

})();
