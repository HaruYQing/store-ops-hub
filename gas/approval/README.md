# gas/approval：高額收購審批（MVP）

> 模組 B 的 GAS 專案，綁定一份試算表。技術方針見 `docs/adr/000-mvp-gas-only.md`，範圍與順序見 `docs/roadmap.md`。
> clasp 的操作規則見 `docs/conventions/git.md` §4（`clasp push` 由 Claude 在 Haru review 後執行，部署由 Haru 執行）。

---

## 1. 資料流

```
Google Form --> [form responses]   raw, Google-managed, never edited by code
                     |
                onFormSubmit (GAS)
                     v
                [申請]       one row per request, current status   (FR-B1, FR-B2)
                     |
           button --> doPost
                     v
                [承認記録]   append-only decision log              (FR-B3)

                [設定] [承認者] [スタッフ]   config, read by code
```

---

## 2. 工作表

工作表名稱與欄位標題用**日文**（作品集以日系企業為主要展示對象）。程式碼只透過 `config.js` 的 `SHEETS`、`COLUMNS` 存取，改標題時只改那裡。

### 申請（每筆申請一列，保存目前狀態）

| 欄位 | 內容 | 對應 |
|---|---|---|
| 申請番号 | `B-YYYYMMDD-NNN`，當日流水號 | FR-B1 |
| 申請日時 | 表單送出時間 | FR-B1 |
| 店舗 | 店名 | FR-B1 |
| 申請者 | 店員名稱（表單下拉選單） | FR-B1、FR-B3 |
| ブランド | | FR-B1 |
| 品目 | | FR-B1 |
| 商品状態 | | FR-B1 |
| 提示金額 | NT$ | FR-B1、FR-B2 |
| 承認要否 | 達門檻為「要」，未達為「不要」 | FR-B2 |
| 承認ステータス | `記録のみ`／`承認待ち`／`承認`／`却下`／`要交渉` | FR-B2、FR-B3 |
| Slackメッセージ | 審批訊息的 `ts`，更新原訊息時使用 | FR-B3 |

### 承認記録（每次判斷新增一列，只增不改）

| 欄位 | 內容 | 對應 |
|---|---|---|
| 申請番号 | | FR-B3 |
| 判断 | `承認`／`却下`／`要交渉` | FR-B3 |
| 判断者 | 審批人名稱 | FR-B3 |
| 判断者SlackID | | FR-B3 |
| 判断日時 | | FR-B3 |

- MVP 不記錄議價的金額變更（見 roadmap「MVP 相對 FRD 的簡化」）
- 只增不改是為 Phase 2 的 NFR-01 預留方向；MVP 的試算表仍可被手動編輯

### 設定（項目／值／說明）

| 項目 | 預設值 | 說明 |
|---|---|---|
| 承認閾値 | 30000 | 提示金額達此值才送審（FRD Q1） |
| 通知チャンネル | （空白，Haru 填入） | 審批訊息與結果發送的 Slack channel ID |

機密（Bot token、verification token）不放這裡，放指令碼屬性。

### 承認者（ADR-000 檢查 #2：只有名單內的人能審批）

| 名前 | SlackユーザーID |
|---|---|

### スタッフ（申請者 → Slack ID，用來在結果訊息中 @提及申請人）

| 名前 | 店舗 | SlackユーザーID |
|---|---|---|

店名（虛構）：台北本店、新竹店、台中店。

---

## 3. 檔案

| 檔案 | 負責 |
|---|---|
| `appsscript.json` | manifest（時區 `Asia/Taipei`、V8） |
| `config.js` | 工作表名稱、欄位位置、狀態值、表單題目與選項等常數 |
| `setup.js` | `setupSheets()`：建立工作表與標題，可重複執行 |
| `sheet.js` | 讀取「設定」「スタッフ」等工作表的共用函式 |
| `form.js` | `setupForm()`：建立表單、同步下拉選項、安裝送出觸發器。`handleFormSubmit()`：產生申請編號、判斷是否需審批、寫入「申請」，再發 Slack 通知（FR-B1、FR-B2） |
| `slack.js` | Slack Web API 呼叫、`response_url` 回覆、訊息內容（日文）。`testSlack()`：測試 token 與 channel |
| `approval.js` | `doPost()`：接收按鈕點擊，驗證後寫入承認記録、更新原訊息、通知申請者（FR-B3）。`showLastDoPost()`：查看最後一次點擊的處理結果 |
| `demo.js` | `onOpen()`：在試算表加上「デモ」選單。`resetDemoData()`：清除「申請」「承認記録」與表單回覆，供 Demo 前重設 |

### Demo 前重設（`resetDemoData`）

| 清除 | 保留 |
|---|---|
| 「申請」「承認記録」的資料列（標題與欄位格式保留） | 「設定」「承認者」「スタッフ」 |
| 表單本身的回覆、試算表中接收該表單回覆的工作表的資料列 | 表單、觸發器 |
| 指令碼屬性 `LAST_DOPOST` | 其他指令碼屬性、Slack 上的訊息 |

- 只能從試算表選單「デモ → データをリセット」執行，按確認對話框的 OK 才清除。在編輯器裡執行時，`getUi()` 會在刪除前出錯停止
- 無法復原；必要時以試算表的「版本記錄」還原
- **Slack 上的舊承認依頼訊息不會刪除，按鈕仍在。** 重設後申請編號從 001 重新開始，同一天內舊訊息的編號可能和新申請相同。`doPost` 會比對訊息 `ts`，按到舊按鈕只會收到「このメッセージは古いため…」，不會處理到新申請。想讓頻道看起來乾淨時，Demo 改用新 channel（改「設定」的通知チャンネル）

### 按鈕點擊的處理（`doPost`，ADR-000 選項 A）

```
click --> doPost
  1. payload.token == SLACK_VERIFICATION_TOKEN   else ephemeral "検証できませんでした"
  2. clicker in 承認者 sheet                      else ephemeral "承認権限がありません"
  -  clicked message ts == 申請 Slackメッセージ     else ephemeral "このメッセージは古いため…"
  3. 申請 status is 承認待ち (under script lock)   else ephemeral "処理済みです"
  4. 申請 status <- 承認/却下/要交渉, append 承認記録
  5. response_url: replace original (buttons gone, shows decision, decider, time)
  6. chat.postMessage: @applicant with the decision
```

- 被點擊訊息的 `ts`（payload 的 `container.message_ts`，備用 `message.ts`）必須和「申請」存的 Slackメッセージ一致，否則視為舊訊息拒絕。用來擋下 `resetDemoData` 後編號重複的舊按鈕；payload 沒有 `ts` 時也拒絕
- `token` 欄位不存在時一律拒絕（fail closed）。`showLastDoPost` 的 `hasToken` 會顯示 Slack 是否有送這個欄位
- `doPost` 的 log 在「執行項目」看不到（spike 發現），最後一次結果存在指令碼屬性 `LAST_DOPOST`

### Slack 訊息（全部日文，發到「設定」的通知チャンネル）

| 時機 | 內容 | 對應 |
|---|---|---|
| 每筆申請 | @申請者 ＋ 申請番号 ＋ 判定（記録のみ／承認待ち）。「スタッフ」沒填 Slack ID 時改顯示名稱 | FR-B1（申請編號告知申請者） |
| 達門檻的申請 | @承認者（「承認者」工作表全部）＋ 申請內容 ＋ 承認／却下／交渉 三個按鈕。按鈕的 `value` 是申請番号 | FR-B2 |

- 承認依頼訊息的 `ts` 以**文字**存入「申請」的 Slackメッセージ欄，步驟 5 用來更新原訊息（存成數字會因精度只有 15 位而損壞）
- Slack 呼叫在寫入「申請」之後才執行；Slack 失敗時申請資料不會遺失，觸發器的執行會標示失敗

### 表單（全部日文）

| 題目 | 類型 | 選項／驗證 |
|---|---|---|
| 店舗 | 下拉選單 | `config.js` 的 `STORES` |
| 申請者 | 下拉選單 | 「スタッフ」工作表的名前（執行 `setupForm` 時同步） |
| ブランド | 簡答 | 必填 |
| 品目 | 下拉選單 | バッグ、財布、時計、ジュエリー、アパレル、その他 |
| 商品状態 | 下拉選單 | S（新品・未使用）、A（美品）、B（使用感あり）、C（傷・汚れあり） |
| 提示金額（NT$） | 簡答 | 正整數 |

- 表單 ID 存在指令碼屬性 `FORM_ID`，不進 repo
- 提示金額 **≥** 承認閾値 → 承認要否「要」、ステータス「承認待ち」；未達 → 「不要」「記録のみ」
- 申請編號依台北時間的日期編號，產生時以 `LockService` 加鎖，避免同時送出時重號

---

## 4. 初次設定（Haru 手動）

1. `clasp show-file-status` 確認要上傳的檔案 → `clasp push`
2. 在 GAS 編輯器執行 `setupSheets`（第一次會要求試算表的存取權限）
3. 打開試算表，在「承認者」「スタッフ」填入名稱與 Slack user ID，在「設定」填入通知 channel ID
   - **成員識別碼一律在通知 channel 裡取得**：點對方名稱 → 個人檔案 →「⋮」→ 複製成員識別碼
   - 2026-11-29 實測：在同一個 workspace 裡，從 workspace 的成員個人畫面取得的識別碼，與從通知 channel 點該成員取得的不同，只有後者能正確 @提及。官方文件只說 user ID 在 workspace 內唯一，沒有說明為什麼會出現兩個不同的識別碼，原因不明
   - 識別碼錯誤時不會報錯，只會出現以下症狀：@提及顯示為「私人使用者資訊」（從其他 workspace 複製時）或純文字的 `@XXXXXX`；如果是審批人，按按鈕時會被判定為沒有權限
4. 在 GAS 編輯器執行 `setupForm`（第一次會要求表單與觸發器的權限）。執行記錄會顯示表單網址
5. 「スタッフ」有變動時，再執行一次 `setupForm` 同步下拉選項
6. 建立 MVP 專用的 Slack App（`store-ops-approval`）：Bot scope `chat:write` → Install → 邀請進通知 channel。Bot token 存入指令碼屬性 `SLACK_BOT_TOKEN`
7. 在 GAS 編輯器執行 `testSlack`（第一次會要求「連線到外部服務」的權限），channel 出現測試訊息即成功
8. Slack App 設定頁 → Basic Information → App Credentials → Verification Token，存入指令碼屬性 `SLACK_VERIFICATION_TOKEN`
9. 部署 Web App（Haru）：部署 → 新增部署作業 → 網頁應用程式，執行身分「我」、存取權「所有人」。`appsscript.json` 的 `webapp` 已是相同設定
   - 之後改程式：部署 → 管理部署作業 → 編輯 → 新版本（網址不變）
10. Slack App → Socket Mode 關閉 → Interactivity & Shortcuts 開啟，Request URL 填 `/exec` 網址
11. 送出達門檻的申請 → 按按鈕 → 在編輯器執行 `showLastDoPost` 確認結果
12. 重新整理試算表，出現「デモ」選單。第一次執行「データをリセット」時會要求授權
