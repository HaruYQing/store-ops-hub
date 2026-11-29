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

/** 承認者 sheet as [{ name, slackId }]. */
function getApprovers_() {
  return getSheet_(SHEETS.APPROVERS).getDataRange().getValues().slice(1)
    .map(function (row) { return { name: String(row[0]).trim(), slackId: String(row[1]).trim() }; })
    .filter(function (a) { return a.slackId !== ''; });
}

/** Slack user IDs in the 承認者 sheet (ADR-000 check #2, mentions in FR-B2). */
function getApproverIds_() {
  return getApprovers_().map(function (a) { return a.slackId; });
}

/** { row, request } for a request ID, or null. request has the same shape as in handleFormSubmit. */
function findRequest_(id) {
  const values = getSheet_(SHEETS.REQUESTS).getDataRange().getValues();
  const c = COLUMNS.REQUESTS;
  for (let i = 1; i < values.length; i++) {
    const r = values[i];
    if (String(r[c.ID - 1]) !== id) continue;
    return {
      row: i + 1,
      request: {
        id: id,
        store: r[c.STORE - 1],
        applicant: r[c.APPLICANT - 1],
        brand: r[c.BRAND - 1],
        item: r[c.ITEM - 1],
        condition: r[c.CONDITION - 1],
        amount: r[c.AMOUNT - 1],
        needsApproval: r[c.NEEDS_APPROVAL - 1] === NEEDS_APPROVAL.YES,
        status: r[c.STATUS - 1],
        slackTs: String(r[c.SLACK_TS - 1]),
      },
    };
  }
  return null;
}

function setRequestStatus_(rowNumber, status) {
  getSheet_(SHEETS.REQUESTS).getRange(rowNumber, COLUMNS.REQUESTS.STATUS).setValue(status);
}

/** FR-B3: one row per decision, append only. */
function appendApproval_(id, decision, deciderName, deciderSlackId, decidedAt) {
  const c = COLUMNS.APPROVALS;
  const row = new Array(HEADERS.APPROVALS.length).fill('');
  row[c.ID - 1] = id;
  row[c.DECISION - 1] = decision;
  row[c.DECIDED_BY - 1] = deciderName;
  row[c.DECIDED_BY_SLACK_ID - 1] = deciderSlackId;
  row[c.DECIDED_AT - 1] = decidedAt;
  getSheet_(SHEETS.APPROVALS).appendRow(row);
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
