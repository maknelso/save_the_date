# save-the-date

Suzy & Nelson's save-the-date site: password gate, envelope animation, and RSVP card.
Plain HTML, CSS and JavaScript, so no build step.

## Files
- `index.html`: page structure
- `styles.css`: all styling
- `script.js`: password gate, animation, RSVP logic (`PASSWORD` and `SHEET_URL` are at the top)
- `apps-script/rsvp-apps-script.gs`: runs on Google (not on the website); receives RSVPs and writes them to your Sheet

## Run locally
Open `index.html` in a browser. Demo password: `88888888`.

## RSVPs to Google Sheets
1. Create a Google Sheet, then open Extensions > Apps Script and paste in `apps-script/rsvp-apps-script.gs`.
2. Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
3. Paste the web app URL into `SHEET_URL` in `script.js`.
Accepted RSVPs go to a "Joyfully Accept" tab and declined ones to a "Regretfully Decline" tab.

## Host
Works on GitHub Pages, Netlify or any static host.

Note: the password is checked in the browser, so it is visible in the page source.
