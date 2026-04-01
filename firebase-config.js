// Replace with YOUR Firebase config from Step 4.4
const firebaseConfig = {
    apiKey: "AIzaSyDu0omaLuQrGPP4bK6hKJ_kwNnReAicECE",
    authDomain: "assistive-wearable.firebaseapp.com",
    projectId: "assistive-wearable",
    storageBucket: "assistive-wearable.firebasestorage.app",
    messagingSenderId: "272665781889",
    appId: "1:272665781889:web:fad7c4de6b7bcd05960f80",
    databaseURL: "https://assistive-wearable-default-rtdb.firebaseio.com"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const rtdb = firebase.database();
const auth = firebase.auth();

// Set device ID
const DEVICE_ID = "esp32_wearable_001";
