# Hui o ka Wai Ola reports: documentation

How to turn the Hui's water quality data into the quarterly web export, the Aqualink data, and the EPA
WQX/WQP load.

| Document | What it covers |
|---|---|
| [quarterly-process.md](quarterly-process.md) | The quarterly run, step by step: importing the data, the web export and spreadsheet, Aqualink, committing, tagging and distributing |
| [data-conventions.md](data-conventions.md) | Rules the scripts depend on: the Site Codes sheet, team sheet columns, Enterococcus values and nutrient file names |
| [wqx.md](wqx.md) | Loading the data into EPA WQX, including adding new sites, and checking it in the Water Quality Portal |

These markdown files are replacing the
[Running the Hui Reports](https://docs.google.com/document/d/1JZc4dgUhMALgzWy_VrfCZ57K9qYD9dsgCeM-fsDAf3g/edit)
Google Doc. Until everything has moved over, the Doc still has the parts not covered here: setting up Git and
Node.js, the distribution list, Zenodo, and examples of known warnings. Its screenshots of WQX Web are also
still useful.

`Running the Hui Reports.docx` and `.pdf` in this folder are exports of that Doc from July 2024. The original is
in Bill Rathfon's Google Drive, so they were saved here in case it becomes unavailable. They are out of date.

## Setup

1. Install Git and Node.js (see the Addendum in the Google Doc for macOS steps).
2. Clone the repository and install the packages:

   ```bash
   npm install
   ```

3. The first time a script reads from Google Drive or Sheets, it opens a browser to sign in. Your Google
   account has to be added as a test user of the "hui-reports" Google Cloud project first. See the comment at
   the top of `scripts/google-auth.ts`. The sign-in is saved in `~/.config/hui-reports/token.json`; delete that
   file to sign in again.

The scripts are TypeScript, run with `tsx`. To type check everything after a change:

```bash
npx tsc --noEmit -p .
```

`lib/` is shared by the web export, Aqualink, WQX and test scripts, so a change there needs to be tested in all
of them.
