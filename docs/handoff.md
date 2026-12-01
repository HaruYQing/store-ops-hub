# 交接文件

> 格式固定為以下五段，更新時機見 `CLAUDE.md`。專案背景見 `docs/private/context.md`（不進 git），協作方式見 `docs/collaboration.md`。
> 「上次完成」只保留最近一次 session 的成果，更新時覆寫；更早的歷史看 `git log`。
> 最後更新：2026-12-01

## 目前階段（MVP / Phase 2）

**MVP**：roadmap 步驟 0〜5 完成，表單 → Sheet → Slack 承認按鈕 → 結果通知已實測通過。步驟 6 的 6-1〜6-3、6-5、6-6 完成，repo 已公開在 GitHub；簡報已由 Claude 製作（2026-11-30，Google Slides 10 頁、全日文、附講者備忘稿，直接在 Google 上製作不進 repo，連結由 Haru 保管；待 Haru review），只剩 Haru 錄影。MVP 期限 2026-12-01，面試日期見 `docs/private/context.md`。範圍與順序見 `docs/roadmap.md`。

## 上次完成（引用 FRD 編號）

2026-11-30〜12-01 session（面試口說練習，不改程式）：
- Haru 用中文口頭介紹 Demo，Claude 以開發者角度指出不精確處（未達門檻仍會在頻道發受付通知、門檻是 ≥30,000、通知是發到頻道 @全部審批人而非私訊、議價在 MVP 只記錄、漏講按鈕回程 `doPost` 與審批後的結果處理、Phase 2 漏了 Slack 內申請／防竄改／簽章驗證／FR-B4 升級通知），並以面試官角度提出 13 題。非技術題 1〜6 由 Haru 作答並修正；技術題 7〜13 由 Claude 依程式碼與 ADR-000 給出參考答案（第 13 題 AI 協作分工需由 Haru 依實際情況調整）
- 決定：受付通知改為私訊申請者（頻道只留承認依頼與結果）列為 Phase 2，MVP 期限當天不改程式，面試時當作改善點講。已寫進 `docs/roadmap.md` Phase 2 第 1 項。實作時：改 `slack.js` 的 `notifyApplicant_`，先查 Slack 文件確認只有 `chat:write` 的 Bot 能否直接私訊（是否需開 App Home Messages Tab），不用 ephemeral（申請編號留不住），沒有 Slack ID 時的退路待定
- 2026-12-01：依 Haru 的意見重寫導入效益的論點。原本「電話等待時間不固定 → 10 分鐘內」說服力不足（電話也可以很快），改為：通話中店員無法接客（最重要）、口頭傳達易漏細節、審批人開會時無法接聽；新流程則是送出後立刻回到接客、審批人看到欄位齊全的申請、手空時再回覆。簡報第 2 頁（課題三點）、第 4 頁（改為電話與新流程對照表，拿掉想定數字與「（想定）」）與備忘稿已改；repo 同步：FRD 升 v0.4（§2 P2 影響、§3 指標改為「為審批中斷接客的時間：通話時間 → 0」，補改訂履歴）、`README.md` §1、`docs/demo.md` 3-1
- 2026-12-01：依 Haru 的意見，講者備忘稿改用非技術說法（MVP→今回の試作品、スパイク→小規模な事前検証、ADR→選定理由の記録、次のフェーズ→今後の拡張、閾値→設定金額、署名検証先說明用途）；技術名詞可留在投影片。「Slack で完結」不精確（也用到表單與試算表），投影片第 3 頁標題、`README.md` §1、`docs/demo.md` 改為「流れを自動化」；投影片第 5、6 頁與 `docs/demo.md` 的「閾値」改為「設定金額」。`README.md` 技術段落的「承認閾値」保留（FRD 術語）

## 進行中 / 下一步（最多 3 項，依優先順序）

1. Haru review 簡報（含日文用詞與備忘稿），並照 `docs/demo.md` 錄影，完成後 roadmap 步驟 6 即全部完成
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
