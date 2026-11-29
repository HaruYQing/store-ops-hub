/**
 * Constants shared by all files. Sheet and header names are Japanese
 * (shown in the demo); code refers to them only through these maps.
 * See README.md section 2 for the sheet design.
 */

const SHEETS = {
  REQUESTS: '申請',
  APPROVALS: '承認記録',
  SETTINGS: '設定',
  APPROVERS: '承認者',
  STAFF: 'スタッフ',
};

/** Header row of each sheet, in column order. */
const HEADERS = {
  REQUESTS: [
    '申請番号', '申請日時', '店舗', '申請者', 'ブランド', '品目',
    '商品状態', '提示金額', '承認要否', '承認ステータス', 'Slackメッセージ',
  ],
  APPROVALS: ['申請番号', '判断', '判断者', '判断者SlackID', '判断日時'],
  SETTINGS: ['項目', '値', '説明'],
  APPROVERS: ['名前', 'SlackユーザーID'],
  STAFF: ['名前', '店舗', 'SlackユーザーID'],
};

/** 1-based column numbers, derived from HEADERS so the two never drift. */
const COLUMNS = {
  REQUESTS: columnMap_(HEADERS.REQUESTS, {
    ID: '申請番号',
    SUBMITTED_AT: '申請日時',
    STORE: '店舗',
    APPLICANT: '申請者',
    BRAND: 'ブランド',
    ITEM: '品目',
    CONDITION: '商品状態',
    AMOUNT: '提示金額',
    NEEDS_APPROVAL: '承認要否',
    STATUS: '承認ステータス',
    SLACK_TS: 'Slackメッセージ',
  }),
  APPROVALS: columnMap_(HEADERS.APPROVALS, {
    ID: '申請番号',
    DECISION: '判断',
    DECIDED_BY: '判断者',
    DECIDED_BY_SLACK_ID: '判断者SlackID',
    DECIDED_AT: '判断日時',
  }),
};

const STATUS = {
  RECORDED_ONLY: '記録のみ',
  PENDING: '承認待ち',
  APPROVED: '承認',
  REJECTED: '却下',
  NEGOTIATE: '要交渉',
};

const NEEDS_APPROVAL = { YES: '要', NO: '不要' };

/** Rows written to the 設定 sheet by setupSheets() when it is empty. */
const SETTING_KEYS = {
  THRESHOLD: '承認閾値',
  CHANNEL: '通知チャンネル',
};

const DEFAULT_SETTINGS = [
  [SETTING_KEYS.THRESHOLD, 30000, '提示金額がこの値以上の場合に承認を依頼する（NT$）'],
  [SETTING_KEYS.CHANNEL, '', '承認依頼と結果を投稿する Slack チャンネル ID'],
];

const STORES = ['台北本店', '新竹店', '台中店'];

/** Google Form (FR-B1). Question titles are also the keys of e.namedValues. */
const FORM = {
  TITLE: '高額買取 承認申請',
  DESCRIPTION: '提示金額が承認閾値以上の場合、エリアマネージャーに承認を依頼します。',
  CONFIRMATION: '申請を受け付けました。申請番号は Slack でお知らせします。',
  QUESTIONS: {
    STORE: '店舗',
    APPLICANT: '申請者',
    BRAND: 'ブランド',
    ITEM: '品目',
    CONDITION: '商品状態',
    AMOUNT: '提示金額（NT$）',
  },
};

const ITEM_CATEGORIES = ['バッグ', '財布', '時計', 'ジュエリー', 'アパレル', 'その他'];

const CONDITIONS = ['S（新品・未使用）', 'A（美品）', 'B（使用感あり）', 'C（傷・汚れあり）'];

const REQUEST_ID_PREFIX = 'B';

/** Script Property keys. Values (IDs, tokens) never go into the repo. */
const PROPS = {
  FORM_ID: 'FORM_ID',
  SLACK_BOT_TOKEN: 'SLACK_BOT_TOKEN',
  SLACK_VERIFICATION_TOKEN: 'SLACK_VERIFICATION_TOKEN',
  LAST_DOPOST: 'LAST_DOPOST',
};

/** Slack button action_id values; doPost dispatches on these. */
const ACTIONS = {
  APPROVE: 'approve',
  REJECT: 'reject',
  NEGOTIATE: 'negotiate',
};

/** Button -> decision written to 承認記録 / 申請 (FR-B3). */
const DECISIONS = {
  approve: { status: STATUS.APPROVED, emoji: ':white_check_mark:' },
  reject: { status: STATUS.REJECTED, emoji: ':x:' },
  negotiate: { status: STATUS.NEGOTIATE, emoji: ':speech_balloon:' },
};

/** Ephemeral replies shown only to the person who clicked. */
const REPLIES = {
  NOT_VERIFIED: 'リクエストを検証できませんでした。管理者に連絡してください。',
  NOT_APPROVER: '承認権限がありません。',
  ALREADY_DONE: 'この申請は処理済みです。',
  NOT_FOUND: '申請が見つかりません。',
  STALE_MESSAGE: 'このメッセージは古いため処理できません。最新の承認依頼から操作してください。',
  ERROR: 'エラーが発生しました。もう一度お試しください。',
};

function columnMap_(headers, names) {
  const map = {};
  Object.keys(names).forEach(function (key) {
    const index = headers.indexOf(names[key]);
    if (index === -1) throw new Error('Unknown header: ' + names[key]);
    map[key] = index + 1;
  });
  return map;
}

/** Spreadsheet menu for running the demo (Japanese only, MVP). */
const DEMO_MENU = {
  MENU: 'デモ',
  RESET_ITEM: 'データをリセット',
  RESET_TITLE: 'データをリセット',
  RESET_CONFIRM: '「申請」「承認記録」とフォームの回答をすべて削除します。\n'
    + '「設定」「承認者」「スタッフ」、フォーム、Slack のメッセージは残ります。\n'
    + '元に戻すには、スプレッドシートの変更履歴を使ってください。\n\n実行しますか？',
  RESET_DONE: 'リセットしました。',
};
