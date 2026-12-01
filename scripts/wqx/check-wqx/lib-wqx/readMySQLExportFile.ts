import * as fs from 'fs';

// Despite the file name, this reads a web export file (ex: 2026-3rd-quarter.0.tsv, or 2023-3rd-quarter.1.all-areas.tsv before 2026),
// which used to be dumped from the MySQL database.

// a type rather than an interface so it can be used where a Record<string, string> is expected
export type WebExportSample = {
  SampleID: string;
  SiteName: string;
  Location: string;
  Session: string;
  Date: string;   // MM/DD/YY
  Time: string;
  Temp: string;
  Salinity: string;
  DO: string;
  'DO%': string;
  pH: string;
  Turbidity: string;
  TotalN: string;
  TotalP: string;
  Phosphate: string;
  Silicate: string;
  NNN: string;
  NH4: string;
  Lat: string;
  Long: string;
  QA_Issues: string;
};


// returns an object with keys of SITECODE-MM/DD/YY, ex: 'RNS-06/05/18'
export const readWebExportFile = function(webExportFile: string): Record<string, WebExportSample> {
  const siteSamples: WebExportSample[] = [];
  const locDateHash: Record<string, WebExportSample> = {};

  const contents = fs.readFileSync(webExportFile, 'utf8')
  const lines = contents.split("\n");
  // Columns are found by their header names, so files from before and after the Region and
  // Enterococcus columns were added can both be read.
  const header = lines[0].split("\t").map(name => name.trim());
  const column = (name: string): number => {
    const index = header.indexOf(name);
    if (index === -1) {
      throw new Error(`web export file ${webExportFile} has no "${name}" column`);
    }
    return index;
  };
  const columns: Record<keyof WebExportSample, number> = {
    SampleID:  column('SampleID'),
    SiteName:  column('SiteName'),
    Location:  column('Station'),
    Session:   column('Session'),
    Date:      column('Date'),
    Time:      column('Time'),
    Temp:      column('Temp'),
    Salinity:  column('Salinity'),
    DO:        column('DO'),
    'DO%':     column('DO_sat'),
    pH:        column('pH'),
    Turbidity: column('Turbidity'),
    TotalN:    column('TotalN'),
    TotalP:    column('TotalP'),
    Phosphate: column('Phosphate'),
    Silicate:  column('Silicate'),
    NNN:       column('NNN'),
    NH4:       column('NH4'),
    Lat:       column('Lat'),
    Long:      column('Long'),
    QA_Issues: column('QA issues or comments'),
  };
  for (let i = 1; i < lines.length; ++i) {
      const pieces = lines[i].split("\t");
      if (pieces.length > 4) {  // skip a short last line
        const sample = {} as WebExportSample;
        for (const key of Object.keys(columns) as (keyof WebExportSample)[]) {
          sample[key] = (pieces[columns[key]] ?? '').replace(/\r$/, '');
        }
        siteSamples.push(sample);
      }
  }

  for (const siteSample of siteSamples) {
    //console.log("siteSample " + util.inspect(siteSample, false, null));
    const hashID = siteSample.Location + "-" + siteSample.Date;
    locDateHash[hashID] = siteSample;
  }
  //console.log("sites " + util.inspect(locDateHash, false, null));
  return locDateHash;
};
