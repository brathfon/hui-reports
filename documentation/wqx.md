# WQX and the Water Quality Portal

The Hui's data is loaded into EPA's Water Quality Exchange (WQX) using WQX Web at
[cdx.epa.gov](https://cdx.epa.gov/). WQX then publishes it to the Water Quality Portal (WQP). The organization ID
is `HUIWAIOLA_WQX`.

The scripts compare the team sheets and nutrient data with what is already in WQX, and write files with only
the changes to load.

All commands below are run in `scripts/wqx`.

## 1. Download what is in WQX now

```bash
./download-wqp-results.sh 20261130a-wqx-3rd-quarter-2026-sync-prep
```

This downloads the Hui's results (`resultphyschem.tsv`) and monitoring locations (`station.tsv`) from WQP into
`check-wqx/wqx-wqp-downloads/<folder>`, in a few seconds. Name the folder `<date><letter>-wqx-<quarter>-sync-prep`;
the letter (a, b, ...) separates more than one download on the same day.

The script shows the newest activity date and the last WQX change. WQP takes a while to pick up changes from
WQX, so check that the last load has made it in before going on.

## 2. Create the load files

```bash
./run-create-wqx-activities-and-results.sh 20261130a-wqx-3rd-quarter-2026-sync-prep 2026-3rd-quarter.0
```

This writes the files to load into `load-files/`. Only the files that are needed are written:

| File | Contents |
|---|---|
| `2026-3rd-quarter.0.add-sites.csv` | Sites used in the other files that aren't in WQX yet |
| `2026-3rd-quarter.0.delete.txt` | Activities to delete: samples removed from the sheets, or results QA'ed out since they were loaded |
| `2026-3rd-quarter.0.existing-update.txt` | Samples already in WQX whose data changed |
| `2026-3rd-quarter.0.new-add.txt` | Samples not in WQX yet |

The issue summary says which files to load first. It also warns when a site's name or location in Site Codes
doesn't match WQX; fix one of them so they match.

## 3. Load the files into WQX Web

Load them in the order below. Keep "Ignore First Row of Import File?" checked for each one. After each
import, use **Export & Submit to CDX**, then **Continue**.

1. **add-sites**: Import & Submit → Import Monitoring Locations (into the staging area).
   - Import configuration: "Hui Monitoring Locations - v3".
   - Type of File: CSV (Comma delimited).
   - Choose "This file contains new data only (i.e. not in WQX)".
   - See [New sites](#new-sites).
2. **delete**: Import & Submit → Import a batch of IDs for records to delete from WQX → Import a File of
   Activity IDs to be deleted.
   - Type of File: Text (Tab delimited).
   - Organization ID: HUIWAIOLA_WQX.
   - This deletes the activities and their results. It goes before the update because the update adds back
     the results that weren't QA'ed out.
3. **existing-update**: Import & Submit → Import Results and Activities (into the staging area).
   - Import configuration: "Hui Physical/Chemical - v3".
   - Choose "This file may contain new and/or existing data".
4. **new-add**: the same as existing-update, but choose "This file contains new data only".

Changes take about 3 to 10 days to show up in WQP.

## New sites

Results can only be loaded for sites (monitoring locations) that are already in WQX. When the load files use a
site that isn't, the script writes it to the add-sites file. This happened when the Lana'i and Moloka'i sites
were added.

The add-sites file has five columns: Monitoring Location ID, Name, Latitude, Longitude and HUC 8. HUC 8 is the
USGS hydrologic unit code. In Hawai'i each island is one HUC 8, and the script sets it from the site's Region:

| Region | HUC 8 |
|---|---|
| WM, SM (Maui) | 20020000 |
| LN (Lana'i) | 20040000 |
| MK (Moloka'i) | 20050000 |

The import configuration sets the other monitoring location values, which are the same for every Hui site:
BEACH Program Site-Ocean, GPS-Unspecified, WGS84, US, HI, county 009 (Maui County, which includes Lana'i and
Moloka'i).

To add a site that has no data yet, add it to Site Codes with its Region; it is added to WQX with its first
results.

## Import configurations

WQX Web import configurations tell it how to read each file. The ones the Hui uses are exported to
`import-configurations/` so they can be imported into another WQX Web account (Setup → Import Configurations).

| File | Used for |
|---|---|
| `Hui Physical:Chemical - v3.cfg` | The delete, existing-update and new-add files |
| `Hui Monitoring Locations - v3.cfg` | The add-sites file |
| `Hui Monitoring Locations from gDrive - v2.cfg` | The old site file, which had no HUC 8 column; HUC 8 was set on the import page |

When a configuration is changed in WQX Web, export it again and commit it.

## Checking the load

Once WQP has picked up the load, download again into a new folder, for example
`20261215a-wqx-3rd-quarter-2026-post-load`, and run step 2 with it. If everything loaded, no load files are
written.

To compare a web export with a WQP download result by result:

```bash
./check-wqx/find-diffs-hui-webexport-vs-epa-wqp.ts --web ../../reports/web-export-quarterly-reports/2026-3rd-quarter.0.tsv --rpc check-wqx/wqx-wqp-downloads/<folder>/resultphyschem.tsv
```
