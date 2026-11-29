/**
 * Demo helpers: a spreadsheet menu to clear rehearsal data before a demo.
 */

/** Simple trigger: adds the デモ menu when the spreadsheet is opened. */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu(DEMO_MENU.MENU)
    .addItem(DEMO_MENU.RESET_ITEM, 'resetDemoData')
    .addToUi();
}

/**
 * Run from the spreadsheet menu デモ > データをリセット.
 * Clears 申請, 承認記録 and the form responses; keeps settings, the form,
 * the trigger and Slack messages.
 *
 * The confirm dialog only works in the spreadsheet UI. Run from the editor,
 * getUi() throws before anything is deleted, which is the intended guard.
 */
function resetDemoData() {
  const ui = SpreadsheetApp.getUi();
  if (ui.alert(DEMO_MENU.RESET_TITLE, DEMO_MENU.RESET_CONFIRM, ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;

  const counts = [];
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // no form submit or button click while clearing
  try {
    counts.push([SHEETS.REQUESTS, clearDataRows_(getSheet_(SHEETS.REQUESTS))]);
    counts.push([SHEETS.APPROVALS, clearDataRows_(getSheet_(SHEETS.APPROVALS))]);

    const props = PropertiesService.getScriptProperties();
    const formId = props.getProperty(PROPS.FORM_ID);
    if (formId) {
      FormApp.openById(formId).deleteAllResponses();
      responseSheets_(formId).forEach(function (sheet) {
        counts.push([sheet.getName(), deleteDataRows_(sheet)]);
      });
    }
    props.deleteProperty(PROPS.LAST_DOPOST);
  } finally {
    lock.releaseLock();
  }

  const summary = counts.map(function (c) { return c[0] + '：' + c[1] + ' 行'; }).join('\n');
  console.log('resetDemoData done. ' + summary.replace(/\n/g, ', '));
  ui.alert(DEMO_MENU.RESET_DONE, summary, ui.ButtonSet.OK);
}

/**
 * Clears values below the header, keeping column formats (amount, dates, ts as text).
 * Safe for 申請 / 承認記録: rows are added with appendRow, which uses the first empty row.
 */
function clearDataRows_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;
  sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).clearContent();
  return lastRow - 1;
}

/**
 * Deletes rows below the header. Used for the form response sheet: deleting
 * (not just clearing) avoids new responses landing below a gap of empty rows.
 */
function deleteDataRows_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;
  // Sheets refuses to delete every non-frozen row, so keep one empty row.
  if (lastRow === sheet.getMaxRows()) sheet.insertRowAfter(lastRow);
  sheet.deleteRows(2, lastRow - 1);
  return lastRow - 1;
}

/** Sheets in this spreadsheet that receive responses from our form. */
function responseSheets_(formId) {
  return SpreadsheetApp.getActiveSpreadsheet().getSheets().filter(function (sheet) {
    const url = sheet.getFormUrl();
    return url && FormApp.openByUrl(url).getId() === formId;
  });
}
