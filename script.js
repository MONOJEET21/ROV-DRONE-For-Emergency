// Modular JavaScript controlling dashboard behavior

// helper: format timestamp
function formatTime(date) {
    return date.toLocaleTimeString();
}

// update AI confidence text and color
function updateAiConfidence() {
    const el = document.getElementById('ai-confidence');
    el.innerHTML = `Confidence: <strong>${state.aiConfidence}</strong>`;
    let color = '#0f0';
    if (state.aiConfidence === 'Low') color = '#f39c12';
    if (state.aiConfidence === 'High') color = '#0f0';
    el.style.color = color;
}

// UI helpers: highlight a panel briefly to indicate interaction
function highlightPanel(id, ms = 1200) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('active');
    setTimeout(() => el.classList.remove('active'), ms);
}

// trigger an AI detection event with visual feedback
function triggerAIDetection(confidence = 'High', duration = 1800) {
    state.aiConfidence = confidence;
    state.aiAlert = true;
    updateAiConfidence();
    toggleAiOverlay();
    // recording indicator flash when detection occurs (subtle)
    const rec = document.getElementById('recording-indicator');
    if (rec && state.recording) {
        rec.classList.add('recording');
        setTimeout(() => rec.classList.remove('recording'), 1200);
    }
    // clear alert after duration
    setTimeout(() => { state.aiAlert = false; toggleAiOverlay(); }, duration);
}

// --- simulated data and updates ---
const state = {
    connection: true,
    battery: 100,
    depth: 0,
    latitude: 37.7749, // start somewhere plausible (San Francisco)
    longitude: -122.4194,
    aiConfidence: 'High',
    aiAlert: false,
    sonarAngle: 0,
    recording: false
};

// Leaflet + OpenStreetMap integration -------------------------------------
// Uses free OpenStreetMap tiles served via standard tile endpoints. Leaflet
// provides a lightweight, production-ready mapping layer without API key
// restrictions for demonstration purposes.
let map, droneMarker;

function initMap() {
    const center = [state.latitude, state.longitude];
    map = L.map('map', { zoomControl: true, attributionControl: true }).setView(center, 12);

    // OpenStreetMap tiles (default, free)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Drone marker: distinct red circle marker for visibility
    droneMarker = L.circleMarker(center, {
        radius: 6,
        color: '#ff4d4d',
        weight: 1,
        fillColor: '#ff4d4d',
        fillOpacity: 1
    }).addTo(map);
}

function updateStatusIndicators() {
    document.getElementById('connection-status').innerHTML =
        `Connection: <strong>${state.connection ? 'Connected' : 'Lost'}</strong>`;
    document.getElementById('battery-status').innerHTML =
        `Battery: <strong>${state.battery}%</strong>`;
    document.getElementById('depth-status').innerHTML =
        `Depth: <strong>${state.depth}m</strong>`;
}

function simulateData() {
    // battery drain and depth increase
    state.battery = Math.max(0, state.battery - Math.random() * 0.05 - 0.005);
    state.depth = state.depth + (state.connection ? Math.random() * 0.05 : 0);

    // simulate small GPS drift when connected
    if (state.connection) {
        state.latitude += (Math.random() - 0.5) * 0.00001;
        state.longitude += (Math.random() - 0.5) * 0.00001;
    }

    // occasional ai alert (human/object detected)
    if (Math.random() < 0.005) {
        state.aiAlert = true;
        setTimeout(() => { state.aiAlert = false; }, 2000);
    }

    // simulate intermittent connection drop
    if (Math.random() < 0.001) {
        state.connection = !state.connection;
    }

    // randomly adjust AI confidence level
    if (Math.random() < 0.02) {
        const levels = ['Low','Medium','High'];
        state.aiConfidence = levels[Math.floor(Math.random()*levels.length)];
    }

    // sonar sweep angle
    state.sonarAngle = (state.sonarAngle + 2) % 360;

    // update UI elements
    updateStatusIndicators();
    updateHealthPanel();
    updateAiConfidence();
    animateSonar();
    toggleAiOverlay();
    updateGpsDisplay();

    // enable/disable mark button based on connection
    document.getElementById('mark-location').disabled = !state.connection;

    // update map marker and optionally recenter (Leaflet)
    if (map && droneMarker) {
        const pos = [state.latitude, state.longitude];
        droneMarker.setLatLng(pos);
        map.setView(pos, map.getZoom());
    }
}

function toggleAiOverlay() {
    const overlay = document.getElementById('ai-overlay');
    if (state.aiAlert) {
        overlay.classList.add('show');
        overlay.style.borderColor = '#ff0';
        // blink handled by CSS pulse animation
        overlay.style.animation = 'pulse 1s infinite';
    } else {
        overlay.classList.remove('show');
        overlay.style.animation = '';
    }
}

// sonar drawing
const sonarCanvas = document.getElementById('sonar-canvas');
const sonarCtx = sonarCanvas.getContext('2d');
function animateSonar() {
    if (!sonarCanvas) return;
    const w = sonarCanvas.width = sonarCanvas.clientWidth;
    const h = sonarCanvas.height = sonarCanvas.clientHeight;
    sonarCtx.clearRect(0, 0, w, h);
    // draw sweep
    sonarCtx.beginPath();
    sonarCtx.moveTo(w/2, h/2);
    const radians = (state.sonarAngle * Math.PI) / 180;
    sonarCtx.lineTo(w/2 + Math.cos(radians) * w/2, h/2 + Math.sin(radians) * h/2);
    sonarCtx.strokeStyle = '#0f0';
    sonarCtx.lineWidth = 2;
    sonarCtx.stroke();
    // random echo points
    if (Math.random() < 0.12) {
        sonarCtx.fillStyle = '#0ff';
        const x = Math.random() * w;
        const y = Math.random() * h;
        sonarCtx.fillRect(x, y, 4, 4);
    }
}

// health panel update
function updateHealthPanel() {
    document.getElementById('battery-level').value = state.battery;
    document.getElementById('system-depth').textContent = `${state.depth.toFixed(1)}m`;
    document.getElementById('signal-strength').textContent = state.connection ? 'Connected' : 'Lost';
}

// GPS display helper
function updateGpsDisplay() {
    document.getElementById('latitude').textContent = `Lat: ${state.latitude.toFixed(6)}`;
    document.getElementById('longitude').textContent = `Lon: ${state.longitude.toFixed(6)}`;
}

// gps / mapping logic
const markerLog = document.getElementById('marker-log');
const lastMarker = document.getElementById('last-marker');
document.getElementById('mark-location').addEventListener('click', () => {
    const now = new Date();
    const entry = `${formatTime(now)} | Lat:${state.latitude.toFixed(6)} Lon:${state.longitude.toFixed(6)}`;
    const div = document.createElement('div');
    div.textContent = entry;
    div.classList.add('log-entry');
    // store coordinates for interactivity
    div.dataset.lat = state.latitude.toFixed(6);
    div.dataset.lon = state.longitude.toFixed(6);
    markerLog.prepend(div);
    lastMarker.textContent = entry;

    // drop a pin on the Leaflet map
    if (map) {
        L.circleMarker([state.latitude, state.longitude], {
            radius: 4,
            color: '#00ffff',
            weight: 0,
            fillColor: '#00ffff',
            fillOpacity: 1
        }).addTo(map);
    }
});

// when clicking a mission log entry, recentre map and highlight pin
markerLog.addEventListener('click', (ev) => {
    const el = ev.target.closest('.log-entry');
    if (!el || !map) return;
    const lat = parseFloat(el.dataset.lat);
    const lon = parseFloat(el.dataset.lon);
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
        const pos = [lat, lon];
        map.setView(pos, Math.max(map.getZoom(), 13));
        const highlight = L.circle(pos, { radius: 30, color: '#00ffff', weight:1, fillOpacity:0.08 }).addTo(map);
        setTimeout(() => map.removeLayer(highlight), 1800);
    }
});

// Panel interactions: clicking panels triggers related feedback
const sonarPanel = document.getElementById('panel-sonar');
const cameraPanel = document.getElementById('panel-camera');
const healthPanel = document.getElementById('panel-health');

if (sonarPanel) {
    sonarPanel.classList.add('interactive');
    sonarPanel.addEventListener('click', () => {
        // stronger sonar event -> AI detection and camera highlight
        triggerAIDetection('High', 2000);
        highlightPanel('panel-camera', 1800);
        // quick sonar pulse visual
        const c = document.getElementById('sonar-canvas');
        c.classList.add('sonar-pulse');
        setTimeout(() => c.classList.remove('sonar-pulse'), 800);
    });
}

if (cameraPanel) {
    cameraPanel.classList.add('interactive');
    cameraPanel.addEventListener('click', () => {
        // toggle a manual overlay (simulate operator mark)
        const overlay = document.getElementById('ai-overlay');
        overlay.classList.toggle('show');
        const conf = ['Low','Medium','High'][Math.floor(Math.random()*3)];
        triggerAIDetection(conf, 1500);
        highlightPanel('panel-sonar', 1200);
    });
}

if (healthPanel) {
    healthPanel.classList.add('interactive');
    healthPanel.addEventListener('click', () => {
        // toggle AI module status
        const aiEl = document.getElementById('ai-module');
        if (!aiEl) return;
        if (aiEl.textContent.trim() === 'Online') {
            aiEl.textContent = 'Standby';
            aiEl.style.color = 'var(--amber)';
        } else {
            aiEl.textContent = 'Online';
            aiEl.style.color = 'var(--teal)';
            triggerAIDetection('Medium', 1000);
        }
        highlightPanel('panel-health', 900);
    });
}

// control buttons
const emergencyBadge = document.getElementById('emergency-badge');
let recordingEl = document.getElementById('toggle-recording');
document.getElementById('emergency-stop').addEventListener('click', () => {
    emergencyBadge.textContent = 'ACTIVE';
    emergencyBadge.classList.remove('standby');
    emergencyBadge.classList.add('active');
});
document.getElementById('return-surface').addEventListener('click', () => {
    state.depth = 0;
});
recordingEl.addEventListener('click', () => {
    state.recording = !state.recording;
    recordingEl.textContent = state.recording ? 'Stop Recording' : 'Start Recording';
    // visual indicator in header
    const rec = document.getElementById('recording-indicator');
    if (rec) {
        if (state.recording) rec.classList.add('recording'); else rec.classList.remove('recording');
    }
});

// periodic update loop handles all simulated telemetry
setInterval(simulateData, 100);

// initial render
updateStatusIndicators();
updateHealthPanel();
updateAiConfidence();
animateSonar();
updateGpsDisplay();

// create map after DOM elements are available
initMap();
