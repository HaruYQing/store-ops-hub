# 文件格式規範

> 所有 `docs/` 文件的寫法規則。新增或修改文件前先讀這份。

---

## 1. 各文件的語言

| 文件 | 語言 | 理由 |
|---|---|---|
| `docs/frd.md` | 中日對照 | 對外交付物，展示日文文件化能力 |
| `docs/adr/*.md` | 中日對照 | 同上，ADR 是選型能力的核心證據 |
| `docs/design.md` | 未定（傾向與 ADR 相同） | 撰寫前先問 Haru |
| `README.md` | 中日對照 | 專案入口 |
| `docs/demo.md` | 中日對照（確認後可能改為只有日文） | 面試時照著講的 Demo 腳本 |
| `docs/private/` | 不限 | 不進 git（`.gitignore`），放不公開的筆記，例如面試 Q&A |
| `docs/roadmap.md`、`docs/handoff.md`、`docs/context.md`、`docs/collaboration.md`、`docs/conventions/git.md`、本文件 | 繁體中文 | 內部工作文件 |
| `gas/*/README.md` | 繁體中文（工作表名稱、欄位等畫面上的文字照實際的日文寫） | 內部實作說明 |
| Commit message | 英文 | 見 `docs/conventions/git.md` |

- **一律不使用簡體中文**
- 日文用詞請幫忙檢查（見 `docs/collaboration.md`）

---

## 2. 中日對照的寫法

- **日文在前、中文在後**
  - 長段落：先寫日文段落，再用 `>` 引用區塊寫中文
  - 需求表：用「項目 / 日本語 / 中文」三欄
  - 標題：`## 日本語 ／ 中文`
- 文件開頭放術語表，確保用詞一致（FRD §1 為全專案的術語基準）

---

## 3. FRD（`docs/frd.md`）

- **只寫 What / Why，不寫技術選型。** 技術選型寫在 `docs/design.md` 和 `docs/adr/`
  - 例：FRD 用使用者體驗的角度寫「Slack 按鈕操作 3 秒內回應」（NFR-03），用什麼技術達成則寫在 ADR
- 每條需求用 `### FR-xx` 當標題，讓它產生錨點（例如 `docs/frd.md#fr-b2`），供 Issue、ADR、PR 引用
  - **標題內不要加任何標籤**，否則錨點會改變
- 每張需求表的列：要件 ／ 需求、受入基準 ／ 驗收條件、優先度（MoSCoW）、フェーズ ／ 階段（MVP / Phase 2）
- 非功能需求表最後一欄為「フェーズ ／ 階段」
- 修改 FRD 時，**必須同步更新改訂履歴**並調整文件版本
- 對照日系開發流程：FRD ≈ 要件定義書；design.md + ADR ≈ 基本設計書

---

## 4. ADR（`docs/adr/`）

- 範本：**MADR**（含「考慮過的選項」與各選項優缺點，用來回答「為什麼選這個、不選另外兩個」）
- 檔名：`NNN-kebab-case-title.md`，編號三位數
  - `000`：MVP 的權宜決策（時間限制下的方針）
  - `001` 起：正式的選型決策
- 狀態：提案中 Proposed → 承認済み Accepted；被取代時標 Superseded 並連結新 ADR
- 引用需求時使用 FR / NFR 編號，不重寫需求內容

---

## 5. 圖

- **圖一律用 ASCII，不用 Mermaid**，因為要能在 GitHub 和 Google Docs 上同樣正常顯示
- 圖內的標籤用英文，避免中日文字在等寬字型中對不齊

---

## 6. 文件管理（docs-as-code）

```
 repo（正本）
 ├─ README.md
 ├─ CLAUDE.md
 ├─ spikes/              <- throwaway experiments, kept as evidence
 └─ docs/
    ├─ frd.md            <- requirements (source of truth)
    ├─ roadmap.md        <- MVP / Phase 2 scope and order
    ├─ handoff.md        <- session handoff (fixed format)
    ├─ context.md        <- project background, JD
    ├─ collaboration.md  <- how to work with Haru
    ├─ demo.md           <- demo script
    ├─ private/          <- not tracked by git (interview Q&A)
    ├─ conventions/      <- doc.md, git.md
    ├─ design.md         <- Phase 2
    └─ adr/
        │
        │ one-way sync before interview (repo -> Google, never reverse)
        ▼
 Google Docs (read-only copy, header says "generated, do not edit" + git tag)

 Google Slides: made directly on Google, not synced
```

- 同步方式（暫定）：`pandoc` 轉成 .docx，上傳 Drive 並轉為 Google Docs。FRD 定版 v1.0 時先試一次
