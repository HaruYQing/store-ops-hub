/**
 * Slack Web API client and message builders (Japanese only, MVP).
 */

function slackApi_(method, payload) {
  const token = PropertiesService.getScriptProperties().getProperty(PROPS.SLACK_BOT_TOKEN);
  if (!token) throw new Error('Script Property ' + PROPS.SLACK_BOT_TOKEN + ' is not set');
  const res = UrlFetchApp.fetch('https://slack.com/api/' + method, {
    method: 'post',
    contentType: 'application/json; charset=utf-8',
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  });
  const body = JSON.parse(res.getContentText());
  if (!body.ok) throw new Error('Slack ' + method + ' failed: ' + body.error);
  return body;
}

/** Returns the message ts. */
function postMessage_(text, blocks) {
  const channel = getChannel_();
  const body = slackApi_('chat.postMessage', { channel: channel, text: text, blocks: blocks });
  return body.ts;
}

function mention_(slackId, fallbackName) {
  return slackId ? '<@' + slackId + '>' : fallbackName;
}

function formatAmount_(amount) {
  return 'NT$' + String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** FR-B1: tell the applicant the request ID. Sent for every request. */
function notifyApplicant_(request) {
  const who = mention_(findStaffSlackId_(request.applicant), request.applicant + ' さん');
  const result = request.needsApproval
    ? STATUS.PENDING + '（エリアマネージャーに承認を依頼しました）'
    : STATUS.RECORDED_ONLY + '（承認閾値未満のため、承認は不要です）';
  const text = who + ' 申請を受け付けました。\n申請番号：*' + request.id + '*\n判定：' + result;
  postMessage_(text, [{ type: 'section', text: { type: 'mrkdwn', text: text } }]);
}

/** The request details block, shared by the approval request and its result. */
function requestFieldsBlock_(request) {
  const field = function (label, value) { return { type: 'mrkdwn', text: '*' + label + '*\n' + value }; };
  return {
    type: 'section',
    fields: [
      field('申請番号', request.id),
      field('店舗', request.store),
      field('申請者', request.applicant),
      field('ブランド', request.brand),
      field('品目', request.item),
      field('商品状態', request.condition),
      field('提示金額', formatAmount_(request.amount)),
    ],
  };
}

/** FR-B2: approval request with three buttons. Returns the message ts. */
function requestApproval_(request) {
  const approvers = getApproverIds_().map(function (id) { return '<@' + id + '>'; }).join(' ');
  const blocks = [
    { type: 'section', text: { type: 'mrkdwn', text: ':bell: *高額買取の承認依頼*\n' + approvers + ' 承認をお願いします。' } },
    requestFieldsBlock_(request),
    {
      type: 'actions',
      elements: [
        button_(ACTIONS.APPROVE, '承認', request.id, 'primary'),
        button_(ACTIONS.REJECT, '却下', request.id, 'danger'),
        button_(ACTIONS.NEGOTIATE, '交渉', request.id),
      ],
    },
  ];
  return postMessage_('高額買取の承認依頼：' + request.id, blocks);
}

function button_(actionId, label, requestId, style) {
  const button = { type: 'button', action_id: actionId, value: requestId, text: { type: 'plain_text', text: label } };
  if (style) button.style = style;
  return button;
}

/** POST to the response_url Slack sent with the click (no bot token needed). */
function respond_(payload, body) {
  if (!payload || !payload.response_url) return;
  UrlFetchApp.fetch(payload.response_url, {
    method: 'post',
    contentType: 'application/json; charset=utf-8',
    payload: JSON.stringify(body),
    muteHttpExceptions: true,
  });
}

/** Shown only to the clicker; the original message stays as it is. */
function replyEphemeral_(payload, text) {
  respond_(payload, { response_type: 'ephemeral', replace_original: false, text: text });
}

/** FR-B3: replace the approval request (buttons disappear) with the decision. */
function replaceWithResult_(payload, request, decision, approver, decidedAt) {
  const when = Utilities.formatDate(decidedAt, Session.getScriptTimeZone(), 'yyyy/MM/dd HH:mm');
  const headline = decision.emoji + ' *' + decision.status + '*　' + request.id;
  respond_(payload, {
    replace_original: true,
    text: headline,
    blocks: [
      { type: 'section', text: { type: 'mrkdwn', text: headline } },
      requestFieldsBlock_(request),
      { type: 'context', elements: [{ type: 'mrkdwn', text: '判断者：<@' + approver.slackId + '>　判断日時：' + when }] },
    ],
  });
}

/** FR-B3: tell the applicant the decision. */
function notifyResult_(request, decision, approver) {
  const who = mention_(findStaffSlackId_(request.applicant), request.applicant + ' さん');
  const next = decision.status === STATUS.NEGOTIATE ? '\nエリアマネージャーと金額を調整してください。' : '';
  const text = who + ' 申請番号 *' + request.id + '* の判定：' + decision.emoji + ' *' + decision.status + '*'
    + '（判断者：' + approver.name + '）' + next;
  postMessage_(text, [{ type: 'section', text: { type: 'mrkdwn', text: text } }]);
}

/** Run from the editor: checks the token and channel, and grants the external-request permission. */
function testSlack() {
  const ts = postMessage_('テスト投稿です（testSlack）', [
    { type: 'section', text: { type: 'mrkdwn', text: 'テスト投稿です（testSlack）' } },
  ]);
  console.log('testSlack ok: ' + ts);
}
