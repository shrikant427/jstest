# racekon.com

Notes for Claude sessions working on this repository, including cloud sessions.
This repository is public, so this file holds nothing private. Private details are in the Claude project's own instructions.

Reply to the owner in English.

## This repository
- Static HTML site served by GitHub Pages at https://racekon.com (`CNAME`), branch `main`. No build step for the main pages.
- Pushing to `main` changes the live public website. Ask the owner before every push, and push only what they approved.
- Every committed file is public on GitHub, and every file outside dot-folders is reachable on racekon.com. Never commit secrets, passwords, personal details or private notes.
- This file lives in `.claude/` because GitHub Pages (Jekyll, no `.nojekyll`) does not serve dot-folders. Do not add a `.nojekyll` file.
- Pages are `<folder>/index.htm`; the home page is `index.htm`.
- `nav.js` is the single source for the site menu.
- `revamp/dist` is built output; its source is not in this repository.
- The old backend (aksystem.in) is gone. The warranty pages, contact form and production app use Firebase through
  `firebase-client.js`; access rules are in `firebase/firestore.rules`.

## Production management app (`production-app/`)
A daily production register for a factory. It replaces a paper sheet. Daily production report only, no salary or payroll.
Opens from "Employee Login" in the site menu. English UI, styled with `production-app/theme.css`. Plain HTML/CSS/JS, no build step.

### Requirements
- Sheet header: Department, Date, Time, Product.
- Rows: Worker name, Qty 1 to Qty 4, Total (sum of the four), Performance flag, Remark (for example "Produced extra", "Produced less").
- Worker name and product suggestions are per department and come from past sheets. There are no master lists.
- Must work on mobile and computer.
- Reports: send on WhatsApp, copy as text, or download as PDF (html2canvas + jsPDF from jsDelivr with SRI, loaded only when the button is pressed).

### Data
Collection `entries`, one document per sheet, id generated in the browser (`e` + time + random):

```json
{
  "dept": "Cutting", "date": "2026-12-19", "time": "14:30", "prod": "Bolt 10mm",
  "rows": [{ "n": "worker name", "a": 50, "b": 45, "c": 0, "d": 0, "r": "remark" }],
  "createdBy": "uid", "createdByName": "name", "createdAt": "<server time>",
  "updatedBy": "uid", "updatedByName": "name", "updatedAt": "<server time>"
}
```

- `a`-`d` = Qty 1-4 (numbers), `r` = remark. Sheets saved before 2026-12-20 have only `a` and `b`; the app treats missing values as empty.
- Totals, average and flags are not stored. They are computed on display by `flags()`.
- Field names and limits are checked by `firebase/firestore.rules` (`validSheet`). A new top-level field needs a rules change and a rules deploy.

### Flag rules (`flags()`)
Average = mean Total of the filled rows in that one sheet. Checked in this order:
1. Highest total, and above average: Best
2. Below 90% of average: Below average
3. Above 110% of average: Above average
4. Otherwise: Average

No flag with fewer than 2 filled rows or an average of 0. Workers tied for highest are all Best.

### Access
- Firebase free plan (Firestore + email/password login), project `racekon-web`. Public sign-up is off.
- `staff/{uid}` = `{name, role: "owner"|"supervisor", active: true}`. Changed only from the Firebase console or a setup script.
- Owner: everything. Supervisor: add and view, edit only on the day a sheet was created (India time), no delete. Workers have no login.
- The same Firebase project serves the warranty lookup, `warranty/admin.htm` (owner only) and the contact form.

### What needs someone signed in to Firebase
Adding or changing logins (Auth user + `staff/{uid}` document), email templates, and deploying changed rules
(`firebase deploy --only firestore:rules` from `firebase/`). Changes to pages and app code need only a push.

### Local testing
Run the emulators from `firebase/`, serve the site on localhost, and set `localStorage.rk_emu = '1'` (uses project `demo-racekon`).

### Open items
- Password reset emails open Firebase's standard page. `production-app/reset.html` is live but unused, because the API refuses to
  change the email link (`EMAIL_TEMPLATE_UPDATE_NOT_ALLOWED`). Try the console: Authentication > Templates > Password reset > action URL.
- Old warranty records were not found in the repository. Ask the owner for a backup.
