# Store Ops Hub

作品集：模擬二手連鎖店的營運自動化（GWS + Slack API）。MVP 已於 2026-12-01 完成，面試已結束，目前進行 Phase 2。背景與 JD 見 `docs/private/context.md`（不進 git，不公開）。

## 開工前

- 新 session 開始時，先讀 `docs/handoff.md` 和 `docs/roadmap.md` 再動工
- 協作方式見 `docs/collaboration.md`：有疑問先提出，全部解決後才動工

## 工作規則

- 目前進行 Phase 2-1（模組 B 擴充：52 家門市、4 區、案件化批量登記），範圍與步驟見 `docs/roadmap.md`「Phase 2-1 實作順序」。roadmap 上其他 Phase 2 項目的**程式碼和文件都不要動手**（例如正式 ADR-001〜003、`docs/design.md`），除非 Haru 指示。各需求的階段見 `docs/frd.md` 每條需求的「フェーズ ／ 階段」列
- `spikes/` 的程式碼是用完即丟的實驗，不延用為 MVP 的產品程式碼
- 每完成一個有意義的段落（一條需求、一個決策、遇到卡關），以及 session 結束前，都要更新 `docs/handoff.md`，並維持它的固定五段格式
  - 「上次完成」只保留最近一次 session 的成果，覆寫舊內容；更早的歷史看 `git log`
- session 結束前，問 Haru 要不要 commit。沒有 commit 的話，在 handoff「目前階段」註明「有未 commit 的變更」

## Git

- Commit message 一律用英文，格式採 Conventional Commits
- **不加 `Co-Authored-By` 或任何 AI 署名 trailer**
- commit 前先問 Haru，除非該次指示明確要求 commit
- 詳細規範見 `docs/conventions/git.md`

## 文件索引

- 交接：docs/handoff.md（隨時更新）
- 範圍與實作順序：docs/roadmap.md
- 需求正本：docs/frd.md（以 FR-ID 標示），實作前先讀對應段落
- 架構決策：docs/adr/
- 專案背景與 JD：docs/private/context.md（不進 git）
- 協作偏好：docs/collaboration.md
- 文件格式規範：docs/conventions/doc.md（寫文件前先讀）
- Git 規範：docs/conventions/git.md（commit 前先讀）
- 技術驗證：spikes/
- 進度：GitHub Issues / Projects（尚未建立）

## 文件同步

- `docs/` 是正本。Google Docs 為發布用副本，只做 repo → Google 的單向同步
- 修改 frd.md 時，同步更新改訂履歴
