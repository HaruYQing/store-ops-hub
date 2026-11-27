# 交接文件

> 格式固定為以下五段，更新時機見 `CLAUDE.md`。專案背景見 `docs/context.md`，協作方式見 `docs/collaboration.md`。
> 「上次完成」只保留最近一次 session 的成果，更新時覆寫；更早的歷史看 `git log`。
> 最後更新：2026-11-27

## 目前階段（MVP / Phase 2）

**MVP**：規劃文件已定案並納入版控；spike 實測完成，ADR-000 已核准（簽章驗證採選項 A）。尚未寫產品程式碼。**有未 commit 的變更**（spike 結果、ADR-000、handoff）。MVP 期限 2026-12-01，面試 Demo 2026-12-02 16:00。範圍與順序見 `docs/roadmap.md`。

## 上次完成（引用 FRD 編號）

2026-11-27 session：
- FRD 升為 v0.2：各需求加上階段標籤，MVP 為 FR-B1〜B3、NFR-03、NFR-06、NFR-07，其餘為 Phase 2
- 新增 `docs/roadmap.md`、`docs/adr/000-mvp-gas-only.md`（提案中，等待 spike 結果）
- 舊 handoff 內容拆到 `docs/context.md`、`docs/collaboration.md`、`docs/doc-conventions.md`；新增 `docs/git-conventions.md`
- `git init`，以 `.gitattributes` 統一 LF；commit message 改為英文、不加 AI 署名
- 以「新 session 能否看懂」為標準 review 全部文件並補強規則（handoff 更新方式、Phase 2 不寫文件、spike 程式碼不延用、roadmap 依賴欄）
- Spike（NFR-03、FR-B2）實測 T1〜T6 完成：#1〜#3 通過（#2 冷啟動附風險），#4 讀不到 header ❌。結果寫入 `spikes/slack-gas-button/README.md` §4 與 ADR-000「スパイク結果」
  - 實測中發現「執行項目」看不到 Web App 的 log，`Code.gs` 改為把 log 存進指令碼屬性 `SPIKE_LOG`（`dumpLog`／`clearLog`）
- 簽章驗證的替代方案：Haru 選擇 A（verification token＋payload 檢查），寫進 ADR-000，狀態改為已核准。選項 C（中繼服務）列為 Phase 2 的 ADR-002 候選

## 進行中 / 下一步（最多 3 項，依優先順序）

1. 決定 GAS 程式碼的目錄與版控方式（待決 #3），這是 roadmap 步驟 2 的前提
2. Sheet 結構與設定值（FR-B1、FR-B3；roadmap 步驟 2）
3. Google Form → GAS（FR-B1；roadmap 步驟 3）

## 卡關與待決事項（需要我決定的事放這裡）

| # | 事項 | 現況 / 建議 |
|---|---|---|
| 1 | `token` 欄位是否仍有送出 | ADR-000 選項 A 的前提，尚未確認。roadmap 步驟 5 實作時確認；若已不送，停下來回報 Haru，不自動改用 B |
| 2 | FR-B3「通知申請人」的方式 | Google Form 沒有申請人的 Slack 身分。可能做法：表單加一欄填 Slack 名稱，或把結果發到門市頻道並標示申請編號。spike 發現 `chat.update` 會觸發提及通知（推測），可一併考慮。roadmap 步驟 5 前決定 |
| 3 | GAS 程式碼的目錄與版控方式 | 目錄：MVP 程式碼放哪個資料夾（不延用 `spikes/`）。版控：clasp（本機編輯、push 到 GAS），或在 GAS 編輯器寫好後手動複製進 repo。roadmap 步驟 2 前決定 |
| 4 | MVP 的 Slack App | 沿用 spike 的 `spike-approval`，或另外建立 MVP 用的 App。建立 spike App 時一併考慮 |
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
| MVP：試算表 ID | 未建立 |
| MVP：Google Form | 未建立 |
| MVP：GAS 專案 / Web App 部署 ID | 未建立 |
| MVP：Slack App | 未定（見待決 #4） |
| MVP：憑證位置 | GAS 指令碼屬性（名稱待定）。需要 Bot token，以及 verification token（Slack App 設定頁 Basic Information → App Credentials） |
| Git | 本機 repo，分支 `main`，尚未設定 remote（GitHub） |
