/**
 * FR-B1: Google Form -> 申請 sheet.
 */

/**
 * Run from the editor. Creates the form on first run (its ID is kept in
 * Script Properties), then refreshes the dropdown choices and the
 * form-submit trigger. Run again after editing the スタッフ sheet.
 */
function setupForm() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const props = PropertiesService.getScriptProperties();

  let form = null;
  const formId = props.getProperty(PROPS.FORM_ID);
  if (formId) {
    try {
      form = FormApp.openById(formId);
    } catch (err) {
      console.warn('Stored form not found, creating a new one: ' + err);
    }
  }
  if (!form) {
    form = FormApp.create(FORM.TITLE);
    buildForm_(form);
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
    props.setProperty(PROPS.FORM_ID, form.getId());
  }

  syncChoices_(form);
  installSubmitTrigger_(ss);
  console.log('setupForm done. Form URL: ' + form.getPublishedUrl());
}

function buildForm_(form) {
  const q = FORM.QUESTIONS;
  form.setDescription(FORM.DESCRIPTION).setConfirmationMessage(FORM.CONFIRMATION);

  form.addListItem().setTitle(q.STORE).setRequired(true);
  form.addListItem().setTitle(q.APPLICANT).setRequired(true);
  form.addTextItem().setTitle(q.BRAND).setRequired(true);
  form.addListItem().setTitle(q.ITEM).setChoiceValues(ITEM_CATEGORIES).setRequired(true);
  form.addListItem().setTitle(q.CONDITION).setChoiceValues(CONDITIONS).setRequired(true);
  form.addTextItem().setTitle(q.AMOUNT).setRequired(true)
    .setHelpText('半角数字で入力してください（例：35000）')
    .setValidation(FormApp.createTextValidation()
      .setHelpText('正の整数で入力してください')
      .requireWholeNumber()
      .build());
}

/** Dropdowns that come from the spreadsheet / config. */
function syncChoices_(form) {
  const staff = getStaffNames_();
  if (staff.length === 0) throw new Error('スタッフシートに名前を入力してから実行してください');

  const choices = {};
  choices[FORM.QUESTIONS.STORE] = STORES;
  choices[FORM.QUESTIONS.APPLICANT] = staff;

  form.getItems(FormApp.ItemType.LIST).forEach(function (item) {
    const values = choices[item.getTitle()];
    if (values) item.asListItem().setChoiceValues(values);
  });
}

function installSubmitTrigger_(ss) {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'handleFormSubmit'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('handleFormSubmit').forSpreadsheet(ss).onFormSubmit().create();
}

/**
 * Installable trigger (spreadsheet "on form submit").
 * Writes one row to 申請 with a new request ID (FR-B1) and decides
 * whether approval is needed (FR-B2), then posts to Slack: the request ID
 * to the applicant (FR-B1) and, if needed, the approval buttons (FR-B2).
 */
function handleFormSubmit(e) {
  const q = FORM.QUESTIONS;
  const answer = function (title) {
    const values = e.namedValues[title];
    return values && values[0] !== undefined ? String(values[0]).trim() : '';
  };

  const amount = Number(answer(q.AMOUNT));
  if (!(amount > 0)) throw new Error('Invalid amount: ' + answer(q.AMOUNT));

  const timestamp = e.range ? e.range.getValues()[0][0] : null;
  const submittedAt = timestamp instanceof Date ? timestamp : new Date();
  const needsApproval = amount >= getThreshold_();

  const sheet = getSheet_(SHEETS.REQUESTS);
  const c = COLUMNS.REQUESTS;
  const request = {
    store: answer(q.STORE),
    applicant: answer(q.APPLICANT),
    brand: answer(q.BRAND),
    item: answer(q.ITEM),
    condition: answer(q.CONDITION),
    amount: amount,
    needsApproval: needsApproval,
    status: needsApproval ? STATUS.PENDING : STATUS.RECORDED_ONLY,
  };

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    request.id = nextRequestId_(sheet, submittedAt);
    const row = new Array(HEADERS.REQUESTS.length).fill('');
    row[c.ID - 1] = request.id;
    row[c.SUBMITTED_AT - 1] = submittedAt;
    row[c.STORE - 1] = request.store;
    row[c.APPLICANT - 1] = request.applicant;
    row[c.BRAND - 1] = request.brand;
    row[c.ITEM - 1] = request.item;
    row[c.CONDITION - 1] = request.condition;
    row[c.AMOUNT - 1] = request.amount;
    row[c.NEEDS_APPROVAL - 1] = needsApproval ? NEEDS_APPROVAL.YES : NEEDS_APPROVAL.NO;
    row[c.STATUS - 1] = request.status;
    sheet.appendRow(row);
    request.row = sheet.getLastRow();
    console.log('Request recorded: ' + request.id + ' (' + request.status + ')');
  } finally {
    lock.releaseLock();
  }

  // Slack calls happen after the lock is released; the row is already saved,
  // so a Slack failure fails this execution without losing the request.
  notifyApplicant_(request);
  if (needsApproval) {
    const ts = requestApproval_(request);
    setRequestSlackTs_(request.row, ts);
  }
}

/** B-YYYYMMDD-NNN, NNN = per-day sequence. Call while holding the script lock. */
function nextRequestId_(sheet, date) {
  const day = Utilities.formatDate(date, Session.getScriptTimeZone(), 'yyyyMMdd');
  const prefix = REQUEST_ID_PREFIX + '-' + day + '-';
  const lastRow = sheet.getLastRow();
  let max = 0;
  if (lastRow >= 2) {
    sheet.getRange(2, COLUMNS.REQUESTS.ID, lastRow - 1, 1).getValues().forEach(function (r) {
      const id = String(r[0]);
      if (id.indexOf(prefix) === 0) max = Math.max(max, Number(id.slice(prefix.length)) || 0);
    });
  }
  return prefix + String(max + 1).padStart(3, '0');
}
