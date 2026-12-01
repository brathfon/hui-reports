import * as fs from 'fs';
import * as path from 'path';
import { IssueLog, defaultIssueLog } from './issues';

export interface Site {
  Hui_ID: string;        // Hui_ID header in spreadsheet
  siteCode: string;      // some scripts expect for Hui_ID
  Status: string;
  Area: string;
  Site_Name: string;
  long_name: string;     // some scripts expect long_name (from db)
  Station_Name: string;
  Display_Name: string;
  DOH_ID: string;
  Surfrider_ID: string;
  Lat: string;           // ex: 20.994222
  lat: string;           // some scripts expect lower case (from db)
  Long: string;          // ex: -156.667417
  lon: string;           //  some scripts expect lower case (from db)
  Aqualink_ID: string;   // the ID that Aqualink assigned our sites when they were added
  Region: string;        // report region code, one of REGIONS (blank for sites that are not reported)
}

// key is the hui site id like "RNS"
export type Sites = Record<string, Site>;

// The report region codes allowed in the Region column, and their names
export const REGIONS: Record<string, string> = {
  WM: 'West Maui',
  SM: 'South Maui',
  LN: "Lana'i",
  MK: "Moloka'i",
};

// Columns that must be in the header row. The others (Aqualink ID, Region) are optional so older
// copies of the sheet, such as the WQX test data, can still be read.
const REQUIRED_COLUMNS = ['Hui ID', 'Status', 'Area', 'Site Name', 'Lat', 'Long'];

const parseSiteGdriveSheet = function(siteGdriveSheet: string, issues: IssueLog): Sites {

  // attribute will the be hui site id like "RNS" and value will be a object of key values of site information
  const sites: Sites = {};
  const filename = path.basename(siteGdriveSheet);

  const contents = fs.readFileSync(siteGdriveSheet, 'utf8')
  const lines = contents.split(/\r\n|\r|\n/);

  // The first line is a header. The columns are found by their header names, so columns can be added
  // or moved in the sheet.
  // Hui ID  Status  Area    Site Name       Station Name    Display Name    DOH ID  Surfrider ID    Lat     Long    Aqualink ID     Region
  // PFF     Active  Polanui 505 Front Street                505 Front St                    20.86732        -156.67605      3411    WM
  const header = lines[0].split("\t").map(name => name.trim());
  const missing = REQUIRED_COLUMNS.filter(name => ! header.includes(name));
  if (missing.length > 0) {
    issues.error('site-sheet-columns', `missing column(s) ${missing.join(', ')} in the header row`, { source: `${filename} line 1` });
    return sites;
  }

  for (let i = 1; i < lines.length; ++i) {
    const line = lines[i];
    if (line.trim() === "") {  // blank lines, such as at the end of the file, are expected
      continue;
    }

    const pieces = line.split("\t");
    // The Sheets API leaves off empty cells at the end of a row, so a row can be shorter than the header
    if (pieces.length > header.length) {
      issues.error('site-sheet-columns',
        `unexpected number of columns: ${pieces.length}. Expecting at most ${header.length}. Line: ${line}`,
        { source: `${filename} line ${i + 1}` });
      continue;
    }
    const cell = (name: string): string => {
      const index = header.indexOf(name);
      return index === -1 ? '' : (pieces[index] ?? '').trim();
    };

    const obj: Site = {
      Hui_ID:        cell('Hui ID'),
      siteCode:      cell('Hui ID'),
      Status:        cell('Status'),
      Area:          cell('Area'),
      Site_Name:     cell('Site Name'),
      long_name:     cell('Site Name'),
      Station_Name:  cell('Station Name'),
      Display_Name:  cell('Display Name'),
      DOH_ID:        cell('DOH ID'),
      Surfrider_ID:  cell('Surfrider ID'),
      Lat:           cell('Lat'),
      lat:           cell('Lat'),
      Long:          cell('Long'),
      lon:           cell('Long'),
      Aqualink_ID:   cell('Aqualink ID'),
      Region:        cell('Region'),
    };

    // some of the sites in the table have no Hui ID, and we are not interested in them
    if (obj.Hui_ID === "") {
      continue;
    }

    if (obj.Region !== "" && ! REGIONS[obj.Region]) {
      issues.error('site-sheet-region',
        `site ${obj.Hui_ID} has Region "${obj.Region}". Expecting one of ${Object.keys(REGIONS).join(', ')}.`,
        { source: `${filename} line ${i + 1}` });
    }

    if (sites[obj.Hui_ID]) {
      issues.warning('site-sheet-duplicate',
        `Hui ID ${obj.Hui_ID} appears more than once. Only this last row is used.`,
        { source: `${filename} line ${i + 1}` });
    }

    // create a key-value pair of the hui_abv and the site data for easy of lookup
    sites[obj.Hui_ID] = obj;
  }

  return sites;
};


export const readSiteGdriveSheet = function(siteGdriveSheet: string, issues: IssueLog = defaultIssueLog): Sites {

  return parseSiteGdriveSheet(siteGdriveSheet, issues);

}
