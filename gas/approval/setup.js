/**
 * Run from the editor: creates the sheets and header rows.
 * Safe to run again: existing sheets and data are left untouched,
 * only missing sheets / empty header rows are filled in.
 */
function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('No active spreadsheet: is this project bound to a spreadsheet?');

  Object.keys(SHEETS).forEach(function (key) {
    const sheet = ss.getSheetByName(SHEETS[key]) || ss.insertSheet(SHEETS[key]);
    if (sheet.getLastRow() === 0) {
      const headers = HEADERS[key];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
  });

  const settings = ss.getSheetByName(SHEETS.SETTINGS);
  if (settings.getLastRow() === 1) {
    settings.getRange(2, 1, DEFAULT_SETTINGS.length, DEFAULT_SETTINGS[0].length)
      .setValues(DEFAULT_SETTINGS);
  }

  const requests = ss.getSheetByName(SHEETS.REQUESTS);
  requests.getRange(2, COLUMNS.REQUESTS.AMOUNT, requests.getMaxRows() - 1, 1)
    .setNumberFormat('#,##0');
  requests.getRange(2, COLUMNS.REQUESTS.SUBMITTED_AT, requests.getMaxRows() - 1, 1)
    .setNumberFormat('yyyy-mm-dd hh:mm:ss');
  const approvals = ss.getSheetByName(SHEETS.APPROVALS);
  approvals.getRange(2, COLUMNS.APPROVALS.DECIDED_AT, approvals.getMaxRows() - 1, 1)
    .setNumberFormat('yyyy-mm-dd hh:mm:ss');

  console.log('setupSheets done: ' + ss.getName() + ' (' + Session.getScriptTimeZone() + ')');
}
