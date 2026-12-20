// Firebase configurations for different branches
const FIREBASE_CONFIGS = {
  pharmacy: {
  apiKey: "AIzaSyBcNpP_IksFjEedSvd-NPAMYUamLMXHP0o",
  authDomain: "al-ihsan-med-care.firebaseapp.com",
  databaseURL: "https://al-ihsan-med-care-default-rtdb.firebaseio.com",
  projectId: "al-ihsan-med-care",
  storageBucket: "al-ihsan-med-care.firebasestorage.app",
  messagingSenderId: "423762899946",
  appId: "1:423762899946:web:1f2ca42ecee466ea7ff893",
  measurementId: "G-KZQRNJ04WH"
    },
 communication: {
  apiKey: "AIzaSyAugd4o8EP5_HkcxEj-z1556sVweL39xIs",
  authDomain: "ali-mamula-general-enterprise.firebaseapp.com",
  databaseURL: "https://ali-mamula-general-enterprise-default-rtdb.firebaseio.com",
  projectId: "ali-mamula-general-enterprise",
  storageBucket: "ali-mamula-general-enterprise.firebasestorage.app",
  messagingSenderId: "586875518227",
  appId: "1:586875518227:web:1bd893946a50ffcbfdaee6",
  measurementId: "G-SYLTTTY5G8"
 }
};

// Get selected branch from localStorage or default to 'pharmacy'
function getSelectedBranch() {
    return localStorage.getItem('selectedBranch') || 'pharmacy';
}

// Set selected branch in localStorage
function setSelectedBranch(branch) {
    localStorage.setItem('selectedBranch', branch);
}

// Get current Firebase config based on selected branch
function getCurrentFirebaseConfig() {
    const branch = getSelectedBranch();
    return FIREBASE_CONFIGS[branch] || FIREBASE_CONFIGS.pharmacy;
}

// Initialize Firebase with the selected branch configuration
function initializeFirebaseForBranch(branch = null) {
    const selectedBranch = branch || getSelectedBranch();
    const config = FIREBASE_CONFIGS[selectedBranch] || FIREBASE_CONFIGS.pharmacy;
    
    try {
        // If Firebase is already initialized with a different app, delete it
        if (firebase.apps.length > 0) {
            // Check if we need to reinitialize with different config
            const currentApp = firebase.app();
            if (currentApp.name !== '[DEFAULT]') {
                currentApp.delete();
            } else {
                // Already initialized with default config, check if it matches
                const currentOptions = currentApp.options;
                if (currentOptions.apiKey !== config.apiKey || 
                    currentOptions.projectId !== config.projectId) {
                    currentApp.delete();
                }
            }
        }
        
        // Initialize with new config if no app exists
        if (firebase.apps.length === 0) {
            const app = firebase.initializeApp(config);
            console.log(`Firebase initialized for branch: ${selectedBranch}`);
            return { app, auth: firebase.auth(), db: firebase.firestore() };
        } else {
            // Use existing app
            return { 
                app: firebase.app(), 
                auth: firebase.auth(), 
                db: firebase.firestore() 
            };
        }
    } catch (error) {
        console.error('Firebase initialization error:', error);
        // If initialization fails, try with default config
        try {
            const app = firebase.initializeApp(FIREBASE_CONFIGS.pharmacy);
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

// Make available globally
window.firebaseAuth = auth;
window.firebaseDb = db;