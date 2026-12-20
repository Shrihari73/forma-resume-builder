# Forma — Free Resume Builder

A student-friendly resume builder made with **HTML, CSS and vanilla JavaScript**.

## Features
- Live resume preview with personal details.
- Three visually different templates: Classic, Modern and Minimal.
- Add and remove experience, education and project entries.
- Drag-and-drop section ordering (plus up/down controls for touch devices).
- Local autosave using browser localStorage.
- Saved resume workspace with edit, duplicate, delete and search.
- JSON export and import.
- Print / Save as PDF with A4 print styles.
- Responsive layout for laptop and mobile.
- PWA service worker for offline app-shell caching after the first visit.
- Local writing helper with rule-based suggestions (not a cloud AI model).

## Run locally
For service-worker/offline support, run through a local web server rather than opening `index.html` directly.

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

Alternatively, use the VS Code Live Server extension.

## PDF
Click **Download PDF**, then choose **Save as PDF** in the browser print dialog. Set paper size to A4 and disable browser headers/footers if shown.

## Offline note
Open the app once while connected so the service worker can cache the app shell. Then it can reopen offline from the same browser/origin. Resume data is saved locally in that browser. JSON export/import is provided for moving data between devices.

## AI note
The included “Improve with writing helper” is an offline, rule-based writing aid. It does not call a real AI model. A real AI assistant needs an online provider API and a secure backend/proxy; do not put a private API key in browser JavaScript.

## Checkpoint test checklist
- [x] App structure uses HTML, CSS and JavaScript only.
- [x] Live preview renders personal details and resume sections.
- [x] Three templates can be switched without clearing entered details.
- [x] Experience, education and projects can be added/removed.
- [x] Section order supports drag/drop and touch-friendly arrow controls.
- [x] Local autosave and saved resume list.
- [x] JSON export and import.
- [x] Responsive CSS for narrow screens.
- [x] A4 print stylesheet and browser PDF workflow (print CSS keeps the resume preview visible).
- [x] Service worker app-shell caching for offline reopening after first visit.
- [ ] Manual browser verification on the target laptop and mobile device.
- [ ] Verify print pagination with long sample content in the target browser.

## Known limitation
The built-in writing helper is a local rule-based helper, not a live generative AI connection. A real AI feature is intentionally not included in this internship-sized version.


## If an older cached version is still showing
- Close the app tab and reopen the site.
- On Chrome desktop: open DevTools → Application → Service Workers → Unregister, then Application → Storage → Clear site data.
- Reload the site while online once; the new v3 cache will install.
- On mobile Chrome: Site settings → Storage → Clear data for this site, then reopen it online.
