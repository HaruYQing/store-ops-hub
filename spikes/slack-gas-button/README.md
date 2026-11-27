# Spike：Slack 互動按鈕 → GAS Web App doPost

> 目的：確認 MVP 能否只用 GAS 接收 Slack 審批按鈕（FR-B2、NFR-03）。
> 判定規則：依 `docs/adr/000-mvp-gas-only.md`「確認方法 ／ 驗證方式」處理，以該 ADR 為正本。任何項目不通過時，先提出替代方案給 Haru 選，不自行換做法。
> 本資料夾的程式碼用完即丟，不延用為 MVP 的產品程式碼。
> 開始日期：2026-11-27

## 1. 官方文件查證結果（實測前）

| # | 問題 | 文件結論 | 來源 |
|---|---|---|---|
| D1 | `doPost(e)` 能否讀取 request header | **不能（依文件判斷）**。官方只列出 10 個欄位：`queryString`、`parameter`、`parameters`、`pathInfo`、`contextPath`、`contentLength`、`postData.{length,type,contents,name}`，沒有提到 header | [GAS Web Apps – Request parameters](https://developers.google.com/apps-script/guides/web) |
| D2 | GAS 回應的轉址 | ContentService 的回應「For security … is redirected to a one-time URL at `script.googleusercontent.com`」，並要求 client 必須跟隨 redirect（curl 要加 `-L`） | [GAS Content Service – Redirects](https://developers.google.com/apps-script/guides/content) |
| D3 | Slack 是否跟隨 3xx | **文件沒有提到**，只能靠實測 | [Slack – Handling user interaction](https://docs.slack.dev/interactivity/handling-user-interaction) |
| D4 | Slack ack 規格 | 3 秒內回 HTTP 200；沒有在時限內回應時，使用者會看到錯誤訊息。即使使用 `response_url` 回覆，仍然必須先 ack | 同上 |
| D5 | `response_url` | 30 分鐘內最多可使用 5 次；`replace_original: true` 會覆蓋原訊息；預設是 ephemeral | 同上 |
| D6 | 簽章驗證 | 以 Signing Secret 對 `v0:{timestamp}:{raw body}` 做 HMAC-SHA256，和 `X-Slack-Signature` 比對，並檢查時間差 ≤ 5 分鐘。舊的 verification token 是 **deprecated**（「We strongly recommend you only use the Signing Secret」） | [Slack – Verifying requests](https://docs.slack.dev/authentication/verifying-requests-from-slack) |

### 從文件推論出、需要實測驗證的風險
- **GAS 無法「先 ack 再非同步處理」**：doPost 執行完畢才會送出回應。在 doPost 裡同步呼叫 `response_url` 或 `chat.update`，處理時間都會算進 3 秒預算 → 測試矩陣把「純 ack」和「ack＋更新」分開量測
- **D1 很可能不通過**：如果實測也讀不到 header，就無法做 Slack 官方建議的簽章驗證

## 2. 設定步驟（👤 = Haru 手動操作）

1. 👤 [script.google.com](https://script.google.com) 新增專案，貼上 `Code.gs`
2. 👤 專案設定 → 指令碼屬性：`SLACK_BOT_TOKEN`、`SPIKE_CHANNEL`（`UPDATE_MODE`、`RETURN_MODE` 可省略）
3. 👤 [api.slack.com/apps](https://api.slack.com/apps) → Create New App（From scratch，名稱例如 `spike-approval`）
   - OAuth & Permissions → Bot Token Scopes：`chat:write` → Install to Workspace → 複製 `xoxb-` token 到步驟 2
4. 👤 GAS：Deploy → New deployment → Web app，Execute as **Me**、Who has access **Anyone** → 複製 `/exec` URL
   - ⚠️ 修改程式後要到 Manage deployments 編輯並選 **New version**，否則 `/exec` 仍會執行舊版。修改指令碼屬性則不需要重新部署
5. 👤 Slack App → Interactivity & Shortcuts → On，Request URL 填入 `/exec` URL → Save
6. 👤 在測試頻道 `/invite @spike-approval`
7. 在 GAS 編輯器執行 `postTestMessage`（第一次執行會要求授權）→ 頻道裡出現三個按鈕

查看 log：GAS 左側「執行作業」（Executions）→ 點開 doPost 的紀錄，可以看到 `event_keys` 與 `timing` 兩行。

## 3. 測試矩陣

| ID | 設定 | 操作 | 對應驗收項目 |
|---|---|---|---|
| T1 | `RETURN_MODE=text`、`UPDATE_MODE=none` | 每個按鈕點 3 次以上，觀察 Slack 是否出現 ⚠️ 或錯誤 | #1、#4（看 `event_keys`） |
| T2 | `RETURN_MODE=nothing` | 同 T1 | #1（比較不回 ContentService 時的差異） |
| T3 | `UPDATE_MODE=response_url` | 點擊後確認原訊息被替換 | #3、#2（處理時間增加多少） |
| T4 | `UPDATE_MODE=chat_update` | 同 T3（需重新執行 `postTestMessage`） | #3 |
| T5 | curl 熱啟動：`./measure.sh <url> 10` | — | #2 |
| T6 | curl 冷啟動：閒置 ≥15 分鐘後執行 `./measure.sh <url> 1`，共 5 次 | 也要搭配一次閒置後的 Slack 實際點擊 | #2 |

`measure.sh` 的第一段（不跟隨 redirect）可以看到 Slack 收到的第一個 HTTP 狀態碼（預期是 302）。

## 4. 結果

| # | 驗收項目 | 結果 | 數據／證據 |
|---|---|---|---|
| 1 | 收得到 payload，Slack 端無錯誤 | ⏳ | |
| 2 | 冷／熱啟動 < 3 秒 | ⏳ | 冷 p50／max：　熱 p50／max： |
| 3 | 能更新原訊息 | ⏳ | response_url：　chat.update： |
| 4 | 讀得到 `X-Slack-Signature` | ⏳（文件判斷：不能） | `event_keys` log： |

### 判定：⏳ 未完成
