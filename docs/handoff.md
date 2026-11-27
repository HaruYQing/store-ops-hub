# 交接文件

> 格式固定為以下五段，更新時機見 `CLAUDE.md`。專案背景見 `docs/context.md`，協作方式見 `docs/collaboration.md`。
> 「上次完成」只保留最近一次 session 的成果，更新時覆寫；更早的歷史看 `git log`。
> 最後更新：2026-11-27

## 目前階段（MVP / Phase 2）

**MVP**：規劃文件已定案並納入版控，尚未寫產品程式碼。MVP 期限 2026-12-01，面試 Demo 2026-12-02 16:00。範圍與順序見 `docs/roadmap.md`。

## 上次完成（引用 FRD 編號）

2026-11-27 session：
- FRD 升為 v0.2：各需求加上階段標籤，MVP 為 FR-B1〜B3、NFR-03、NFR-06、NFR-07，其餘為 Phase 2
- 新增 `docs/roadmap.md`、`docs/adr/000-mvp-gas-only.md`（提案中，等待 spike 結果）
- 舊 handoff 內容拆到 `docs/context.md`、`docs/collaboration.md`、`docs/doc-conventions.md`；新增 `docs/git-conventions.md`
- `git init`，以 `.gitattributes` 統一 LF；commit message 改為英文、不加 AI 署名
- 以「新 session 能否看懂」為標準 review 全部文件並補強規則（handoff 更新方式、Phase 2 不寫文件、spike 程式碼不延用、roadmap 依賴欄）
- Spike（NFR-03、FR-B2）：官方文件查證與測試程式完成，**實測尚未進行**

## 進行中 / 下一步（最多 3 項，依優先順序）

1. Spike 實測：Haru 建立 Slack App 與 GAS 專案（`spikes/slack-gas-button/README.md` §2），跑 T1〜T6，結果寫入 spike README §4 與 ADR-000（roadmap 步驟 1）
2. 決定 GAS 程式碼的目錄與版控方式（待決 #3）。這是 roadmap 步驟 2 的前提，可以在等待 spike 時先決定
3. Sheet 結構與設定值（FR-B1、FR-B3；roadmap 步驟 2，不依賴 spike）

## 卡關與待決事項（需要我決定的事放這裡）

| # | 事項 | 現況 / 建議 |
|---|---|---|
| 1 | Spike 判定 | 尚未實測。#4（讀取 `X-Slack-Signature`）依文件判斷很可能不通過，屆時依 ADR-000「確認方法」提出替代方案給 Haru 選 |
| 2 | FR-B3「通知申請人」的方式 | Google Form 沒有申請人的 Slack 身分。可能做法：表單加一欄填 Slack 名稱，或把結果發到門市頻道並標示申請編號。roadmap 步驟 5 前決定 |
| 3 | GAS 程式碼的目錄與版控方式 | 目錄：MVP 程式碼放哪個資料夾（不延用 `spikes/`）。版控：clasp（本機編輯、push 到 GAS），或在 GAS 編輯器寫好後手動複製進 repo。roadmap 步驟 2 前決定 |
| 4 | MVP 的 Slack App | 沿用 spike 的 `spike-approval`，或另外建立 MVP 用的 App。建立 spike App 時一併考慮 |
| 5 | roadmap 暫定日期 | 請 Haru 確認是否可行 |
| 6 | 日文用詞檢查 | ADR-000 全文，以及 FRD v0.2 新增的段落（§7 階段說明、§9、改訂履歴），待 Haru 檢查 |
| 7 | `docs/design.md` 的語言 | 傾向與 ADR 相同（中日對照），Phase 2 撰寫前確認 |

## 環境備註（API key 位置、部署 ID、測試用 Slack channel 等，不寫實際金鑰）

| 項目 | 內容 |
|---|---|
| Slack workspace / 測試 channel | 未定 |
| Spike：Slack App | 未建立（預定名稱 `spike-approval`） |
| Spike：GAS 專案 / Web App 部署 ID | 未建立 |
| Spike：憑證位置 | GAS 指令碼屬性：`SLACK_BOT_TOKEN`、`SPIKE_CHANNEL`（另有 `UPDATE_MODE`、`RETURN_MODE` 兩個測試開關） |
| MVP：試算表 ID | 未建立 |
| MVP：Google Form | 未建立 |
| MVP：GAS 專案 / Web App 部署 ID | 未建立 |
| MVP：Slack App | 未定（見待決 #4） |
| MVP：憑證位置 | GAS 指令碼屬性（名稱待定） |
| Git | 本機 repo，分支 `main`，尚未設定 remote（GitHub） |
