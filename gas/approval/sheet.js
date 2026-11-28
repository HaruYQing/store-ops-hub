/**
 * Read helpers for the bound spreadsheet.
 */

function getSheet_(name) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sheet) throw new Error('Sheet not found: ' + name + ' (run setupSheets first)');
  return sheet;
}

/** 設定 sheet as { 項目: 値 }. */
function getSettings_() {
  const rows = getSheet_(SHEETS.SETTINGS).getDataRange().getValues().slice(1);
  const settings = {};
  rows.forEach(function (row) {
    if (row[0] !== '') settings[row[0]] = row[1];
  });
  return settings;
}

function getThreshold_() {
  const value = Number(getSettings_()[SETTING_KEYS.THRESHOLD]);
  if (!(value > 0)) throw new Error('設定シートの「' + SETTING_KEYS.THRESHOLD + '」が正しく設定されていません');
  return value;
}

/** Names in the スタッフ sheet, used as the form's 申請者 choices. */
function getStaffNames_() {
  return getSheet_(SHEETS.STAFF).getDataRange().getValues().slice(1)
    .map(function (row) { return String(row[0]).trim(); })
    .filter(function (name) { return name !== ''; });
}
