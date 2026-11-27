# 交接文件

> 格式固定為以下五段，更新時機見 `CLAUDE.md`。專案背景見 `docs/context.md`，協作方式見 `docs/collaboration.md`。
> 最後更新：2026-11-27

## 目前階段（MVP / Phase 2）

**MVP**：規劃文件已定案並納入版控，尚未寫產品程式碼。MVP 期限 2026-12-01，面試 Demo 2026-12-02 16:00。範圍與順序見 `docs/roadmap.md`。

## 上次完成（引用 FRD 編號）

- FRD 升為 v0.2：各需求加上階段標籤，MVP 為 FR-B1〜B3、NFR-03、NFR-06、NFR-07，其餘為 Phase 2
- 新增 `docs/roadmap.md`、`docs/adr/000-mvp-gas-only.md`（提案中，等待 spike 結果）
- 舊 handoff 內容拆到 `docs/context.md`、`docs/collaboration.md`、`docs/doc-conventions.md`
- Spike（NFR-03、FR-B2）：官方文件查證與測試程式完成，**實測尚未進行**
- Haru review 完規劃文件，`git init` 並完成首次 commit（roadmap 步驟 0）；以 `.gitattributes` 統一 LF
- 新增 `docs/git-conventions.md`：commit message 用英文、不加 `Co-Authored-By`、commit 前先問 Haru

## 進行中 / 下一步（最多 3 項，依優先順序）

1. Spike 實測：Haru 依 `spikes/slack-gas-button/README.md` §2 手動設定，跑 T1〜T6，結果寫入 spike README §4 與 ADR-000（roadmap 步驟 1）
2. 決定 GAS 程式碼的版控方式（待決 #3），寫程式前必須決定
3. Sheet 結構與設定值（FR-B1、FR-B3；roadmap 步驟 2）

## 卡關與待決事項（需要我決定的事放這裡）

| # | 事項 | 現況 / 建議 |
|---|---|---|
| 1 | Spike 判定 | 尚未實測。#4（讀取 `X-Slack-Signature`）依文件判斷很可能不通過，屆時提出替代方案給 Haru 選 |
| 2 | FR-B3「通知申請人」的方式 | Google Form 沒有申請人的 Slack 身分。可能做法：表單加一欄填 Slack 名稱，或把結果發到門市頻道並標示申請編號。實作步驟 5 前決定 |
| 3 | GAS 程式碼如何納入版控 | 選項：clasp（本機編輯、push 到 GAS），或在 GAS 編輯器寫好後手動複製進 repo。`git init` 後、寫程式前決定 |
| 4 | roadmap 暫定日期 | 請 Haru 確認是否可行 |
| 5 | `docs/design.md` 的語言 | 傾向與 ADR 相同（中日對照），Phase 2 撰寫前確認 |

## 環境備註（API key 位置、部署 ID、測試用 Slack channel 等，不寫實際金鑰）

| 項目 | 內容 |
|---|---|
| Spike GAS 專案 | 未確認是否已建立 |
| Spike Web App 部署 ID / `/exec` URL | 未建立 |
| Slack App | 預定名稱 `spike-approval`，未確認是否已建立 |
| 憑證位置 | GAS 指令碼屬性：`SLACK_BOT_TOKEN`、`SPIKE_CHANNEL`（另有 `UPDATE_MODE`、`RETURN_MODE` 兩個測試開關） |
| 測試用 Slack channel | 未定 |
| Git | 本機 repo，分支 `main`，尚未設定 remote（GitHub） |
