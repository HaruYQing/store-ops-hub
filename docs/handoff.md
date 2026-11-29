# 交接文件

> 格式固定為以下五段，更新時機見 `CLAUDE.md`。專案背景見 `docs/private/context.md`（不進 git），協作方式見 `docs/collaboration.md`。
> 「上次完成」只保留最近一次 session 的成果，更新時覆寫；更早的歷史看 `git log`。
> 最後更新：2026-11-29

## 目前階段（MVP / Phase 2）

**MVP**：roadmap 步驟 0〜5 完成，表單 → Sheet → Slack 承認按鈕 → 結果通知已實測通過。步驟 6 的 6-1〜6-3、6-5、6-6 完成，repo 已公開在 GitHub；只剩 Haru 自行製作的簡報與錄影。MVP 期限 2026-12-01，面試日期見 `docs/private/context.md`。範圍與順序見 `docs/roadmap.md`。

## 上次完成（引用 FRD 編號）

2026-11-28 session：
- 整理 `docs/`：規範文件移到 `docs/conventions/`（`doc-conventions.md` → `doc.md`、`git-conventions.md` → `git.md`），`collaboration.md` 維持在 `docs/` 第一層
- 同步更新 `CLAUDE.md`、`docs/context.md`、`docs/conventions/doc.md`（含第 6 節目錄樹）中的路徑
- 決定 GAS 程式碼以 clasp 管理、目錄 `gas/approval/`：寫進 ADR-000「補足：GAS のソース管理」與 `docs/conventions/git.md` §4；`.clasp.json`
- 決定 GAS 專案綁定試算表，寫進 ADR-000
- 決定 `clasp push` 與部署一律由 Haru 手動執行，寫進 `docs/conventions/git.md` §4
- 查證 clasp 官方文件：目前為 3.x，需要 Node.js ≥ 22；指令已改名（`create-script`、`update-deployment` 等）
- Haru 升級 Node 22、在 Git Bash 安裝 clasp 並登入（PowerShell 的執行原則會擋 `npm.ps1`，因此 clasp 一律在 Git Bash 執行）
- 在 `gas/approval/` 執行 `clasp create-script --type sheets`：**會同時建立一份新的試算表**並綁定。新增 `.clasp.json.example`（`.clasp.json` 已確認被 git 忽略）
- `appsscript.json` 時區改為 `Asia/Taipei`，Haru 已 `clasp push`
- 規則補充：Claude 可在本機讀取各種 ID，但絕不公開到 GitHub 或任何第三方服務（`docs/conventions/git.md` §2）
- Sheet 結構定案（設計見 `gas/approval/README.md`）：申請／承認記録／設定／承認者／スタッフ五張工作表，標題用日文；非機密設定放「設定」工作表；申請編號 `B-YYYYMMDD-NNN`；申請人用表單下拉選單選擇，結果在頻道 @提及（待決 #2 選 a）
- 新增 `config.js`（常數）、`setup.js`（`setupSheets()`），Haru review 通過，Claude 已 `clasp push`
- 分工調整：`clasp push` 改由 Claude 執行（review 後），部署仍由 Haru 執行（`docs/conventions/git.md` §4）

- Haru 執行 `setupSheets` 成功（編輯器中 `getActiveSpreadsheet()` 可取得綁定的試算表、時區為 Asia/Taipei），並在「承認者」「スタッフ」「設定」填值 → roadmap 步驟 2 完成

- 表單決定：表單與 Slack 訊息只用日文；表單以程式建立（`setupForm`）；商品状態 S/A/B/C 四級；品目用下拉選單
- 新增 `sheet.js`、`form.js`（`setupForm`、`handleFormSubmit`），以 mock 測過：申請編號依台北日期遞增、30000 剛好達門檻、金額非數字時拒絕。Haru review 通過，Claude 已 `clasp push`
- Haru 執行 `setupForm` 並以表單送出未達／達門檻各一筆，「申請」工作表的申請編號、承認要否、ステータス皆正確 → roadmap 步驟 3 完成

- 決定：MVP 另建專用 Slack App `store-ops-approval`（spike 的 App 保留）；每筆申請都在通知頻道 @申請者並附申請編號，達門檻者另發三按鈕承認依頼
- 新增 `slack.js`，`handleFormSubmit` 接上 Slack 通知，`ts` 以文字存入「申請」。mock 測試通過。Haru review 通過，Claude 已 `clasp push`

- Haru 建立 Slack App `store-ops-approval`、設定 `SLACK_BOT_TOKEN`、`testSlack` 成功；表單實測後 Slack 出現三則訊息（受付×2、承認依頼×1）→ roadmap 步驟 4 完成

- 步驟 5 設計決定：`response_url` 替換原訊息＋另發 @申請者 的結果通知（做法 a）
- 新增 `approval.js`（`doPost`、`showLastDoPost`），`sheet.js`／`slack.js` 補上找申請、寫承認記録、結果訊息；`appsscript.json` 加 `webapp` 設定。mock 測過 6 種情境（核准、重複點擊、非審批人、token 錯誤、無 token 欄位、交渉）。Haru review 通過，Claude 已 `clasp push --force`（manifest 有變更時，非互動模式的 `clasp push` 會顯示「Skipping push.」而略過）
  - 第一次 push 後，push 前就開著的編輯器分頁存檔，把程式碼蓋回舊版。關掉分頁後重新 push，經 Haru 同意以 `clasp clone-script` 下載到暫存資料夾比對，確認線上與 repo 一致。預防規則已寫進 `docs/conventions/git.md` §4
- Haru 設定 `SLACK_VERIFICATION_TOKEN`、部署 Web App、填 Request URL，實測按下「交渉」：`showLastDoPost` 顯示 `hasToken: true`、`outcome: ok … 要交渉` → roadmap 步驟 5 完成。待決 #1（`token` 仍有送出，已補記於 ADR-000）與 #3（`doPost` 內 `getActiveSpreadsheet()` 可用）同時解決

2026-11-29 session：
- 步驟 6-1：新增 `demo.js`（試算表選單「デモ → データをリセット」＋確認對話框，清除申請、承認記録、表單回覆），mock 測過 4 種情境（編輯器執行時不刪資料、取消、執行、空資料再執行）。決定不刪 Slack 舊訊息（Demo 改用新 channel 或錄影）。為擋下重設後編號重複的舊按鈕，`doPost` 加上「被點擊訊息的 `ts`（`container.message_ts`，已查 Slack 官方文件）須與『申請』存的 ts 一致」的檢查，mock 測過 8 種情境。Haru review 通過，Claude 已 `clasp push --force`（本機 manifest 未改仍出現「Skipping push.」，規則已更新於 `docs/conventions/git.md` §4）。Haru 部署新版本並實測通過：「デモ」選單、重設（清除與保留範圍）、重設後舊訊息按鈕被拒、新訊息正常承認（`ok: B-20261129-001 承認`）→ 6-1 完成
- 決定：GAS 程式碼的型別檢查列為 Phase 2（`docs/roadmap.md` Phase 2 第 7 項），MVP 維持純 JS。建議做法為 `// @ts-check` + JSDoc，不改 push 流程
- 步驟 6-2：不寫程式（不做預填連結、不放過去的申請）。三個情境＝未達門檻（新竹店 COACH 財布 NT$8,000）、承認（台北本店 LV バッグ NT$45,000）、交渉（台中店 ROLEX 時計 NT$380,000）；申請者與審批人用 Haru 兩個 Slack 帳號（第二個＝店員，主帳號＝審批人）。成員識別碼取錯導致 @提及異常，改從通知 channel 取得後正常，取得方式與症狀寫進 `gas/approval/README.md` §4（官方文件無法解釋同一 workspace 出現兩個識別碼）
- 步驟 6-3：`docs/demo.md`（5 分鐘、播放無聲錄影並現場講解、中日對照，確認後可能改為只有日文）。面試 Q&A 放 `docs/private/qa.md`（`docs/private/` 不進 git）
- 步驟 6-4：簡報與錄影由 Haru 自行製作；錄影只存在 Haru 的電腦
- 步驟 6-5：根目錄 `README.md`（中日對照，簡短說明 AI 協作，不放錄影連結與截圖）
- 步驟 6-6 完成：Haru push 到 GitHub，確認遠端 `main` 與本機一致（`5ee43ad`），遠端沒有 `docs/private/`、`.clasp.json`。Claude 的 push 曾因 Git Credential Manager 存的舊憑證失效而失敗，由 Haru 清除後自行 push。公開準備（Haru 授權執行）：備份整個 repo 到 `MyProjects/demo_retail_system-backup-2026-11-29`；`docs/context.md` 移到 `docs/private/context.md`（不進 git），更新所有引用；各文件刪去面試日期（舊 commit 內的保留，Haru 決定），FRD 升為 v0.3

## 進行中 / 下一步（最多 3 項，依優先順序）

1. Haru 製作簡報與錄影（照 `docs/demo.md`），完成後 roadmap 步驟 6 即全部完成
2. Haru 檢查日文用詞（`README.md`、`docs/demo.md`、待決 #6），修改後 commit 並 push
3. GitHub Issues / Projects 維持 Phase 2；MVP 完成後再決定要不要補幾張 Done 的 Issue

## 卡關與待決事項（需要我決定的事放這裡）

| # | 事項 | 現況 / 建議 |
|---|---|---|
| 1 | （已解決：2026-11-28 實測 `token` 欄位仍有送出） | — |
| 2 | （已解決：申請編號以 Slack @提及告知申請者） | — |
| 3 | （已解決：2026-11-28 實測綁定專案的 `doPost` 可用 `getActiveSpreadsheet()`） | — |
| 4 | （已解決：另建 `store-ops-approval`） | — |
| 5 | roadmap 暫定日期 | 請 Haru 確認是否可行 |
| 6 | 日文用詞檢查 | ADR-000 全文，以及 FRD v0.2 新增的段落（§7 階段說明、§9、改訂履歴），待 Haru 檢查 |
| 7 | `docs/design.md` 的語言 | 傾向與 ADR 相同（中日對照），Phase 2 撰寫前確認 |

## 環境備註（API key 位置、部署 ID、測試用 Slack channel 等，不寫實際金鑰）

| 項目 | 內容 |
|---|---|
| Slack workspace / channel / App 的 ID | Haru 自行保管，不寫進 repo |
| Spike：測試 channel | 已建立（Spike 專用） |
| Spike：Slack App | 已建立。Bot scope：`chat:write`。已加入測試 channel |
| Spike：GAS 專案 / Web App | 已建立並部署（Execute as Me、Anyone）；Slack Socket Mode 已關閉、Interactivity 已填 Request URL。已部署含 `SPIKE_LOG` 的版本。目前屬性 `UPDATE_MODE=chat_update`、`RETURN_MODE=text` |
| Spike：憑證位置 | GAS 指令碼屬性：`SLACK_BOT_TOKEN`（已設定）、`SPIKE_CHANNEL`（另有 `UPDATE_MODE`、`RETURN_MODE` 兩個測試開關） |
| MVP：試算表 | 已建立（由 `clasp create-script` 產生），ID 由 Haru 自行保管 |
| MVP：clasp | 在 Git Bash 執行；`gas/approval/.clasp.json` 只在本機（範本見 `.clasp.json.example`） |
| MVP：Google Form | 已建立（`setupForm`），ID 存指令碼屬性 `FORM_ID` |
| MVP：GAS 專案 / Web App 部署 ID | 專案已建立（綁定上述試算表）；Web App 已部署（執行身分「我」、存取權「所有人」）。改程式後需由 Haru 部署新版本 |
| MVP：Slack App | `store-ops-approval`，已建立並加入通知 channel。Bot scope `chat:write`；Socket Mode 關閉、Interactivity 已填 Request URL |
| MVP：指令碼屬性 | `SLACK_BOT_TOKEN`、`SLACK_VERIFICATION_TOKEN`（已設定）、`FORM_ID`（`setupForm` 自動寫入）、`LAST_DOPOST`（`doPost` 自動寫入） |
| MVP：憑證位置 | GAS 指令碼屬性（見上一列），不進 repo |
| Git | 分支 `main`，remote `origin` 為 GitHub public repo（`HaruYQing/store-ops-hub`）。作者身分只在本 repo 設定為 Haru＋noreply 地址。改寫前的備份在 `MyProjects/demo_retail_system-backup-2026-11-29`（含個人 Gmail 與 `docs/context.md` 的舊歷史，不要 push） |
