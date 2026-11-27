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

查看 log：
- 實測發現，由 Slack 觸發的 `doPost` 在「執行項目」（Executions）裡**無法展開、看不到 log**，只看得到狀態與持續時間
- 因此 `doPost` 另外把最近 20 筆 log 存進指令碼屬性 `SPIKE_LOG`
  - 每個測試開始前：在編輯器執行 `clearLog`
  - 測試結束後：在編輯器執行 `dumpLog`，下方「執行記錄」會逐筆列出 `eventKeys` 與 `timing`
- 「執行項目」的**持續時間**包含寫入 `SPIKE_LOG` 的時間；`timing.processingMs` 不包含

## 3. 測試矩陣

| ID | 設定 | 操作 | 對應驗收項目 |
|---|---|---|---|
| T1 | `RETURN_MODE=text`、`UPDATE_MODE=none` | 每個按鈕點 3 次以上，觀察 Slack 是否出現 ⚠️ 或錯誤 | #1、#4（看 `event_keys`） |
| T2 | `RETURN_MODE=nothing` | 同 T1 | #1（比較不回 ContentService 時的差異） |
| T3 | `UPDATE_MODE=response_url` | 點擊後確認原訊息被替換 | #3、#2（處理時間增加多少） |
| T4 | `UPDATE_MODE=chat_update` | 同 T3（需重新執行 `postTestMessage`） | #3 |
| T5 | curl 熱啟動：`./measure.sh <url> 10` | — | #2 |
| T6 | curl 冷啟動：閒置 ≥15 分鐘後執行 `./measure.sh <url> 1`，共 4 輪 | 再加一次閒置後的 Slack 實際點擊。⚠️ 要**先**執行 `postTestMessage` 產生按鈕，再閒置 ≥15 分鐘後點擊（執行任何函式都會喚醒專案）；`dumpLog` 等全部做完再執行 | #2 |

`measure.sh` 的第一段（不跟隨 redirect）可以看到 Slack 收到的第一個 HTTP 狀態碼（預期是 302）。

## 4. 結果

| # | 驗收項目 | 結果 | 數據／證據 |
|---|---|---|---|
| 1 | 收得到 payload，Slack 端無錯誤 | ✅ | T1（回傳空字串）、T2（不回傳）皆收到 `payload`，Slack 畫面皆無錯誤 → Slack 會跟隨 GAS 的 302 轉址（D3） |
| 2 | 冷／熱啟動 < 3 秒 | ✅（附風險） | 熱：Slack 實際點擊皆無錯誤；curl 含轉址總時間 p50 1.29 s／max 1.63 s（T5）。冷：Slack 實際點擊無錯誤（點擊→收到 883 ms）；curl 估計一般 1.5〜2.5 s，最差可能逼近或超過 3 秒（T6）。冷啟動偶爾逾時的風險存在 |
| 3 | 能更新原訊息 | ✅ | response_url：三個按鈕皆替換成文字訊息，處理 159〜195 ms。chat.update：三個按鈕皆替換，處理 191〜459 ms，且 Slack desktop 的「活動」會出現通知 |
| 4 | 讀得到 `X-Slack-Signature` | ❌ 不能（實測確認） | T1 的 9 筆 `event_keys` 皆為 `queryString`、`parameter`、`parameters`、`contentLength`、`contextPath`、`postData`，`hasHeaders: false`。與文件判斷（D1）一致。raw body 可由 `postData.contents` 取得 |

### 實測紀錄

**T1**（2026-11-27，`RETURN_MODE=text`、`UPDATE_MODE=none`，每次點擊間隔約 2 秒）

| 按鈕 | 點擊→收到（ms） | 處理（ms） |
|---|---|---|
| approve | 778、609、406 | 58、154、66 |
| reject | 762、489、431 | 71、51、58 |
| negotiate | 549、365、367 | 53、36、54 |

- 「點擊→收到」＝ `doPost` 開始時間 − Slack 的 `action_ts`。兩邊是不同伺服器的時鐘，只能當參考值；也不包含回應經 302 轉址回到 Slack 的時間
- 第 1 次點擊是重新部署後的第一次請求，數值最高（778 ms），但不等於冷啟動，冷啟動另由 T6 測

**T2**（2026-11-27，`RETURN_MODE=nothing`、`UPDATE_MODE=none`）

| 按鈕 | 點擊→收到（ms） | 處理（ms） |
|---|---|---|
| approve | 762、596 | 241、82 |
| reject | 700、531、546 | 52、58、40 |
| negotiate | 363、546、619 | 50、120、135 |

- `dumpLog` 顯示 9 筆，貼上的內容只有 8 筆（approve 少 1 筆，推測是複製時漏掉），以 8 筆計
- 中位數：點擊→收到 571 ms、處理 70 ms。與 T1 無明顯差異
- 不回傳內容時 Slack 也不報錯。MVP 仍建議明確回傳 `ContentService` 的空字串，行為較可預期

**T3**（2026-11-27，`RETURN_MODE=text`、`UPDATE_MODE=response_url`，每個按鈕各用一則新訊息）

| 按鈕 | 點擊→收到（ms） | 處理（ms） | 原訊息被替換 |
|---|---|---|---|
| approve | 715 | 195 | ✅ |
| reject | 620 | 159 | ✅ |
| negotiate | 745 | 190 | ✅ |

- 在 `doPost` 內同步呼叫 `response_url`，處理時間只增加約 100 ms，熱啟動時離 3 秒仍很遠
- 讀 log 的注意事項：「執行項目」頁的「Cloud 記錄檔」會漏掉第一筆，T2 因此少了 1 筆。應在編輯器執行 `dumpLog` 後，直接從下方「執行記錄」面板複製

**T4**（2026-11-27，`RETURN_MODE=text`、`UPDATE_MODE=chat_update`，每個按鈕各用一則新訊息）

| 按鈕 | 點擊→收到（ms） | 處理（ms） | 原訊息被替換 |
|---|---|---|---|
| approve | 762 | 350 | ✅ |
| reject | 693 | 191 | ✅ |
| negotiate | 753 | 459 | ✅ |

- `chat.update` 的 API 回應只用 `console.log` 輸出、沒有存進 `SPIKE_LOG`，所以看不到；原訊息皆被替換，可推定回應為 `ok: true`
- 處理時間比 `response_url` 長且波動較大（樣本僅 3 筆）
- 與 `response_url` 的差異：Slack desktop 的「活動」會出現通知。推測是更新後的文字含有 `<@user>` 提及，而 bot 以 `chat.update` 編輯訊息時會觸發提及通知（未查證）

**T5**（2026-11-27，curl 熱啟動，從 Haru 的電腦連續 10 次）

| 量測 | p50 | max |
|---|---|---|
| 第一跳（收到 302 為止） | 0.98 s | 1.30 s |
| 含轉址總時間（收到最終 200 為止） | 1.29 s | 1.63 s |

- 不跟隨轉址時狀態碼為 `302`，跟隨後為 `200`、轉址 1 次，與 D2 一致
- curl 每次都重新建立 TCP／TLS 連線，且從台灣的家用網路出發；Slack 伺服器到 Google 的網路路徑不同，實際時間可能更短。此數據視為偏保守的參考值
- 不確定 Slack 的 3 秒是算到收到 302，還是算到跟隨轉址後的 200，因此以「含轉址總時間」判定：最慢 1.63 s，距 3 秒約有 1.4 s 餘裕

**T6**（2026-11-27，冷啟動）

| 輪 | 時間（UTC） | 前次呼叫後閒置 | 處理（ms）：冷／緊接的第二次 | curl：冷請求收到 302 | curl：第二次含轉址總時間 |
|---|---|---|---|---|---|
| 1 | 13:17 | ≥15 分 | 163／55 | 1.45 s | 1.46 s |
| 2 | 13:42 | 約 24 分 | 55／26 | 1.13 s | 1.28 s |
| 3 | 14:00 | 約 18 分 | 50／32 | 1.13 s | 1.78 s |
| 4 | 14:32 | 約 32 分 | 145／28 | **2.31 s** | 2.37 s |
| 5（Slack 點擊，`UPDATE_MODE=chat_update`） | 15:35 | ≥15 分（`postTestMessage` 之後） | 264（含 `chat.update`） | — | — |

- 第 5 輪：Slack 無錯誤、原訊息正常替換。點擊→收到 883 ms，為所有測試中最高，但與熱啟動（最慢 778 ms）差距不大
- `measure.sh` 每輪的第一個請求（不跟隨轉址）才是冷請求；第二個請求已是熱的。因此「冷請求的含轉址總時間」沒有直接量到，只能估計：冷請求收到 302 的時間＋轉址那一跳（T5 中約 0.3〜1.0 s）
  - 一般情況：1.1〜1.5 s ＋ 轉址 ≈ 1.5〜2.5 s
  - 最差（第 4 輪）：2.31 s ＋ 轉址 ≈ **2.6〜3.3 s，可能超過 3 秒**
  - 但 curl 每次重新建立 TLS 連線、且從台灣家用網路出發，Slack 實際路徑應較快；實際的 Slack 冷啟動點擊（第 5 輪）沒有報錯
- `processingMs` 從 `doPost` 開始執行才計時，**不包含**執行環境啟動的時間；冷啟動的成本反映在「點擊→收到」與 curl 總時間上
- 每輪的第一跳處理時間（50〜163 ms）普遍高於第二跳（26〜55 ms），但都很小

### 判定：#1〜#3 通過、#4 不通過（2026-11-27）

依 ADR-000「確認方法」：#1、#2 通過、#4 不通過 → 提出簽章驗證的替代方案給 Haru 選，決定後補進 ADR-000。

- #2 附帶風險：冷啟動時偶爾可能逾時。Demo 前應先點一次按鈕或用 curl 預熱
- MVP 實作上的發現：
  - 回傳 `ContentService` 空字串即可，Slack 會跟隨 302
  - `response_url` 與 `chat.update` 皆可在 `doPost` 內同步呼叫，熱啟動時處理時間 < 0.5 s
  - 用 `chat.update` 更新時，Slack「活動」出現了通知，`response_url` 沒有。推測與 `<@user>` 提及有關（未查證），或許可用於通知申請人（handoff 待決 #2）
  - `postData.contents` 可取得 raw body
