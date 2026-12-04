# 交接文件

> 格式固定為以下五段，更新時機見 `CLAUDE.md`。專案背景見 `docs/private/context.md`（不進 git），協作方式見 `docs/collaboration.md`。
> 「上次完成」只保留最近一次 session 的成果，更新時覆寫；更早的歷史看 `git log`。
> 最後更新：2026-12-04

## 目前階段（MVP / Phase 2）

**MVP 完成**（面試已結束）。**Phase 2 開始**：Haru 指示在既有 Phase 2 之上擴充模組 B（52 家門市、4 區、案件化批量登記），列為 Phase 2 第 1 項，順序見 `docs/roadmap.md`「Phase 2-1 實作順序」。目前完成步驟 1（FRD v1.0、ADR-004），尚未動程式。

## 上次完成（引用 FRD 編號）

2026-12-04 session（Phase 2-1 設計）：
- 查證收購記錄的實務：日本古物営業法原則上一次收購總額未滿 1 萬日圓免記帳，但書籍、CD/DVD 等品項不論金額都要記；台灣的規定沒查到。實務上收進的商品都要上架，必定登錄庫存 → 決定**全部商品都登記**
- 決定（Haru 同意全部建議）：52 家門市命名「1号店〜52号店」；4 區「北部／中部／南部／東部エリア」各 13 家（1〜13、14〜26、27〜39、40〜52），各區 1 位區經理與 1 個頻道，對應關係放工作表；門檻以單件商品判斷（整案總額規則留待日後）；只有該區區經理能審該區商品；承認依頼以案件為單位一則訊息、逐件按鈕，每按一件即時更新，整案判斷完才在討論串 @申請人；受付通知私訊申請人；表單改用 GAS 網頁應用程式（ADR-004），撤回 FR-B1「Slack 上的表單」；資料暫存試算表、按月或按年切檔，資料庫留給 ADR-002
- 文件：FRD 升 v1.0（定版）（術語表、§2、§4、§6、FR-B1〜B3、§9、§10 Q6）；roadmap Phase 2 重排（新第 1 項＋「Phase 2-1 實作順序」）；新增 `docs/adr/004-kaitori-form-gas-webapp.md`；ADR-000 補充資訊加註 ADR-004；FRD 依 Haru 意見定為 v1.0（狀態「承認済み」），roadmap 的「FRD 定版 v1.0」標為完成；`CLAUDE.md` 改為反映 Phase 2-1 已開始（Haru 同意）
- 面試結束後的背景更新（Haru 決定：維持日文優先，展示對象以日系企業為主；JD 保留作為設計參考）：`docs/private/context.md` §1 改為「作品集持續開發」並在 JD 前加註；`docs/collaboration.md` 選型標準的「面試說服力」改為「作品集說服力」；roadmap、`docs/conventions/doc.md`、`gas/approval/README.md` 中現在式的面試用語一併改掉。ADR-000、roadmap 的 MVP 段落、FRD 改訂履歴等歷史紀錄保留不改

## 進行中 / 下一步（最多 3 項，依優先順序）

1. Haru review FRD v1.0、roadmap、ADR-004（含日文用詞），之後 commit 並 push
2. Phase 2-1 步驟 2：店舗、エリア工作表與通知路由。動工前先提出工作表設計與 ADR-004 留下的「表單存取限制」方案
3. `README.md` 仍描述 MVP（3 家店），Phase 2-1 實作完成後再更新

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
