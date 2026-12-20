// Firebase configurations for different branches
const FIREBASE_CONFIGS = {
    cafe: {
        apiKey: "AIzaSyDf-o6oBnsRM51HK-APztmzl_Pd2fiTbFg",
        authDomain: "agaji-cafe.firebaseapp.com",
        databaseURL: "https://agaji-cafe-default-rtdb.firebaseio.com",
        projectId: "agaji-cafe",
        storageBucket: "agaji-cafe.firebasestorage.app",
        messagingSenderId: "838016527668",
        appId: "1:838016527668:web:7753f940dc7905dc5ac961",
        measurementId: "G-RVEM4ND0B9"
    },
    communication: {
        apiKey: "AIzaSyADLJW6p_H4BiYaPS8Yx4HhqFGEda9z9tw",
        authDomain: "testing-project-b88c4.firebaseapp.com",
        databaseURL: "https://testing-project-b88c4-default-rtdb.firebaseio.com",
        projectId: "testing-project-b88c4",
        storageBucket: "testing-project-b88c4.firebasestorage.app",
        messagingSenderId: "277304232672",
        appId: "1:277304232672:web:a00bf74f956836b5bade85"
    },
    electronics: {
        apiKey: "AIzaSyBMMchZwn49oyV1Q_Is2trJUIufKISGWBQ",
        authDomain: "agaji-electronics.firebaseapp.com",
        databaseURL: "https://agaji-electronics-default-rtdb.firebaseio.com",
        projectId: "agaji-electronics",
        storageBucket: "agaji-electronics.firebasestorage.app",
        messagingSenderId: "142608785938",
        appId: "1:142608785938:web:ed326bfc88a5b4e1066ecb",
        measurementId: "G-VDGS7TK7QF"
    },
    softDrink: {
        apiKey: "AIzaSyDQkQNCwN3YLSJfg5ecqj-TEz02RGipKYY",
        authDomain: "agaji-softdrink.firebaseapp.com",
        databaseURL: "https://agaji-softdrink-default-rtdb.firebaseio.com",
        projectId: "agaji-softdrink",
        storageBucket: "agaji-softdrink.firebasestorage.app",
        messagingSenderId: "296251351984",
        appId: "1:296251351984:web:8544b9a2d47d4ae4bf2c75",
        measurementId: "G-8NB9Y5E8ME"
    }
};

// Get selected branch from localStorage or default to 'cafe'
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
            const app = firebase.initializeApp(FIREBASE_CONFIGS.cafe);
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