## 開工前

- 新 session 開始時，先讀 `docs/handoff.md` 和 `docs/roadmap.md` 再動工
- 協作方式見 `docs/collaboration.md`：有疑問先提出，全部解決後才動工

## 工作規則

- 目前只實作 MVP，Phase 2 項目不要動手。各需求的階段見 `docs/frd.md` 每條需求的「フェーズ ／ 階段」列，範圍與順序見 `docs/roadmap.md`
- 每完成一個有意義的段落（一條需求、一個決策、遇到卡關），以及 session 結束前，都要更新 `docs/handoff.md`，並維持它的固定五段格式

## Git

- Commit message 一律用英文，格式採 Conventional Commits
- **不加 `Co-Authored-By` 或任何 AI 署名 trailer**
- commit 前先問 Haru，除非該次指示明確要求 commit
- 詳細規範見 `docs/git-conventions.md`

## 文件索引

- 交接：docs/handoff.md（隨時更新）
- 範圍與實作順序：docs/roadmap.md
- 需求正本：docs/frd.md（以 FR-ID 標示），實作前先讀對應段落
- 架構決策：docs/adr/
- 專案背景與 JD：docs/context.md
- 協作偏好：docs/collaboration.md
- 文件格式規範：docs/doc-conventions.md（寫文件前先讀）
- Git 規範：docs/git-conventions.md（commit 前先讀）
- 技術驗證：spikes/
- 進度：GitHub Issues / Projects（尚未建立）

## 文件同步

- `docs/` 是正本。Google Docs 為發布用副本，只做 repo → Google 的單向同步
- 修改 frd.md 時，同步更新改訂履歴
