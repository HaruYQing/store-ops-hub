/**
 * FR-B3: Slack button click -> doPost (Web App).
 *
 * GAS cannot read request headers, so the Slack signature cannot be verified.
 * ADR-000 option A: process a click only if all three checks pass:
 *   1. payload.token matches the verification token
 *   2. the clicker is in the 承認者 sheet
 *   3. the request is still 承認待ち (no double approval)
 * Also, the clicked message must be the one recorded for the request (stale buttons).
 * Everything runs before doPost returns, inside Slack's 3-second window.
 */
function doPost(e) {
  let payload = null;
  let outcome = 'unknown';
  try {
    payload = JSON.parse((e && e.parameter && e.parameter.payload) || '{}');
    outcome = handleAction_(payload);
  } catch (err) {
    outcome = 'error: ' + err;
    replyEphemeral_(payload, REPLIES.ERROR);
  }
  saveLastDoPost_(payload, outcome);
  return ContentService.createTextOutput('');
}

/** Returns a short outcome string for the debug log. */
function handleAction_(payload) {
  if (payload.type !== 'block_actions' || !payload.actions || !payload.actions[0]) return 'ignored';

  // Check 1. If Slack no longer sends `token`, this fails closed (ADR-000: stop and report).
  const expected = PropertiesService.getScriptProperties().getProperty(PROPS.SLACK_VERIFICATION_TOKEN);
  if (!payload.token) {
    replyEphemeral_(payload, REPLIES.NOT_VERIFIED);
    return 'rejected: payload has no token field';
  }
  if (!expected || payload.token !== expected) {
    replyEphemeral_(payload, REPLIES.NOT_VERIFIED);
    return 'rejected: token mismatch';
  }

  const action = payload.actions[0];
  const decision = DECISIONS[action.action_id];
  if (!decision) return 'ignored: unknown action ' + action.action_id;

  // Check 2.
  const clickerId = payload.user && payload.user.id;
  const approver = getApprovers_().find(function (a) { return a.slackId === clickerId; });
  if (!approver) {
    replyEphemeral_(payload, REPLIES.NOT_APPROVER);
    return 'rejected: not an approver';
  }

  const requestId = action.value;
  const decidedAt = new Date();
  let found = null;

  const lock = LockService.getScriptLock();
  lock.waitLock(2000);
  try {
    found = findRequest_(requestId);
    if (!found) {
      replyEphemeral_(payload, REPLIES.NOT_FOUND);
      return 'rejected: request not found ' + requestId;
    }
    // The button must be on the message recorded for this request. Request IDs restart
    // after resetDemoData, so an older message can carry the same ID as a new request.
    const clickedTs = (payload.container && payload.container.message_ts) || (payload.message && payload.message.ts);
    if (!clickedTs || String(clickedTs) !== found.request.slackTs) {
      replyEphemeral_(payload, REPLIES.STALE_MESSAGE);
      return 'rejected: stale message for ' + requestId;
    }
    // Check 3.
    if (found.request.status !== STATUS.PENDING) {
      replyEphemeral_(payload, REPLIES.ALREADY_DONE);
      return 'rejected: already ' + found.request.status;
    }
    setRequestStatus_(found.row, decision.status);
    appendApproval_(requestId, decision.status, approver.name, approver.slackId, decidedAt);
  } finally {
    lock.releaseLock();
  }

  replaceWithResult_(payload, found.request, decision, approver, decidedAt);
  notifyResult_(found.request, decision, approver);
  return 'ok: ' + requestId + ' ' + decision.status;
}

/**
 * doPost logs are not visible in the Executions page (spike finding),
 * so the last outcome is kept in a Script Property. Read it with showLastDoPost().
 */
function saveLastDoPost_(payload, outcome) {
  try {
    PropertiesService.getScriptProperties().setProperty(PROPS.LAST_DOPOST, JSON.stringify({
      at: new Date().toISOString(),
      action: payload && payload.actions && payload.actions[0] ? payload.actions[0].action_id : null,
      hasToken: !!(payload && payload.token),
      outcome: outcome,
    }));
  } catch (err) {
    console.error('saveLastDoPost failed: ' + err);
  }
}

/** Run from the editor after a click to see what doPost did. */
function showLastDoPost() {
  console.log(PropertiesService.getScriptProperties().getProperty(PROPS.LAST_DOPOST) || '(none)');
}
