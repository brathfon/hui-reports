//************************************************************************************************
// Reads station.tsv, the Hui's monitoring locations downloaded from the Water Quality Portal (WQP)
// by scripts/wqx/download-wqp-results.sh. WQP publishes the monitoring locations in WQX, so this is
// the list of sites that results can be loaded for.
//************************************************************************************************

import * as fs from 'fs';
import * as path from 'path';
import { IssueLog } from './issues';

export interface WQPStation {
  Monitoring_Location_ID: string;    // Hui id, ex: KCP (WQP's MonitoringLocationIdentifier without the organization prefix)
  Monitoring_Location_Name: string;
  Latitude: string;                  // ex: 20.7274340000
  Longitude: string;                 // ex: -156.4500770000
  HUC: string;                       // HUC 8 code, ex: 20020000 for Maui
}

// key is the Hui site id, ex: KCP
export type WQPStations = Record<string, WQPStation>;

const REQUIRED_COLUMNS = ['OrganizationIdentifier', 'MonitoringLocationIdentifier', 'MonitoringLocationName',
                          'LatitudeMeasure', 'LongitudeMeasure', 'HUCEightDigitCode'];

export const readWQPStationFile = function (stationFile: string, issues: IssueLog): WQPStations {

  const stations: WQPStations = {};
  const filename = path.basename(stationFile);

  const lines = fs.readFileSync(stationFile, 'utf8').split(/\r\n|\r|\n/);
  const header = lines[0].split('\t').map(name => name.trim());
  const missing = REQUIRED_COLUMNS.filter(name => ! header.includes(name));
  if (missing.length > 0) {
    issues.error('wqp-station-columns', `missing column(s) ${missing.join(', ')} in the header row`, { source: `${filename} line 1` });
    return stations;
  }

  for (let i = 1; i < lines.length; ++i) {
    if (lines[i].trim() === '') {
      continue;
    }
    const pieces = lines[i].split('\t');
    const cell = (name: string): string => (pieces[header.indexOf(name)] ?? '').trim();

    // ex: HUIWAIOLA_WQX-KCP
    const prefix = cell('OrganizationIdentifier') + '-';
    const fullID = cell('MonitoringLocationIdentifier');
    const id = fullID.startsWith(prefix) ? fullID.slice(prefix.length) : fullID;

    stations[id] = {
      Monitoring_Location_ID:   id,
      Monitoring_Location_Name: cell('MonitoringLocationName'),
      Latitude:                 cell('LatitudeMeasure'),
      Longitude:                cell('LongitudeMeasure'),
      HUC:                      cell('HUCEightDigitCode'),
    };
  }

  return stations;
};
