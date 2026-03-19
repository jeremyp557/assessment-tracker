# Assessment Tracker

A gamified assessment tracker for secondary school students. Tracks upcoming assessments, manages step-by-step preparation, records results, and rewards students with incentives for achieving target grades.

**Live app:** https://jeremyp557.github.io/assessment-tracker

---

## Project Structure

```
assessment-tracker/
├── index.html          # App structure and layout
├── css/
│   └── styles.css      # All styles, themes, and responsive layout
├── js/
│   └── app.js          # All application logic
└── README.md           # This file
```

**To understand what each file does, see the app map in the Safety Net document.**

---

## Current Students

- **Abi** — Year 8, Brisbane Girls Grammar School (43 assessments, 2026)
- **Eloise** — Year 6, Brisbane Girls Grammar School (planned)

---

## Backend

- **Data source:** Google Sheets (published CSV)
- **Write relay:** Cloudflare Worker → Google Apps Script → Google Sheet
- **Auth:** Password gate (SHA-256), 30-day localStorage session

---

## Deployment

This app is hosted on GitHub Pages. Every push to the `main` branch automatically updates the live site within ~60 seconds.

To deploy a change:
1. Edit the relevant file in VS Code
2. Save the file
3. Open the Source Control panel (branch icon in left sidebar)
4. Write a commit message describing what changed
5. Click Commit, then Sync Changes

---

## Related Documents

- `assessment-tracker-project-brief.docx` — full technical specification
- `assessment-tracker-roadmap.docx` — commercial roadmap
- `assessment-tracker-safety-net.docx` — setup guide and app map

---

*Private repository — not for distribution.*
