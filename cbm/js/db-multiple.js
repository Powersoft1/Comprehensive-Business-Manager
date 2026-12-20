// Firebase configurations for all branches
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
        apiKey: "AIzaSyDYntkoBTTb-m7BeYAoFher42am4PJu-4o",
        authDomain: "agaji-communication.firebaseapp.com",
        databaseURL: "https://agaji-communication-default-rtdb.firebaseio.com",
        projectId: "agaji-communication",
        storageBucket: "agaji-communication.firebasestorage.app",
        messagingSenderId: "297541727156",
        appId: "1:297541727156:web:3c763c77407aedeac3f8e1",
        measurementId: "G-THYD0YNMK7"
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

// Initialize ALL Firebase projects at the same time
(function initializeAllFirebases() {
    try {
        // Initialize each Firebase project with its own name
        var cafeApp = firebase.initializeApp(FIREBASE_CONFIGS.cafe, "cafe");
        var communicationApp = firebase.initializeApp(FIREBASE_CONFIGS.communication, "communication");
        var electronicsApp = firebase.initializeApp(FIREBASE_CONFIGS.electronics, "electronics");
        var softDrinkApp = firebase.initializeApp(FIREBASE_CONFIGS.softDrink, "softDrink");
        
        console.log("All Firebase projects initialized successfully!");
        
        // Create global objects for all services
        window.firebaseApps = {
            cafe: cafeApp,
            communication: communicationApp,
            electronics: electronicsApp,
            softDrink: softDrinkApp
        };
        
        window.firebaseAuths = {
            cafe: firebase.auth(cafeApp),
            communication: firebase.auth(communicationApp),
            electronics: firebase.auth(electronicsApp),
            softDrink: firebase.auth(softDrinkApp)
        };
        
        window.firebaseDbs = {
            cafe: firebase.firestore(cafeApp),
            communication: firebase.firestore(communicationApp),
            electronics: firebase.firestore(electronicsApp),
            softDrink: firebase.firestore(softDrinkApp)
        };
        
        // Also expose each branch individually for easy access
        window.cafeAuth = window.firebaseAuths.cafe;
        window.cafeDb = window.firebaseDbs.cafe;
        
        window.communicationAuth = window.firebaseAuths.communication;
        window.communicationDb = window.firebaseDbs.communication;
        
        window.electronicsAuth = window.firebaseAuths.electronics;
        window.electronicsDb = window.firebaseDbs.electronics;
        
        window.softDrinkAuth = window.firebaseAuths.softDrink;
        window.softDrinkDb = window.firebaseDbs.softDrink;
        
        console.log("All Firebase services are now available globally!");
        
    } catch (error) {
        console.error("Error initializing Firebase projects:", error);
        // NO FALLBACK - if it fails, it fails completely
    }
})();