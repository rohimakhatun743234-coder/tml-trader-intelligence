# TML Trader Intelligence — Build 0.1.0

A responsive HTML/CSS/JavaScript frontend prototype for a multi-market trader information dashboard.

## Run locally
Open `index.html` in a modern browser. For best results, use a simple local web server, or publish the folder with GitHub Pages.

## Publish with GitHub Pages
1. Create a GitHub repository named `tml-trader-intelligence`.
2. Upload all files and folders while preserving the structure.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Wait for the Pages URL to appear.

## Current prototype scope
- Responsive dashboard shell for mobile and desktop.
- Sample market cards, sample news, sample calendar events.
- News category filters and navigation interactions.
- Local test alert with generated siren tone and browser voice.
- Alert history for the current page session.

## Important
This build uses **sample/demo data only**. It does not contain live market quotes, live news, a real economic calendar, AI analysis, cloud storage, or background push alerts. Do not treat sample values as trading information.

Never put private API keys in frontend JavaScript or a public GitHub repository. Live data and secure AI integration require a backend/proxy or a provider-supported public endpoint with safe usage terms. Browser audio may require a user gesture. Voice alerts depend on browser/device speech support. Closing the browser stops this page's local alert logic.

## Next development milestones
1. Add a backend API proxy for selected licensed data providers.
2. Add live market/news source timestamps and stale-data indicators.
3. Add robust alert rules, deduplication, persistence and user preferences.
4. Add PWA manifest/service worker and push notifications using a secure push service.
5. Add AI summaries through a secured server endpoint.
