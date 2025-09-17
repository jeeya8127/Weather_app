# Weather App (Open‑Meteo, no build)

A minimal, fast weather app powered by the free Open‑Meteo API. No API keys, no build tools—just open `index.html`.

## Run
- Option 1: Double‑click `index.html` to open in your browser.
- Option 2: Serve statically (recommended for geolocation):
  - Python: `python -m http.server 8000`
  - Node: `npx http-server -p 8000 --silent`
  - Then open `http://localhost:8000`.

Browsers sometimes restrict `navigator.geolocation` on `file://`. Serving locally avoids that.

## Features
- City search using Open‑Meteo Geocoding API
- One‑click "Use my location" via browser geolocation
- Current conditions with feels-like, wind, humidity, pressure
- Next 24 hours (hourly) and next 7 days (daily)
- Loading and error states

## Tech
- Plain HTML, CSS, JS
- Data: [Open‑Meteo](https://open-meteo.com/)

## Notes
- Units are metric (°C, km/h). You can adapt `app.js` to toggle units.
- If a city returns multiple matches, the first result is used.
