/**
 * SmartHome Hub - Logic Controller
 */

// --- 1. Global State & Navigation ---
let currentActiveTab = 'dashboard'; // Default starting point

function switchTab(tabId) {
    currentActiveTab = tabId; // Track where we are
    
    document.querySelectorAll('.nav-links li').forEach(li => li.classList.remove('active'));
    const activeLink = document.querySelector(`.nav-links li[onclick*="${tabId}"]`);
    if (activeLink) activeLink.classList.add('active');

    document.querySelectorAll('.view-section').forEach(section => section.classList.remove('active'));
    const targetSection = document.getElementById(tabId);
    if (targetSection) {
        targetSection.classList.add('active');
        document.getElementById('page-title').innerText = tabId.charAt(0).toUpperCase() + tabId.slice(1).replace('-', ' ');
    }
}

// --- 3. Updated Add Device Menu with Refrigerator ---
function openModal() {
    const targetRoom = document.getElementById(currentActiveTab);
    const grid = targetRoom ? targetRoom.querySelector('.device-grid') : null;

    if (!grid) {
        showNotification(`Cannot add devices to ${currentActiveTab}.`);
        return;
    }

    const name = prompt(`Device Name for ${currentActiveTab}:`);
    if (!name) return;

    // ADDED OPTION 7 HERE:
    const type = prompt(
        "Select Type:\n1: Light\n2: Toggle\n3: Camera\n4: Thermostat\n5: Lock\n6: EV Charger\n7: Refrigerator", 
        "1"
    );
    
    createDevice(name, type, grid);
}

function createDevice(name, type, grid) {
    const id = name.toLowerCase().replace(/\s+/g, '-');
    const newCard = document.createElement('div');
    newCard.className = `device-card type-${type}`;
    
    let icon = 'fa-plug';
    let html = '';

    switch(type) {
        case "1": // LIGHT
            icon = 'fa-lightbulb';
            html = `<div class="device-control">
                        <div class="toggle-switch"><input type="checkbox" id="${id}" onchange="toggleDevice('${id}', this)" checked><label for="${id}"></label></div>
                        <div class="brightness-slider"><input type="range" min="0" max="100" value="80"></div>
                    </div>
                    <div class="device-status">On • 80%</div>`;
            break;
        case "2": // TOGGLE
            icon = 'fa-power-off';
            html = `<div class="device-control">
                        <div class="toggle-switch"><input type="checkbox" id="${id}" onchange="toggleDevice('${id}', this)"><label for="${id}"></label></div>
                    </div>
                    <div class="device-status">Off</div>`;
            break;
        case "3": // CAMERA
            icon = 'fa-video';
            html = `<div class="device-control">
                        <div class="camera-feed-placeholder" id="${id}-feed"><i class="fa-solid fa-eye-slash"></i> Feed Offline</div>
                        <button class="btn-primary" style="width:100%; margin-top:10px;" onclick="toggleCamera('${id}')">View Feed</button>
                    </div>
                    <div class="device-status" id="${id}-cam-status">Online</div>`;
            break;
        case "4": // THERMOSTAT
            icon = 'fa-temperature-half';
            html = `<div class="device-control">
                        <div class="temp-display"><span class="temp-val" id="${id}-temp">72°F</span></div>
                        <div class="temp-controls">
                            <button onclick="adjustSpecificTemp('${id}', -1)"><i class="fa-solid fa-minus"></i></button>
                            <button onclick="adjustSpecificTemp('${id}', 1)"><i class="fa-solid fa-plus"></i></button>
                        </div>
                    </div>
                    <div class="device-status">Target: 72°F</div>`;
            break;
        case "5": // LOCK
            icon = 'fa-lock';
            html = `<div class="device-control"><button class="btn-primary" style="width:100%;" onclick="toggleLock(this)">Unlock</button></div>
                    <div class="device-status">Secure</div>`;
            break;
        case "6": // EV CHARGER
            icon = 'fa-bolt';
            html = `<div class="device-control">
                        <div class="toggle-switch"><input type="checkbox" id="${id}-toggle" onchange="toggleDevice('${id}-toggle', this)"><label for="${id}-toggle"></label></div>
                        <button class="btn-primary" style="width: 100%; margin-top: 10px;" onclick="showNotification('Charging Started')">Quick Charge</button>
                    </div>
                    <div class="device-status">Plugged In</div>`;
            break;
   case "7": // REFRIGERATOR
    icon = 'fa-snowflake'; 
    html = `
        <div class="device-control">
            <div class="temp-display">
                <span class="temp-val" id="${id}-fridge-temp">3°C</span>
            </div>
            <div class="temp-controls">
                <button onclick="adjustSpecificTemp('${id}-fridge', -1)"><i class="fa-solid fa-minus"></i></button>
                <button onclick="adjustSpecificTemp('${id}-fridge', 1)"><i class="fa-solid fa-plus"></i></button>
            </div>
            <button class="btn-primary" style="width:100%; margin-top:10px; background:#3498db;" onclick="toggleSuperCool('${id}')">
                Super Cool
            </button>
        </div>
        <div class="device-status" id="${id}-status">Optimal Temp</div>`;
    break;
    }

    newCard.innerHTML = `<div class="device-header"><i class="fa-solid ${icon}"></i><span>${name}</span></div>${html}`;
    grid.appendChild(newCard);
    showNotification(`${name} added!`);
}

// Helper for Fridge Mode
// --- Universal Temperature Logic ---
function adjustSpecificTemp(id, change) {
    // This looks for the exact ID we defined in the HTML
    const display = document.getElementById(id + '-temp');
    
    if (display) {
        let current = parseInt(display.innerText);
        let newValue = current + change;
        
        // Detect if it's Celsius (Fridge) or Fahrenheit (Home)
        const unit = display.innerText.includes('C') ? '°C' : '°F';
        
        display.innerText = newValue + unit;
        
        // Optional: Update the "Target" status text if it exists
        const card = display.closest('.device-card');
        const status = card.querySelector('.device-status');
        if (status && status.innerText.includes("Target")) {
            status.innerText = `Target: ${newValue}${unit}`;
        }
    } else {
        console.error("Could not find display with ID: " + id + "-temp");
    }
}
// --- 3. Camera Logic ---
function toggleCamera(location) {
    const feed = document.getElementById(`${location}-feed`);
    const status = document.getElementById(`${location}-cam-status`);
    const btn = event.target;

    if (!feed) return;

    if (feed.innerHTML.includes("Feed Offline") || feed.innerHTML.includes("eye-slash") || feed.innerHTML.includes("spinner")) {
        feed.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Connecting...`;
        btn.innerText = "Connecting...";
        
        setTimeout(() => {
            feed.innerHTML = `<i class="fa-solid fa-eye"></i> LIVE FEED`;
            feed.style.background = "#27ae60";
            feed.style.color = "white";
            if(status) {
                status.innerText = "Recording Live";
                status.style.color = "#e74c3c";
            }
            btn.innerText = "Stop Stream";
            btn.style.background = "#7f8c8d";
            showNotification(`${location.charAt(0).toUpperCase() + location.slice(1)} Camera Active`);
        }, 1200);
    } else {
        feed.innerHTML = `<i class="fa-solid fa-eye-slash"></i> Feed Offline`;
        feed.style.background = ""; 
        feed.style.color = "";
        if(status) {
            status.innerText = "Online";
            status.style.color = "";
        }
        btn.innerText = "View Live Stream";
        btn.style.background = "";
    }
}

// --- 4. Device Interactions ---
function toggleDevice(deviceId, checkbox) {
    const card = checkbox.closest('.device-card');
    const statusLabel = card.querySelector('.device-status');
    if (checkbox.checked) {
        card.style.opacity = "1";
        const slider = card.querySelector('input[type="range"]');
        statusLabel.innerText = slider ? `On • ${slider.value}${getUnit(card)}` : "On";
    } else {
        card.style.opacity = "0.7";
        statusLabel.innerText = "Off";
    }
}

document.addEventListener('input', (e) => {
    if (e.target.type === 'range') {
        const card = e.target.closest('.device-card');
        const statusLabel = card.querySelector('.device-status');
        const checkbox = card.querySelector('input[type="checkbox"]');
        if (checkbox && !checkbox.checked) return;
        statusLabel.innerText = `${getStatusPrefix(card)} • ${e.target.value}${getUnit(card)}`;
    }
});

function getUnit(card) {
    const text = card.innerText;
    if (text.includes("Thermostat") || text.includes("Air Conditioner")) return "°F";
    if (text.includes("Fan") || text.includes("Stove") || text.includes("Power")) return "";
    return "%";
}

function getStatusPrefix(card) {
    const text = card.innerText;
    if (text.includes("Fan") || text.includes("Purifier")) return "Speed";
    if (text.includes("Stove")) return "Heat";
    if (text.includes("TV") || text.includes("Speaker")) return "Volume";
    return "On";
}

// --- 5. Thermostat & Scenes ---
let currentTemp = 72; 

function adjustTemp(change) {
    currentTemp += change;
    const tempDisplay = document.getElementById('current-temp');
    const targetDisplay = document.getElementById('target-temp');
    if (tempDisplay) tempDisplay.innerText = `${currentTemp}°F`;
    if (targetDisplay) targetDisplay.innerText = `Target: ${currentTemp}°F`;
    showNotification(`Thermostat: ${currentTemp}°F`);
}

function activateScene(sceneName) {
    document.querySelectorAll('.scene-btn').forEach(btn => btn.classList.toggle('active', btn.innerText === sceneName));
    if (sceneName === 'Movie Night') {
        updateDeviceState('toggle-light', false);
        showNotification("🎬 Movie Night Mode Active");
    } else if (sceneName === 'Good Morning') {
        updateDeviceState('toggle-light', true);
        showNotification("☀️ Good Morning Mode Active");
    }
}

function updateDeviceState(deviceId, isOn) {
    const checkbox = document.getElementById(deviceId);
    if (checkbox) {
        checkbox.checked = isOn;
        toggleDevice(deviceId, checkbox);
    }
}

// --- 6. Support Functions ---
function toggleDarkMode() {
    document.body.classList.toggle('dark-theme');
    document.getElementById('darkModeToggle').innerText = document.body.classList.contains('dark-theme') ? "☀️ Light Mode" : "🌙 Dark Mode";
}

function showNotification(msg) {
    const status = document.getElementById('status-text');
    if (!status) return;
    const old = status.innerText;
    status.innerText = msg;
    status.style.color = "#4a90e2";
    setTimeout(() => { status.innerText = old; status.style.color = ""; }, 3000);
}

function createNewAutomationRule() {
    const trigger = prompt("Trigger (e.g., At 8:00 AM):");
    const action = prompt("Action (e.g., Start Coffee):");
    if (!trigger || !action) return;

    const ruleList = document.querySelector('.rule-list');
    const newRule = document.createElement('div');
    newRule.className = 'rule-item';
    newRule.innerHTML = `<div class="rule-icon"><i class="fa-solid fa-clock"></i></div>
        <div class="rule-text"><strong>${trigger}</strong><p>${action}</p></div>
        <div class="rule-toggle"><input type="checkbox" checked></div>`;
    ruleList.prepend(newRule);
    showNotification("Rule Created!");
}
// --- 7. Refrigerator Logic ---
// Function for the Slider
function updateFridgeTemp(id, value) {
    const tempDisplay = document.getElementById(`${id}-temp`);
    const statusLabel = document.getElementById(`${id}-status`);
    
    if (tempDisplay) {
        tempDisplay.innerText = `${value}°C`;
    }
    
    // If the user moves the slider, turn off Super Cool mode
    if (statusLabel && statusLabel.innerText.includes("Super Cool")) {
        statusLabel.innerText = "Optimal Temp";
        statusLabel.style.color = "";
    }
}

// Function for the Super Cool Button
function toggleSuperCool(id) {
    const statusLabel = document.getElementById(`${id}-status`);
    const tempDisplay = document.getElementById(`${id}-temp`);
    
    if (statusLabel.innerText.includes("Super Cool")) {
        statusLabel.innerText = "Optimal Temp";
        statusLabel.style.color = "";
        tempDisplay.innerText = "3°C"; // Reset to default
    } else {
        statusLabel.innerText = "❄️ Super Cool Active";
        statusLabel.style.color = "#3498db";
        tempDisplay.innerText = "1°C"; // Drop to coldest
        showNotification("Refrigerator set to 1°C");
    }
}
// --- 8. Microwave Timer Logic ---
let mwInterval;
let mwSeconds = 0;

function updateMicrowaveUI() {
    const display = document.getElementById('mw-timer-display');
    const mins = Math.floor(mwSeconds / 60).toString().padStart(2, '0');
    const secs = (mwSeconds % 60).toString().padStart(2, '0');
    display.innerText = `${mins}:${secs}`;
}

function addMicrowaveTime(seconds) {
    mwSeconds += seconds;
    updateMicrowaveUI();
}

function toggleMicrowave() {
    const btn = document.getElementById('mw-start-btn');
    const status = document.getElementById('mw-status');
    const toggle = document.getElementById('kitchen-microwave');

    if (mwInterval) {
        // STOP Logic
        clearInterval(mwInterval);
        mwInterval = null;
        btn.innerText = "Start";
        status.innerText = "Paused";
        toggle.checked = false;
    } else {
        // START Logic
        if (mwSeconds <= 0) {
            showNotification("Please set time first!");
            return;
        }
        
        btn.innerText = "Stop";
        status.innerText = "🔥 Cooking...";
        toggle.checked = true;

        mwInterval = setInterval(() => {
            mwSeconds--;
            updateMicrowaveUI();

            if (mwSeconds <= 0) {
                clearInterval(mwInterval);
                mwInterval = null;
                btn.innerText = "Start";
                status.innerText = "Ready • Finished";
                toggle.checked = false;
                showNotification("🔔 Microwave: Cooking Complete!");
            }
        }, 1000);
    }
}

function resetMicrowave() {
    const toggle = document.getElementById('kitchen-microwave');
    if (!toggle.checked) {
        clearInterval(mwInterval);
        mwInterval = null;
        mwSeconds = 0;
        updateMicrowaveUI();
        document.getElementById('mw-start-btn').innerText = "Start";
        document.getElementById('mw-status').innerText = "Ready • Power 5";
    }
}

// --- 9.EV Charger Timer Logic ---
let evCountdown; 

function startEVTimer(minutes) {
    const toggle = document.getElementById('ev-toggle');
    const timerText = document.getElementById('ev-timer-text');
    const status = document.getElementById('ev-status');

    if (!toggle || !timerText || !status) {
        console.error("EV Charger elements not found!");
        return;
    }

    // Turn charger ON
    toggle.checked = true;
    toggleDevice('ev-toggle', toggle);

    let secondsLeft = minutes * 60;
    clearInterval(evCountdown); // Reset any old timers

    evCountdown = setInterval(() => {
        secondsLeft--;

        const h = Math.floor(secondsLeft / 3600);
        const m = Math.floor((secondsLeft % 3600) / 60);
        
        timerText.innerText = `Charging: ${h}h ${m}m remaining`;
        status.innerText = "Fast Charging Active";

        if (secondsLeft <= 0) {
            clearInterval(evCountdown);
            toggle.checked = false;
            toggleDevice('ev-toggle', toggle);
            timerText.innerText = "Timer: Finished";
            status.innerText = "Battery Full • Auto-Off";
            showNotification("EV Charging Complete");
        }
    }, 1000); // For testing, this updates every second. Change to 60000 for real minutes.

    showNotification(`EV Timer set for ${minutes} minutes`);
}
// --- 10. Garage Door Logic ---
function operateGarageDoor() {
    const btn = document.getElementById('garage-door-btn');
    const status = document.getElementById('garage-door-status');

    if (btn.innerText === "Open") {
        // Opening Logic
        btn.innerText = "Opening...";
        btn.style.opacity = "0.6";
        status.innerText = "In Motion...";
        
        setTimeout(() => {
            btn.innerText = "Close";
            btn.style.opacity = "1";
            btn.style.background = "#e74c3c"; // Change to red for 'Close'
            status.innerText = "Open";
            showNotification("Garage Door is now Fully Open");
        }, 3000); // 3-second delay to simulate the door moving
    } else {
        // Closing Logic
        btn.innerText = "Closing...";
        btn.style.opacity = "0.6";
        status.innerText = "In Motion...";

        setTimeout(() => {
            btn.innerText = "Open";
            btn.style.opacity = "1";
            btn.style.background = "#2ecc71"; // Change back to green
            status.innerText = "Closed";
            showNotification("Garage Door is Secured");
        }, 3000);
    }
}
// --- 11. New Automation Rule Creation ---
function createNewRule() {
    // 1. Ask user for the automation details
    const trigger = prompt("When should this happen? (e.g., At 8:00 AM, When I arrive home)");
    if (!trigger) return;

    const action = prompt("What should happen? (e.g., Turn on Coffee Maker, Lock Front Door)");
    if (!action) return;

    // 2. Find the rule list container
    const ruleList = document.querySelector('.rule-list');

    // 3. Create the new rule HTML structure
    const newRule = document.createElement('div');
    newRule.className = 'rule-item';
    
    // We use a generic robot icon for custom rules
    newRule.innerHTML = `
        <div class="rule-icon"><i class="fa-solid fa-robot"></i></div>
        <div class="rule-text">
            <strong>${trigger}</strong>
            <p>${action}</p>
        </div>
        <div class="rule-toggle">
            <input type="checkbox" checked onchange="showNotification('Rule updated')">
        </div>
    `;

    // 4. Add it to the list and notify the user
    ruleList.appendChild(newRule);
    showNotification("New Automation Rule Created!");
}
// --- 12. Front Door Lock Logic ---
function toggleFrontDoorLock() {
    const btn = document.getElementById('front-door-btn');
    const status = document.getElementById('front-door-status');
    const icon = document.getElementById('front-door-icon');

    if (btn.innerText === "Unlock") {
        // UNLOCKING LOGIC
        btn.innerText = "Lock";
        btn.style.background = "#e74c3c"; // Red for 'Lock' action
        status.innerText = "Unlocked";
        status.style.color = "#e67e22"; // Warning color
        icon.className = "fa-solid fa-lock-open"; // Change icon
        
        showNotification("Front Door Unlocked");
    } else {
        // LOCKING LOGIC
        btn.innerText = "Unlock";
        btn.style.background = "#2ecc71"; // Green for 'Unlock' action
        status.innerText = "Locked";
        status.style.color = ""; // Reset to default
        icon.className = "fa-solid fa-lock"; // Change icon back
        
        showNotification("Front Door Secured");
    }
}

// Add this to your window.onload or at the bottom of script.js 
// to load the name when you refresh the page
window.onload = function() {
    const savedName = localStorage.getItem('hubUserName');
    const savedAvatar = localStorage.getItem('hubUserAvatar');
    
    if (savedName) {
        document.querySelector('.user-profile span').innerText = savedName;
        document.querySelector('.avatar').innerText = savedAvatar;
    }

};
function openRoomModal() {
    // 1. Ask for the Room Name
    const name = prompt("Enter Room Name (e.g., Balcony, Study):");
    if (!name || name.trim() === "") return;

    // 2. Ask for an Icon (Optional, defaults to a door)
    const icon = prompt("Enter FontAwesome icon (e.g., fa-leaf, fa-tv, fa-sun):", "fa-door-open");
    
    const sidebar = document.querySelector('.nav-links');
    const mainContent = document.querySelector('.main-content');
    
    // Create unique ID for the section
    const roomId = name.toLowerCase().replace(/\s+/g, '-') + "-section";

    // 3. Add to Sidebar (Insert it before the 'Add Room' button)
    const newLi = document.createElement('li');
    newLi.setAttribute('onclick', `switchTab('${roomId}')`);
    newLi.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${name}</span>`;
    
    const addRoomBtn = sidebar.querySelector('button');
    sidebar.insertBefore(newLi, addRoomBtn);

    // 4. Create the actual Room Section in the main area
    const newSection = document.createElement('section');
    newSection.id = roomId;
    newSection.className = 'view-section';
    newSection.innerHTML = `
        <h3>${name} Appliances</h3>
        <div class="device-grid">
            </div>
    `;
    mainContent.appendChild(newSection);

    // 5. Switch to the new room immediately
    showNotification(`${name} added to your home!`);
    switchTab(roomId);
}
// ==============================
// LOGIN / REGISTER TOGGLE
// ==============================
function toggleAuthMode(mode) {

    const loginForm = document.getElementById("login-form");
    const registerForm = document.getElementById("register-form");

    if (mode === "register") {
        loginForm.style.display = "none";
        registerForm.style.display = "block";
    } else {
        loginForm.style.display = "block";
        registerForm.style.display = "none";
    }

}


// ==============================
// LOGIN / REGISTER HANDLER
// ==============================
function handleAuth(type) {

    if (type === "register") {

        const name = document.getElementById("reg-name").value;

        if (name === "") {
            alert("Please enter your name");
            return;
        }

        // Save user in browser
        localStorage.setItem("smarthub_user", name);

        alert("Registration successful!");

        toggleAuthMode("login");

    }


    if (type === "login") {

        const name = document.getElementById("login-name").value;
        const savedUser = localStorage.getItem("smarthub_user");

        if (name === savedUser) {

            document.querySelector(".user-profile span").innerText = name;

            alert("Login successful!");

            switchTab("dashboard");

        } else {

            alert("User not found. Please register first.");

        }

    }

}
// ==============================
// BACKEND SYNCHRONIZATION
// ==============================
const API_URL = "http://localhost:3000/api";

// Example: Function to sync a device toggle to the backend
async function syncDeviceToBackend(deviceId, state) {
    try {
        await fetch(`${API_URL}/device/update`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ deviceId, state })
        });
    } catch (err) {
        console.error("Backend offline, saving locally only.");
    }
}