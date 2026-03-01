# MBA VIKRANT Dashboard

Professional-grade operator dashboard demo for an AI-powered underwater search and rescue drone.

## Overview
This static frontend application emulates a command center interface used by AMD engineers, Hack2Skill evaluators, and Google professionals. Designed with a dark, high-contrast aesthetic, the interface conveys reliability and operational seriousness.

### Tech Stack
- **HTML5** (semantic, accessible)
- **CSS3** (responsiveness, animations, professional palette)
- **Vanilla JavaScript** (modular, well-commented simulation logic)
- **Leaflet + OpenStreetMap** for interactive mapping (free, no API key required for standard use)

No backend is required; the dashboard runs directly in a browser and updates using simulated telemetry data.

## Key Features
- **Header bar** with live connection, battery, depth status, and emergency badge
- **2x2 dashboard grid** presenting:
  - Live camera feed with AI bounding box and confidence indicator
  - Animated sonar imaging with echo points
  - GPS coordinates with logable markers
  - System health metrics (battery bar, depth, signal, AI module)
- **Control action bar** featuring emergency stop, surface return, and recording toggle
- **Simulated telemetry**: battery drain, depth changes, GPS drift, connection drops, AI alerts
- **Accessibility**: ARIA roles, live regions, and keyboard navigable controls
- **Professional UI details**: smooth transitions, pulsing alerts, panel hover effects

## Usage
1. Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari).
  - The demo uses Leaflet with OpenStreetMap tiles (free). No API key is required for standard use.
2. Interact with controls and map; watch simulated data update automatically.
3. For development, edit CSS/JS for further customization.

## Code Quality
- Clear separation of concerns: structure (`index.html`), presentation (`style.css`), logic (`script.js`)
- Extensive comments intended for senior engineering review
- Modular functions and state management for readability and maintainability

---

For further enhancements (real video feed, backend integration, responsive breakpoints), extend the current codebase accordingly.