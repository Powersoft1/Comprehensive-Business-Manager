// Firebase configurations for different branches
const FIREBASE_CONFIGS = {
    provision: {
  apiKey: "AIzaSyCFfM1o7scujAPFyVqhcFIpYiqmx74IgPU",
  authDomain: "kherlyd-tl-global.firebaseapp.com",
  databaseURL: "https://kherlyd-tl-global-default-rtdb.firebaseio.com",
  projectId: "kherlyd-tl-global",
  storageBucket: "kherlyd-tl-global.firebasestorage.app",
  messagingSenderId: "671291918427",
  appId: "1:671291918427:web:be6f6743432979fc2ed77e",
  measurementId: "G-CE6BHWRC00"
    }
};

// Get selected branch from localStorage or default to 'provision'
function getSelectedBranch() {
    return localStorage.getItem('selectedBranch') || 'undefined';
}

// Set selected branch in localStorage
function setSelectedBranch(branch) {
    localStorage.setItem('selectedBranch', branch);
}

// Get current Firebase config based on selected branch
function getCurrentFirebaseConfig() {
    const branch = getSelectedBranch();
    return FIREBASE_CONFIGS[branch];
}

// Initialize Firebase with the selected branch configuration
function initializeFirebaseForBranch(branch = null) {
    const selectedBranch = branch || getSelectedBranch();
    const config = FIREBASE_CONFIGS[selectedBranch];
    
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
            const app = firebase.initializeApp(FIREBASE_CONFIGS.provision);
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