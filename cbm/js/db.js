<script>
// Firebase configurations for different software IDs
const FIREBASE_CONFIGS = {
    'POWERSOFT/CBM/TEST': {
        businessName: "Comprehensive Business Manager (CBM)",
        shortName: "CBM",
        logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjGo3HFIVGSnQKKEe4LEAgCc7fG2BNv22fcO8P-M_ymou6SCMsi_TCwNKQ4sAW7XW93DNE0ejKjmq1UtwPKzG1lTM914dHr9h3R9RPs1b4FhPmt4lI78gJ-SflbjKTLwErM97dy0opUyUiTx2No-NmpQrLudrlOPbjQ-SIr859b1Z8-24kkI1sbVsJDaOo/s916/Gemini_Generated_Image_st2or0st2or0st2o.png",
        address: "123 PowerSoft Office, Malumfashi, Nigeria",
        email: "cvm@powersoft1.site",
        phone: "08149559154",
        branches: {
            Testing1: {
                apiKey: "AIzaSyDIV4u4JGuHS7gNvpETL-9oYd0XnoK6TuA",
  authDomain: "powersoft-cbm-10.firebaseapp.com",
  databaseURL: "https://powersoft-cbm-10-default-rtdb.firebaseio.com",
  projectId: "powersoft-cbm-10",
  storageBucket: "powersoft-cbm-10.firebasestorage.app",
  messagingSenderId: "804026150870",
  appId: "1:804026150870:web:67ee19aa09aaf9f6b6be77",
  measurementId: "G-QEBGZ90Q9M",
                businessName: "CBM Development",
                shortName: "CBM-Dev",
                logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjGo3HFIVGSnQKKEe4LEAgCc7fG2BNv22fcO8P-M_ymou6SCMsi_TCwNKQ4sAW7XW93DNE0ejKjmq1UtwPKzG1lTM914dHr9h3R9RPs1b4FhPmt4lI78gJ-SflbjKTLwErM97dy0opUyUiTx2No-NmpQrLudrlOPbjQ-SIr859b1Z8-24kkI1sbVsJDaOo/s916/Gemini_Generated_Image_st2or0st2or0st2o.png",
                address: "123 Development PowerSoft, Malumfashi, Nigeria",
                email: "dev@powersoft1.site",
                phone: "08149559154"
            }
        }
    },
    'WAP/BNS/25008': {
        businessName: "Agaji Cafe and Multi Business Concept",
        shortName: "Agaji MB",
        logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj8ZPS-4Uuf4Cl2LNPGMqlWzA9tjE9rNuEDI1eNfuIqaX8_Balkq2Gh-XQGK4FRp5vtJAinn7-53TsuNgGFt7P91MSvjmtYUFpmqHN5rDxFKUoH16v7vudrT3W9nmuwV0nUhGuwtRrQcVwK6ab_iNFZAv0VlQhRB1L2x6v6Ci2ocEwejqZxiEoSKIQVgkA/s1600/logo_1.png",
        address: "No1 Gidan yari Atiku Abubakar Road, Gandun albasa; Kano Municipal L.G.A; Kano",
        email: "agajicafeandmultybusiconltd@gmail.com",
        phone: "08142387348; 09129300200",
        branches: {
            cafe: {
                apiKey: "AIzaSyDf-o6oBnsRM51HK-APztmzl_Pd2fiTbFg",
                authDomain: "agaji-cafe.firebaseapp.com",
                databaseURL: "https://agaji-cafe-default-rtdb.firebaseio.com",
                projectId: "agaji-cafe",
                storageBucket: "agaji-cafe.firebasestorage.app",
                messagingSenderId: "838016527668",
                appId: "1:838016527668:web:7753f940dc7905dc5ac961",
                measurementId: "G-RVEM4ND0B9",
                businessName: "Agaji Cafe and Business Center",
                shortName: "Agaji Cafe",
                logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj8ZPS-4Uuf4Cl2LNPGMqlWzA9tjE9rNuEDI1eNfuIqaX8_Balkq2Gh-XQGK4FRp5vtJAinn7-53TsuNgGFt7P91MSvjmtYUFpmqHN5rDxFKUoH16v7vudrT3W9nmuwV0nUhGuwtRrQcVwK6ab_iNFZAv0VlQhRB1L2x6v6Ci2ocEwejqZxiEoSKIQVgkA/s1600/logo_1.png",
                address: "No1 Gidan yari Atiku Abubakar Road, Gandun albasa; Kano Municipal L.G.A; Kano",
                email: "agajicafeandmultybusiconltd@gmail.com",
                phone: "08142387348; 09129300200"
            },

            communication: {
                apiKey: "AIzaSyDYntkoBTTb-m7BeYAoFher42am4PJu-4o",
                authDomain: "agaji-communication.firebaseapp.com",
                databaseURL: "https://agaji-communication-default-rtdb.firebaseio.com",
                projectId: "agaji-communication",
                storageBucket: "agaji-communication.firebasestorage.app",
                messagingSenderId: "297541727156",
                appId: "1:297541727156:web:3c763c77407aedeac3f8e1",
                measurementId: "G-THYD0YNMK7",
                businessName: "Agaji Phones and communication Store",
                shortName: "Agaji Communication",
                logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj8ZPS-4Uuf4Cl2LNPGMqlWzA9tjE9rNuEDI1eNfuIqaX8_Balkq2Gh-XQGK4FRp5vtJAinn7-53TsuNgGFt7P91MSvjmtYUFpmqHN5rDxFKUoH16v7vudrT3W9nmuwV0nUhGuwtRrQcVwK6ab_iNFZAv0VlQhRB1L2x6v6Ci2ocEwejqZxiEoSKIQVgkA/s1600/logo_1.png",
                address: "No1 Gidan yari Atiku Abubakar Road, Gandun albasa; Kano Municipal L.G.A; Kano",
                email: "agajicafeandmultybusiconltd@gmail.com",
                phone: "08142387348; 09129300200"
            },

            provisons: {
                apiKey: "AIzaSyBMMchZwn49oyV1Q_Is2trJUIufKISGWBQ",
                authDomain: "agaji-electronics.firebaseapp.com",
                databaseURL: "https://agaji-electronics-default-rtdb.firebaseio.com",
                projectId: "agaji-electronics",
                storageBucket: "agaji-electronics.firebasestorage.app",
                messagingSenderId: "142608785938",
                appId: "1:142608785938:web:ed326bfc88a5b4e1066ecb",
                measurementId: "G-VDGS7TK7QF",
                businessName: "Agaji Provisions Store",
                shortName: "Agaji Provisions",
                logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj8ZPS-4Uuf4Cl2LNPGMqlWzA9tjE9rNuEDI1eNfuIqaX8_Balkq2Gh-XQGK4FRp5vtJAinn7-53TsuNgGFt7P91MSvjmtYUFpmqHN5rDxFKUoH16v7vudrT3W9nmuwV0nUhGuwtRrQcVwK6ab_iNFZAv0VlQhRB1L2x6v6Ci2ocEwejqZxiEoSKIQVgkA/s1600/logo_1.png",
                address: "No1 Gidan yari Atiku Abubakar Road, Gandun albasa; Kano Municipal L.G.A; Kano",
                email: "agajicafeandmultybusiconltd@gmail.com",
                phone: "08142387348; 09129300200"
            },

            softdrinks: {
                apiKey: "AIzaSyDQkQNCwN3YLSJfg5ecqj-TEz02RGipKYY",
                authDomain: "agaji-softdrink.firebaseapp.com",
                databaseURL: "https://agaji-softdrink-default-rtdb.firebaseio.com",
                projectId: "agaji-softdrink",
                storageBucket: "agaji-softdrink.firebasestorage.app",
                messagingSenderId: "296251351984",
                appId: "1:296251351984:web:8544b9a2d47d4ae4bf2c75",
                measurementId: "G-8NB9Y5E8ME",
                businessName: "Agaji Softdrinks and Sweet Store",
                shortName: "Agaji Softdrink",
                logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj8ZPS-4Uuf4Cl2LNPGMqlWzA9tjE9rNuEDI1eNfuIqaX8_Balkq2Gh-XQGK4FRp5vtJAinn7-53TsuNgGFt7P91MSvjmtYUFpmqHN5rDxFKUoH16v7vudrT3W9nmuwV0nUhGuwtRrQcVwK6ab_iNFZAv0VlQhRB1L2x6v6Ci2ocEwejqZxiEoSKIQVgkA/s1600/logo_1.png",
                address: "No1 Gidan yari Atiku Abubakar Road, Gandun albasa; Kano Municipal L.G.A; Kano",
                email: "agajicafeandmultybusiconltd@gmail.com",
                phone: "08142387348; 09129300200"
            },
        }
    },

    'WAP/BNS/26010': {
        businessName: "Ali Mamula General Enterprice",
        shortName: "AMG",
        logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjGo3HFIVGSnQKKEe4LEAgCc7fG2BNv22fcO8P-M_ymou6SCMsi_TCwNKQ4sAW7XW93DNE0ejKjmq1UtwPKzG1lTM914dHr9h3R9RPs1b4FhPmt4lI78gJ-SflbjKTLwErM97dy0opUyUiTx2No-NmpQrLudrlOPbjQ-SIr859b1Z8-24kkI1sbVsJDaOo/s916/Gemini_Generated_Image_st2or0st2or0st2o.png",
        address: "No9 Khadija Plaza",
        email: "aliyuhussaini6@gmail.com",
        phone: "08034186848",
        branches: {
            pharmacy: {
                apiKey: "AIzaSyBcNpP_IksFjEedSvd-NPAMYUamLMXHP0o",
                authDomain: "al-ihsan-med-care.firebaseapp.com",
                databaseURL: "https://al-ihsan-med-care-default-rtdb.firebaseio.com",
                projectId: "al-ihsan-med-care",
                storageBucket: "al-ihsan-med-care.firebasestorage.app",
                messagingSenderId: "423762899946",
                appId: "1:423762899946:web:1f2ca42ecee466ea7ff893",
                measurementId: "G-KZQRNJ04WH",
                businessName: "AL IHSAN-MED-CARE",
                shortName: "AL IHSAN-MED-CARE",
                logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhaeudTOZ2MnqNpDxMzlM3yRybHJLF9sJDOWNAwJ8_mlHSvjmlSTxd60JsN9sFfhVcV-CABdNWXBvFZA4TP-FwJ7NC2n5_c5aG7dqnVOjm5SlGAEE9Sv88q6rJX_nH5Ko__WJsh_nt63eTARrf35kEaqqEBtwKYK9DtJBi3hbmsa6QG88UDkPMe9DxU2a9s/s320/Gemini_Generated_Image_ew3mwmew3mwmew3m_1.png",
                address: "No9 Khadija Plaza",
                email: "aliyuhussaini6@gmail.com",
                phone: "08034186848"
            },

            communication: {
           apiKey: "AIzaSyAugd4o8EP5_HkcxEj-z1556sVweL39xIs",
            authDomain: "ali-mamula-general-enterprise.firebaseapp.com",
            databaseURL: "https://ali-mamula-general-enterprise-default-rtdb.firebaseio.com",
            projectId: "ali-mamula-general-enterprise",
            storageBucket: "ali-mamula-general-enterprise.firebasestorage.app",
            messagingSenderId: "586875518227",
            appId: "1:586875518227:web:1bd893946a50ffcbfdaee6",
            measurementId: "G-SYLTTTY5G8",
            businessName: "Ali Mamula General Enterprice (Communication)",
            shortName: "AMG (Communication)",
            logo: "",
            address: "No9 Khadija Plaza",
            email: "aliyuhussaini6@gmail.com",
            phone: "08034186848"
            }
        }
    },

    'WAP/BNS/25007': {
        businessName: "herlyd TL Global",
        shortName: "Kherlyd TLG",
        logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEju3rcVcabUdN7KVGETgVC8bphcOGjhPqWoAyUn5OrBjbqRccQ_F1nnu6e3jDnkpYCwjNMY5P914cbeXr3g4aTXESd2iAGZVyVkVrx6m_BB2QxgJeAVkxUqnSEoJuiFFZ0mMGxtrbUY4FLrMKfEr7SANW9FwGEq3Yedl-hgcLxtNUlNYl4-y0jsRCoCz8Y/s907/Gemini_Generated_Image_nzt5g0nzt5g0nzt5.png",
        address: "Near Izala No3 Mosque Water boaed; Malumfashi L.G.A; Katsina",
        email: "khaleedtukur@gmail.com",
        phone: "08028287800",
        branches: {
            provision: {
                apiKey: "AIzaSyCFfM1o7scujAPFyVqhcFIpYiqmx74IgPU",
                authDomain: "kherlyd-tl-global.firebaseapp.com",
                databaseURL: "https://kherlyd-tl-global-default-rtdb.firebaseio.com",
                projectId: "kherlyd-tl-global",
                storageBucket: "kherlyd-tl-global.firebasestorage.app",
                messagingSenderId: "671291918427",
                appId: "1:671291918427:web:be6f6743432979fc2ed77e",
                measurementId: "G-CE6BHWRC00",
                businessName: "herlyd TL Global",
                shortName: "Kherlyd TLG",
                logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEju3rcVcabUdN7KVGETgVC8bphcOGjhPqWoAyUn5OrBjbqRccQ_F1nnu6e3jDnkpYCwjNMY5P914cbeXr3g4aTXESd2iAGZVyVkVrx6m_BB2QxgJeAVkxUqnSEoJuiFFZ0mMGxtrbUY4FLrMKfEr7SANW9FwGEq3Yedl-hgcLxtNUlNYl4-y0jsRCoCz8Y/s907/Gemini_Generated_Image_nzt5g0nzt5g0nzt5.png",
                address: "Near Izala No3 Mosque Water boaed; Malumfashi L.G.A; Katsina",
                email: "khaleedtukur@gmail.com",
                phone: "08028287800",
            }
        }
    },
};

// Default business details (shown when no software ID or branch selected)
const DEFAULT_BUSINESS = {
    businessName: "Comprehensive Business Manager (CBM)",
    shortName: "CBM",
    logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjGo3HFIVGSnQKKEe4LEAgCc7fG2BNv22fcO8P-M_ymou6SCMsi_TCwNKQ4sAW7XW93DNE0ejKjmq1UtwPKzG1lTM914dHr9h3R9RPs1b4FhPmt4lI78gJ-SflbjKTLwErM97dy0opUyUiTx2No-NmpQrLudrlOPbjQ-SIr859b1Z8-24kkI1sbVsJDaOo/s916/Gemini_Generated_Image_st2or0st2or0st2o.png",
    address: "123 PowerSoft Office, Malumfashi, Nigeria",
    email: "cvm@powersoft1.site",
    phone: "08149559154 "
};

// PowerSoft logo
const POWERSOFT_LOGO = "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjGo3HFIVGSnQKKEe4LEAgCc7fG2BNv22fcO8P-M_ymou6SCMsi_TCwNKQ4sAW7XW93DNE0ejKjmq1UtwPKzG1lTM914dHr9h3R9RPs1b4FhPmt4lI78gJ-SflbjKTLwErM97dy0opUyUiTx2No-NmpQrLudrlOPbjQ-SIr859b1Z8-24kkI1sbVsJDaOo/s916/Gemini_Generated_Image_st2or0st2or0st2o.png";

// ============================================
// CORE FUNCTIONS
// ============================================

// Get software config by ID
function getSoftwareConfig(softwareId) {
    return FIREBASE_CONFIGS[softwareId] || null;
}

// Get branches for a software ID
function getBranchesForSoftware(softwareId) {
    const config = getSoftwareConfig(softwareId);
    return config ? config.branches : null;
}

// Get branch config for a specific software and branch
function getBranchConfig(softwareId, branchName) {
    const software = getSoftwareConfig(softwareId);
    if (!software) return null;
    return software.branches ? software.branches[branchName] : null;
}

// ============================================
// BUSINESS DETAILS - WITH FALLBACK
// ============================================

// Get business details for a specific branch (with fallback to software level)
function getBusinessDetailsForBranch(softwareId, branchName) {
    // First try to get branch-specific details
    const branchConfig = getBranchConfig(softwareId, branchName);
    const softwareConfig = getSoftwareConfig(softwareId);
    
    if (branchConfig) {
        // Use branch details, fallback to software details for missing fields
        return {
            businessName: branchConfig.businessName || softwareConfig?.businessName || DEFAULT_BUSINESS.businessName,
            shortName: branchConfig.shortName || softwareConfig?.shortName || DEFAULT_BUSINESS.shortName,
            logo: branchConfig.logo || softwareConfig?.logo || DEFAULT_BUSINESS.logo,
            address: branchConfig.address || softwareConfig?.address || DEFAULT_BUSINESS.address,
            email: branchConfig.email || softwareConfig?.email || DEFAULT_BUSINESS.email,
            phone: branchConfig.phone || softwareConfig?.phone || DEFAULT_BUSINESS.phone,
            branchName: branchConfig.branchName || branchName,
            branchShortName: branchConfig.shortName || branchName
        };
    }
    
    // If no branch config, try software level
    if (softwareConfig) {
        return {
            businessName: softwareConfig.businessName || DEFAULT_BUSINESS.businessName,
            shortName: softwareConfig.shortName || DEFAULT_BUSINESS.shortName,
            logo: softwareConfig.logo || DEFAULT_BUSINESS.logo,
            address: softwareConfig.address || DEFAULT_BUSINESS.address,
            email: softwareConfig.email || DEFAULT_BUSINESS.email,
            phone: softwareConfig.phone || DEFAULT_BUSINESS.phone,
            branchName: branchName || 'Unknown',
            branchShortName: branchName || 'Unknown'
        };
    }
    
    return { ...DEFAULT_BUSINESS };
}

// Get business details for a software ID (fallback to default)
function getBusinessDetailsForSoftware(softwareId) {
    const config = getSoftwareConfig(softwareId);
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
    return { ...DEFAULT_BUSINESS };
}

// ============================================
// STORAGE MANAGEMENT
// ============================================

// Get selected software ID from localStorage
function getSelectedSoftwareId() {
    return localStorage.getItem('selectedSoftwareId') || null;
}

// Set selected software ID in localStorage
function setSelectedSoftwareId(softwareId) {
    localStorage.setItem('selectedSoftwareId', softwareId);
}

// Get selected branch from localStorage
function getSelectedBranch() {
    return localStorage.getItem('selectedBranch') || null;
}

// Set selected branch in localStorage
function setSelectedBranch(branch) {
    localStorage.setItem('selectedBranch', branch);
}

// Get current business details from localStorage or compute from saved selections
function getCurrentBusinessDetails() {
    const saved = localStorage.getItem('businessDetails');
    if (saved) {
        try {
            return JSON.parse(saved);
        } catch (e) {
            // If parsing fails, compute from selections
        }
    }
    
    // Compute from saved selections
    const softwareId = getSelectedSoftwareId();
    const branch = getSelectedBranch();
    
    if (softwareId && branch) {
        const details = getBusinessDetailsForBranch(softwareId, branch);
        localStorage.setItem('businessDetails', JSON.stringify(details));
        return details;
    }
    
    if (softwareId) {
        const details = getBusinessDetailsForSoftware(softwareId);
        localStorage.setItem('businessDetails', JSON.stringify(details));
        return details;
    }
    
    return { ...DEFAULT_BUSINESS };
}

// Save business details for current selection
function saveCurrentBusinessDetails(softwareId, branch) {
    let details;
    if (softwareId && branch) {
        details = getBusinessDetailsForBranch(softwareId, branch);
    } else if (softwareId) {
        details = getBusinessDetailsForSoftware(softwareId);
    } else {
        details = { ...DEFAULT_BUSINESS };
    }
    localStorage.setItem('businessDetails', JSON.stringify(details));
    return details;
}

// ============================================
// FIREBASE INITIALIZATION
// ============================================

// Get current Firebase config based on selected software and branch
function getCurrentFirebaseConfig() {
    const softwareId = getSelectedSoftwareId();
    const branch = getSelectedBranch();
    if (!softwareId || !branch) {
        return null;
    }
    return getBranchConfig(softwareId, branch);
}

// Initialize Firebase with the selected configuration
function initializeFirebaseForBranch(softwareId = null, branch = null) {
    const selectedSoftware = softwareId || getSelectedSoftwareId();
    const selectedBranch = branch || getSelectedBranch();
    
    if (!selectedSoftware || !selectedBranch) {
        console.warn('No software or branch selected');
        return null;
    }
    
    const config = getBranchConfig(selectedSoftware, selectedBranch);
    if (!config) {
        console.warn(`No config found for software: ${selectedSoftware}, branch: ${selectedBranch}`);
        return null;
    }
    
    try {
        if (firebase.apps.length > 0) {
            const currentApp = firebase.app();
            if (currentApp.name !== '[DEFAULT]') {
                currentApp.delete();
            } else {
                const currentOptions = currentApp.options;
                if (currentOptions.apiKey !== config.apiKey || 
                    currentOptions.projectId !== config.projectId) {
                    currentApp.delete();
                }
            }
        }
        
        if (firebase.apps.length === 0) {
            const app = firebase.initializeApp(config);
            console.log(`Firebase initialized for software: ${selectedSoftware}, branch: ${selectedBranch}`);
            return { app, auth: firebase.auth(), db: firebase.firestore() };
        } else {
            return { 
                app: firebase.app(), 
                auth: firebase.auth(), 
                db: firebase.firestore() 
            };
        }
    } catch (error) {
        console.error('Firebase initialization error:', error);
        try {
            const firstSoftware = Object.keys(FIREBASE_CONFIGS)[0];
            const firstBranch = Object.keys(FIREBASE_CONFIGS[firstSoftware].branches)[0];
            const fallbackConfig = FIREBASE_CONFIGS[firstSoftware].branches[firstBranch];
            const app = firebase.initializeApp(fallbackConfig);
            return { app, auth: firebase.auth(), db: firebase.firestore() };
        } catch (fallbackError) {
            console.error('Fallback initialization also failed:', fallbackError);
            return null;
        }
    }
}

// Initialize Firebase with default configuration
const firebaseApp = initializeFirebaseForBranch();

// Firebase services
const auth = firebaseApp ? firebaseApp.auth : null;
const db = firebaseApp ? firebaseApp.db : null;

// ============================================
// HELPER FUNCTIONS
// ============================================

// Get all available software IDs
function getAllSoftwareIds() {
    return Object.keys(FIREBASE_CONFIGS);
}

// Get all branches for a software ID
function getAllBranchesForSoftware(softwareId) {
    const config = getSoftwareConfig(softwareId);
    if (!config || !config.branches) return [];
    return Object.keys(config.branches);
}

// Get branch display name (with fallback)
function getBranchDisplayName(softwareId, branchKey) {
    const details = getBusinessDetailsForBranch(softwareId, branchKey);
    return details.branchName || details.businessName || branchKey;
}

// Get branch short name (with fallback)
function getBranchShortName(softwareId, branchKey) {
    const details = getBusinessDetailsForBranch(softwareId, branchKey);
    return details.branchShortName || details.shortName || branchKey;
}

// ============================================
// EXPOSE TO GLOBAL
// ============================================

window.firebaseAuth = auth;
window.firebaseDb = db;
window.FIREBASE_CONFIGS = FIREBASE_CONFIGS;
window.DEFAULT_BUSINESS = DEFAULT_BUSINESS;
window.POWERSOFT_LOGO = POWERSOFT_LOGO;

window.getSoftwareConfig = getSoftwareConfig;
window.getBranchesForSoftware = getBranchesForSoftware;
window.getBranchConfig = getBranchConfig;
window.getBusinessDetailsForBranch = getBusinessDetailsForBranch;
window.getBusinessDetailsForSoftware = getBusinessDetailsForSoftware;
window.getCurrentBusinessDetails = getCurrentBusinessDetails;
window.saveCurrentBusinessDetails = saveCurrentBusinessDetails;

window.getAllSoftwareIds = getAllSoftwareIds;
window.getAllBranchesForSoftware = getAllBranchesForSoftware;
window.getBranchDisplayName = getBranchDisplayName;
window.getBranchShortName = getBranchShortName;

window.setSelectedSoftwareId = setSelectedSoftwareId;
window.setSelectedBranch = setSelectedBranch;
window.getSelectedSoftwareId = getSelectedSoftwareId;
window.getSelectedBranch = getSelectedBranch;
window.initializeFirebaseForBranch = initializeFirebaseForBranch;
window.getCurrentFirebaseConfig = getCurrentFirebaseConfig;

// Log for debugging
console.log('db.js loaded. Available software IDs:', Object.keys(FIREBASE_CONFIGS));
</script>
