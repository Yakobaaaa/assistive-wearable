// Replace this with YOUR Firebase config from above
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

const DEVICE_ID = "esp32_wearable_001";

// Show toast notification
function showToast(message, duration = 3000) {
    const toast = document.getElementById('toast');
    if (!toast) {
        // Create toast if it doesn't exist
        const newToast = document.createElement('div');
        newToast.id = 'toast';
        newToast.className = 'toast';
        newToast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: #333;
            color: white;
            padding: 12px 20px;
            border-radius: 10px;
            display: none;
            z-index: 1000;
        `;
        document.body.appendChild(newToast);
    }
    const toastEl = document.getElementById('toast');
    toastEl.textContent = message;
    toastEl.style.display = 'block';
    setTimeout(() => {
        toastEl.style.display = 'none';
    }, duration);
}

// Update device status in real-time
function listenToDeviceStatus() {
    const statusRef = rtdb.ref(`/devices/${DEVICE_ID}`);
    statusRef.on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const statusEl = document.getElementById('status');
            if (statusEl) {
                statusEl.textContent = data.status || 'unknown';
                statusEl.className = `status-badge status-${data.status}`;
            }
            const batteryEl = document.getElementById('battery');
            if (batteryEl) batteryEl.textContent = data.battery || '--';
            const lastSeenEl = document.getElementById('lastSeen');
            if (lastSeenEl && data.lastSeen) {
                lastSeenEl.textContent = new Date(data.lastSeen).toLocaleString();
            }
        }
    });
}

// Add schedule function
window.addSchedule = async function() {
    const time = document.getElementById('scheduleTime').value;
    const message = document.getElementById('scheduleMessage').value;
    
    if (!time || !message) {
        showToast('Please fill all fields', 2000);
        return;
    }
    
    const scheduleId = Date.now().toString();
    const scheduleData = {
        time: time,
        message: message,
        isActive: true,
        createdAt: new Date().toISOString()
    };
    
    try {
        await db.collection('schedules').doc(DEVICE_ID).set({
            [scheduleId]: scheduleData
        }, { merge: true });
        
        showToast('Schedule added successfully!');
        loadSchedules();
        
        // Clear form
        document.getElementById('scheduleTime').value = '';
        document.getElementById('scheduleMessage').value = '';
    } catch (error) {
        console.error('Error adding schedule:', error);
        showToast('Error adding schedule: ' + error.message);
    }
};

// Load schedules
async function loadSchedules() {
    const scheduleList = document.getElementById('scheduleList');
    if (!scheduleList) return;
    
    try {
        const schedulesRef = db.collection('schedules').doc(DEVICE_ID);
        const doc = await schedulesRef.get();
        
        if (doc.exists) {
            const schedules = doc.data();
            if (!schedules || Object.keys(schedules).length === 0) {
                scheduleList.innerHTML = '<p>No active schedules</p>';
                return;
            }
            
            let html = '';
            for (const [id, schedule] of Object.entries(schedules)) {
                html += `
                    <div class="schedule-item" style="background:#f8f9fa;padding:10px;margin-bottom:10px;border-radius:10px;">
                        <div style="font-weight:bold;color:#667eea;">${schedule.time}</div>
                        <div style="margin:5px 0;">${schedule.message}</div>
                        <button onclick="deleteSchedule('${id}')" style="background:#ef4444;color:white;border:none;padding:5px 10px;border-radius:5px;cursor:pointer;">Delete</button>
                    </div>
                `;
            }
            scheduleList.innerHTML = html;
        } else {
            scheduleList.innerHTML = '<p>No active schedules</p>';
        }
    } catch (error) {
        console.error('Error loading schedules:', error);
        scheduleList.innerHTML = '<p>Error loading schedules</p>';
    }
}

// Delete schedule
window.deleteSchedule = async function(scheduleId) {
    try {
        const scheduleRef = db.collection('schedules').doc(DEVICE_ID);
        const doc = await scheduleRef.get();
        if (doc.exists) {
            const data = doc.data();
            delete data[scheduleId];
            await scheduleRef.set(data);
            showToast('Schedule deleted');
            loadSchedules();
        }
    } catch (error) {
        console.error('Error deleting schedule:', error);
        showToast('Error deleting schedule');
    }
};

// Request location
window.requestLocation = async function() {
    try {
        await rtdb.ref(`/commands/${DEVICE_ID}/requestLocation`).set(true);
        showToast('Location request sent to device');
    } catch (error) {
        console.error('Error requesting location:', error);
        showToast('Error requesting location');
    }
};

// Send instant message
window.sendInstantMessage = async function() {
    const message = document.getElementById('instantMessage').value;
    if (!message) {
        showToast('Please enter a message');
        return;
    }
    
    try {
        await rtdb.ref(`/commands/${DEVICE_ID}/displayMessage`).set(message);
        await rtdb.ref(`/activeAlert/${DEVICE_ID}`).set({
            message: message,
            timestamp: Date.now()
        });
        showToast('Message sent to device!');
        document.getElementById('instantMessage').value = '';
    } catch (error) {
        console.error('Error sending message:', error);
        showToast('Error sending message');
    }
};

// Login function
function login() {
    auth.signInAnonymously().then(() => {
        console.log('Logged in successfully');
        showToast('Connected to Firebase');
        initializeDashboard();
    }).catch(error => {
        console.error('Login error:', error);
        showToast('Error connecting to Firebase: ' + error.message);
    });
}

// Initialize dashboard
function initializeDashboard() {
    listenToDeviceStatus();
    loadSchedules();
}

// Start the app when page loads
document.addEventListener('DOMContentLoaded', () => {
    login();
});