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

function getChannel_() {
  const channel = String(getSettings_()[SETTING_KEYS.CHANNEL] || '').trim();
  if (!channel) throw new Error('設定シートの「' + SETTING_KEYS.CHANNEL + '」が設定されていません');
  return channel;
}

/** Slack user IDs in the 承認者 sheet (ADR-000 check #2, mentions in FR-B2). */
function getApproverIds_() {
  return getSheet_(SHEETS.APPROVERS).getDataRange().getValues().slice(1)
    .map(function (row) { return String(row[1]).trim(); })
    .filter(function (id) { return id !== ''; });
}

/** Slack user ID of a staff member by name, or '' if not registered. */
function findStaffSlackId_(name) {
  const row = getSheet_(SHEETS.STAFF).getDataRange().getValues().slice(1)
    .find(function (r) { return String(r[0]).trim() === name; });
  return row ? String(row[2]).trim() : '';
}

/**
 * ts looks like "1764312345.678909" (16 digits). Stored as plain text:
 * as a number, Sheets keeps only 15 significant digits and the ts breaks.
 */
function setRequestSlackTs_(rowNumber, ts) {
  getSheet_(SHEETS.REQUESTS).getRange(rowNumber, COLUMNS.REQUESTS.SLACK_TS)
    .setNumberFormat('@')
    .setValue(String(ts));
}

/** Names in the スタッフ sheet, used as the form's 申請者 choices. */
function getStaffNames_() {
  return getSheet_(SHEETS.STAFF).getDataRange().getValues().slice(1)
    .map(function (row) { return String(row[0]).trim(); })
    .filter(function (name) { return name !== ''; });
}
