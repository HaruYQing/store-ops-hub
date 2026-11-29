# Git 規範

> 給 Claude Code 與 Haru 共同遵守。最重要的規則同時寫在 `CLAUDE.md`，確保每個 session 都會讀到。

---

## 1. Commit message

- **一律用英文**
- **不加 `Co-Authored-By` 或任何 AI 署名 trailer**
- 格式採 [Conventional Commits](https://www.conventionalcommits.org/)：

```
<type>(<scope>): <summary>

<body: why, not what — optional>

<footer: Closes #n — optional>
```

| 欄位 | 規則 |
|---|---|
| type | `feat` 新功能、`fix` 修正、`docs` 文件、`refactor` 重構、`test` 測試、`chore` 雜項（設定、工具）、`spike` 技術驗證 |
| scope | 可省略。模組用 `b-approval`、`a-report`、`c-reservation`；文件用 `frd`、`adr`、`roadmap`、`handoff` |
| summary | 祈使句、小寫開頭、不加句號、72 字元以內。例：`add request ID generation` |
| body | 說明「為什麼」。實作需求時引用 FR / NFR 編號，例：`Implements FR-B1.` |
| footer | 有 GitHub Issue 之後，寫 `Closes #n` |

範例：

```
feat(b-approval): post approval buttons to area manager

Implements FR-B2. Requests below the threshold (FRD Q1) are
recorded only, without an approval message.
```

---

## 2. 何時 commit

- **commit 前先問 Haru**，除非 Haru 在該次指示中明確要求 commit
- session 結束前問 Haru 要不要 commit；沒有 commit 的話，在 `docs/handoff.md`「目前階段」註明「有未 commit 的變更」
- **push 到 GitHub（public repo）前也要先問 Haru**；push 前掃描要送出的 commit 有無憑證與 ID
- 一個 commit 只做一件有意義的事（一條需求、一個決策、一次文件整理）
- 和該變更相關的 `docs/handoff.md` 更新，放在同一個 commit
- commit 前確認沒有憑證（NFR-06）：token、Signing Secret、Web App `/exec` URL 都不能進 repo
- Slack 的 workspace / App / channel ID、GAS 的部署 ID、試算表 ID 也不進 repo，由 Haru 自行保管；文件裡只記「已建立 / 已部署」等狀態
  - Claude 可以在本機讀取這些 ID（例如 `.clasp.json`），但**絕對不可以公開**：不寫進 repo、不 push 到 GitHub、不傳給任何第三方服務

---

## 3. 分支

| 階段 | 做法 | 理由 |
|---|---|---|
| MVP | 直接在 `main` commit | 一個人開發、尚未設定 Issues，分支只會增加負擔 |
| Phase 2 | 一張 Issue 一個分支（`feat/fr-b4-escalation`），一個 PR 對應一張 Issue | 對應 GitHub Issues / Projects 的進度管理流程 |

---

## 4. GAS（clasp）

- GAS 程式碼的正本是 repo，以 clasp 同步到 GAS（決策見 ADR-000）
- 一個 GAS 專案對應一個目錄：MVP 為 `gas/approval/`。clasp 指令在該目錄下執行（`.clasp.json` 在同一層）
- clasp 與 npm 指令在 **Git Bash** 執行：Haru 的 PowerShell 執行原則會擋下 `npm.ps1`、`clasp.ps1`，不為此放寬安全設定
- `.clasp.json` 含 scriptId，不進 repo（已在 `.gitignore`）；commit `.clasp.json.example` 當範本
- **`clasp push` 由 Claude 執行，部署一律由 Haru 手動執行**（2026-11-28 由「兩者皆 Haru」改為此分工）
  - push 前：Claude 先執行 `clasp show-file-status`，確認上傳清單只有預期的檔案；Haru review 過程式碼並同意後才 push
  - clasp 使用 Haru 的 Google 帳號授權。Claude 只執行 `show-file-status` 與 `push`，不執行部署（`create-deployment`、`update-deployment`）或其他會改動 GAS 專案設定的指令
  - 需要部署時，Claude 告知 Haru 並附上指令
- `clasp push` 會用本機檔案**整個取代**線上專案的程式碼，執行前要先 commit 或至少確認 diff
- **push 前，Haru 先關掉所有 GAS 編輯器分頁；push 後再重新打開。** push 前就開著的分頁若再存檔，會用舊程式碼蓋掉剛 push 的內容（2026-11-28 實際發生：`approval.js` 消失、程式碼退回前一版）
- 不在 GAS 編輯器裡直接改程式碼，repo 是正本
- push 只更新 GAS 的 HEAD；Slack 呼叫的 `/exec` 要部署新版本後才會改變
- 本機與線上的 `appsscript.json` 不同時，`clasp push` 會詢問是否覆蓋，非互動模式下會顯示「Skipping push.」並略過。本機的 manifest 沒改，也可能遇到（2026-11-29 實際發生，推測是 Haru 在編輯器部署後，線上的 manifest 被改寫）。用 `git diff appsscript.json` 確認本機 manifest 沒有未經 review 的變更後，改用 `clasp push --force`

---

## 5. 禁止事項

- 不 `push --force`、不改寫已 push 的歷史
- 不跳過 hooks（`--no-verify`）
- 不 commit `.gitignore` 排除的檔案

---

## 6. 換行

- 由 `.gitattributes` 統一為 LF，不要另外修改 `core.autocrlf` 的行為
