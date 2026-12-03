# Data conventions

Rules the scripts rely on. When the data doesn't follow them, the scripts report an error or warning.

## Site Codes sheet

The scripts find the Site Codes columns by their header names, so columns can be moved or added. The required
columns are Hui ID, Status, Area, Site Name, Lat and Long. Aqualink ID and Region are also read.

**Region** sets which region a site is reported in:

| Code | Region |
|---|---|
| WM | West Maui |
| SM | South Maui |
| LN | Lana'i |
| MK | Moloka'i |

Leave Region blank for sites that aren't reported. Any other value is an error, and the web export stops if
a site with data has no Region. Region replaces the old "Report Constants" sheet, which is no longer used.

Region also sets the site's HUC 8 code when it is added to WQX (see [wqx.md](wqx.md#new-sites)).

If a Hui ID appears on more than one row, the last row is used and there is a warning.

## Team sheets

Team tab columns are read by position. Column AL is Enterococcus. Column E is Sed_Sample in the Maui tabs and
ENT_Sample in the Moloka'i tab.

## Enterococcus

Enterococcus is measured with IDEXX Enterolert at a 1:10 dilution, so values are 10 times the Enterolert table
value (10, 20, 31, 41, 52, ...), and the detection limit is `<10`.

| In the sheet | In the export |
|---|---|
| blank | blank |
| `<10` (spaces allowed) | 0 |
| a number, with or without thousands separators (`1,106.0`) | the number |
| anything else, including `<1` | an error, and the export stops |

`<1` is rejected because it is the undiluted scale: it means a value was entered without the 10 times dilution
factor.

The spreadsheet metadata describes it as cfu/100mL, IDEXX Enterolert, detection limit <10 MPN, with values
below the detection limit reported as 0.

## Nutrient data files

Nutrient files from the lab are in the nutrient data folder in Google Drive, under one folder per region
(West-Maui, South-Maui, Lanai, Molokai). The import saves them in `data/nutrient-data/<region>/` as CSV. Both
.xls and .xlsx files are read.

Corrections are made by saving a new file, not by editing the original:

| File name | Meaning |
|---|---|
| `MNMRC_260224_2_Molokai.xlsx` | the original |
| `MNMRC_260224_2_Molokai_rev.xlsx` | a corrected version, which replaces the original |
| `MNMRC_260224_2_Molokai_rev2.xlsx` | a later correction, which replaces `_rev` |
| `....fixed.xls` | older corrections, which also replace the original |

The import removes the local file a revision replaces. Files with `.bad.`, `.orig` or `_original` in the name
are skipped.

Sample IDs in the nutrient files must match the team sheets: site code, then date as YYMMDD, then `-N-1`, for
example `MKL260213-N-1`. `-N-2` is a replicate and is skipped. Samples that don't match a field sample are
reported, so typos in either place show up as errors.
