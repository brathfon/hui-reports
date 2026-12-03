# The quarterly process

Each quarter's data is released once the QA officer has checked it. The release is named by its basename,
`<year>-<quarter>-quarter.<n>`, for example `2026-3rd-quarter.0`. Start `n` at 0 and increase it if the
quarter is released again with corrections.

The steps below use `2026-3rd-quarter.0` as the example.

## 1. Import the data from Google Drive

### Team sheets and Site Codes

```bash
./scripts/run-import-sheet-data.sh
```

This downloads the Team tabs, Site Codes and Report QA Comments from the "Hui O Ka Wai Ola Data Entry" Google
Sheet into `data/google-drive-downloads/` as TSV files, replacing what is there.

The "Downloaded for distribution" column (A) of each Team tab is filled in by the script, not in the sheet. A
row is marked "yes" when its date is on or before the cutoff and the "Checked by QA" column (B) is "yes".

- `--cutoff YYYY-MM-DD` sets the last date to include. The default is the end of the last full quarter.
- `--include YYYY-MM-DD` and `--exclude YYYY-MM-DD` add or drop single dates. Both can be repeated.

The script warns about rows in the date range that QA hasn't checked, and stops with an error if the sheet
itself has "yes" in column A for a row after the cutoff.

### Nutrient data

```bash
./scripts/run-import-nutrient-data.sh
```

This downloads the lab's nutrient files from the nutrient data folder in Google Drive and saves them as CSV in
`data/nutrient-data/<region>/`. Use `--dry-run` to see what it would do without writing anything.

Files that are already downloaded are skipped, so a file changed in place in Drive is **not** downloaded
again. Corrections need a new file name. See [nutrient file names](data-conventions.md#nutrient-data-files).

The summary at the end lists files it didn't recognize or skipped. Check it for lab files saved in some other
format.

## 2. Create the web export

```bash
cd scripts
./quarterly-run-file.sh 2026-3rd-quarter.0
```

This writes one file with every site and region, `reports/web-export-quarterly-reports/2026-3rd-quarter.0.tsv`.
The full log goes to `scripts/logs/<date>.2026-3rd-quarter.0.txt`, and a summary of errors and warnings,
oldest first, is printed in the terminal.

Errors that stop the export:

- An Enterococcus value that isn't a number or `<10` (see [Enterococcus](data-conventions.md#enterococcus)).
- A reported site that isn't in Site Codes, or has no Region.

Most other errors are long-standing problems in old nutrient files and are expected. The issues to look at are
the ones dated in the new quarter, such as nutrient samples with no matching field sample, or samples still
marked "nutrient data pending". Report those to the QA team.

## 3. Create the spreadsheet

```bash
./scripts/create-spreadsheet.sh 2026-3rd-quarter.0
```

This turns the TSV into `reports/web-export-quarterly-reports/hui-thru-2026-3rd-quarter.0.xlsx`. It starts from
`web-export-starting-file.xlsx` in the same folder, which holds the "meta data" sheet: what each column means,
its units and method, and the Region codes. Edit that file to change the metadata.

## 4. Create the Aqualink data

```bash
cd scripts/aqualink
./run-create-aqualink-data.sh 2026-3rd-quarter.0
```

This writes `scripts/aqualink/aqualink-data.2026-3rd-quarter.0.csv` from the web export. To upload it, follow
"Adding the Quarterly Data" in the
[Aqualink documentation](https://docs.google.com/document/d/1IcobHnTH2n_7RBVDyTM-baSsl9KyGMpZdfEPDLGka-w/edit).
Enterococcus is not sent to Aqualink yet.

## 5. Update WQX

See [wqx.md](wqx.md).

## 6. Commit and tag

Commit the imported data and everything created for the release: the TSV and xlsx, the Aqualink CSV, the logs,
the WQX load files and the WQP download. Then tag the commit and push the tag:

```bash
git tag -a v26.3.0 -m "3rd quarter 2026 web export"
```

```bash
git push origin v26.3.0
```

Tags are `v<two-digit year>.<quarter>.0`, with the message "`<nth>` quarter `<year>` web export".

## 7. Distribute

Send `hui-thru-2026-3rd-quarter.0.xlsx` to the places listed under "Distribute the Web Export Data" in the
Google Doc: the shared drive folder for website uploads, the Hui website, PacIOS, the data team and Zenodo.
