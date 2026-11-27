/**
 * Spike: Slack interactive button -> GAS Web App doPost
 * Goal: verify ack < 3s (cold/warm), message update, header availability.
 *
 * Script Properties (Project Settings > Script Properties):
 *   SLACK_BOT_TOKEN  xoxb-...            (never commit)
 *   SPIKE_CHANNEL    channel ID, e.g. C0123456789
 *   UPDATE_MODE      none | response_url | chat_update   (default: none)
 *   RETURN_MODE      text | nothing                      (default: text)
 *   SPIKE_LOG        written by doPost (last 20 entries); read with dumpLog(), reset with clearLog()
 */

// Executions page shows no logs for anonymous web app calls,
// so the last N log entries are also kept in Script Property SPIKE_LOG.
const LOG_KEY = 'SPIKE_LOG';
const LOG_MAX_ENTRIES = 20;

function doPost(e) {
  const receivedAt = Date.now();
  const props = PropertiesService.getScriptProperties();
  const updateMode = props.getProperty('UPDATE_MODE') || 'none';
  const returnMode = props.getProperty('RETURN_MODE') || 'text';

  // Check 4: what does the event object expose? (headers?)
  const eventKeys = {
    tag: 'event_keys',
    keys: Object.keys(e || {}),
    postDataKeys: e && e.postData ? Object.keys(e.postData) : null,
    parameterKeys: e && e.parameter ? Object.keys(e.parameter) : null,
    hasHeaders: !!(e && e.headers),
  };
  console.log(JSON.stringify(eventKeys));

  let payload = null;
  try {
    payload = JSON.parse((e.parameter && e.parameter.payload) || '{}');
  } catch (err) {
    console.error('payload parse failed: ' + err);
  }

  const action = payload && payload.actions && payload.actions[0];
  const actionTs = action && action.action_ts ? Number(action.action_ts) * 1000 : null;

  try {
    if (action && updateMode === 'response_url' && payload.response_url) {
      updateViaResponseUrl_(payload, action);
    } else if (action && updateMode === 'chat_update' && payload.container) {
      updateViaChatUpdate_(payload, action);
    }
  } catch (err) {
    console.error('update failed: ' + err);
  }

  const finishedAt = Date.now();
  const timing = {
    tag: 'timing',
    updateMode: updateMode,
    returnMode: returnMode,
    actionId: action ? action.action_id : null,
    slackClickToReceiveMs: actionTs ? receivedAt - actionTs : null,
    processingMs: finishedAt - receivedAt,
  };
  console.log(JSON.stringify(timing));

  // processingMs above excludes this write; the Executions "duration" includes it.
  saveLog_(props, {
    at: new Date(receivedAt).toISOString(),
    eventKeys: eventKeys,
    timing: timing,
  });

  if (returnMode === 'nothing') return;
  return ContentService.createTextOutput('');
}

function updateViaResponseUrl_(payload, action) {
  UrlFetchApp.fetch(payload.response_url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({
      replace_original: true,
      text: resultText_(payload, action),
    }),
    muteHttpExceptions: true,
  });
}

function updateViaChatUpdate_(payload, action) {
  const token = PropertiesService.getScriptProperties().getProperty('SLACK_BOT_TOKEN');
  const res = UrlFetchApp.fetch('https://slack.com/api/chat.update', {
    method: 'post',
    contentType: 'application/json; charset=utf-8',
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify({
      channel: payload.container.channel_id,
      ts: payload.container.message_ts,
      text: resultText_(payload, action),
      blocks: [],
    }),
    muteHttpExceptions: true,
  });
  console.log('chat.update: ' + res.getContentText());
}

function saveLog_(props, entry) {
  try {
    const logs = JSON.parse(props.getProperty(LOG_KEY) || '[]');
    logs.push(entry);
    props.setProperty(LOG_KEY, JSON.stringify(logs.slice(-LOG_MAX_ENTRIES)));
  } catch (err) {
    console.error('saveLog failed: ' + err);
  }
}

/** Run from the editor: prints stored logs to the editor's execution log. */
function dumpLog() {
  const logs = JSON.parse(PropertiesService.getScriptProperties().getProperty(LOG_KEY) || '[]');
  console.log('entries: ' + logs.length);
  logs.forEach(function (entry) {
    console.log(JSON.stringify(entry));
  });
}

/** Run from the editor: clears stored logs before starting the next test. */
function clearLog() {
  PropertiesService.getScriptProperties().deleteProperty(LOG_KEY);
  console.log('cleared');
}

function resultText_(payload, action) {
  const user = payload.user ? payload.user.id : 'unknown';
  return '[spike] ' + action.action_id + ' by <@' + user + '> at ' + new Date().toISOString();
}

/** Run from the editor: posts a test message with 3 buttons. */
function postTestMessage() {
  const props = PropertiesService.getScriptProperties();
  const res = UrlFetchApp.fetch('https://slack.com/api/chat.postMessage', {
    method: 'post',
    contentType: 'application/json; charset=utf-8',
    headers: { Authorization: 'Bearer ' + props.getProperty('SLACK_BOT_TOKEN') },
    payload: JSON.stringify({
      channel: props.getProperty('SPIKE_CHANNEL'),
      text: '[spike] approval buttons test',
      blocks: [
        { type: 'section', text: { type: 'mrkdwn', text: '*[spike]* 承認テスト ／ 審批測試' } },
        {
          type: 'actions',
          elements: [
            { type: 'button', action_id: 'approve', style: 'primary', text: { type: 'plain_text', text: '承認 ／ 核准' } },
            { type: 'button', action_id: 'reject', style: 'danger', text: { type: 'plain_text', text: '却下 ／ 駁回' } },
            { type: 'button', action_id: 'negotiate', text: { type: 'plain_text', text: '交渉 ／ 議價' } },
          ],
        },
      ],
    }),
    muteHttpExceptions: true,
  });
  console.log(res.getContentText());
}
