# Roadmap

> 只寫範圍與順序，需求細節一律引用 `docs/frd.md` 的編號，不在這裡重寫。
> 最後更新：2026-12-04

```
 11/27 (Fri)       11/28-11/30            12/1 (Tue)     D-day
 planning docs --> spike + MVP build --> MVP freeze --> interview demo --> Phase 2
```

---

## 1. MVP（2026-12-01 前完成）

**目標：** 跑通高額收購審批流程（模組 B），作為面試 Demo。

```
[Staff] --Google Form--> GAS --> Sheet (record + request ID)
                          |
                          '--> Slack (AM) [Approve / Reject / Negotiate]
                                   |
                     click --> GAS doPost --> Sheet + notify staff
```

### 範圍

| 類別 | 編號 |
|---|---|
| 功能需求 | FR-B1、FR-B2、FR-B3 |
| 非功能需求 | NFR-03、NFR-06、NFR-07 |

技術方針：`docs/adr/000-mvp-gas-only.md`

### MVP 相對 FRD 的簡化（Phase 2 補完）

| 編號 | MVP 的做法 | 與 FRD 的差異 |
|---|---|---|
| FR-B1 | 用 Google Form 申請，一次一件商品；申請編號以 Slack 訊息告知申請者 | FRD v1.0 要求以案件為單位批量登記所有商品；不含照片。Google Form 的確認畫面無法顯示動態的申請編號 |
| FR-B2 | 「議價」按鈕只記錄為「需議價」 | 不輸入新金額 |
| FR-B3 | 審批紀錄寫入 Sheet | 不記錄議價的金額變更；紀錄可被編輯（NFR-01 未達成） |
| NFR-03 | GAS 同步處理，3 秒內含處理時間 | 依 spike 結果確認 |

### 實作順序

日期為暫定。MVP 的產品程式碼另開目錄撰寫，不延用 `spikes/` 的程式碼；目錄與版控方式見 handoff 待決事項。

| # | 步驟 | 對應 | 依賴 | 暫定日 |
|---|---|---|---|---|
| 0 | 規劃文件 review → `git init` → 首次 commit ✅ | — | — | 11/27 |
| 1 | Spike 實測與判定，結果寫入 ADR-000 ✅ | NFR-03、FR-B2 | Haru 手動建立 Slack App 與 GAS 專案 | 11/27 |
| 2 | Sheet 結構（申請、審批紀錄）與設定值（門檻 FRD Q1）✅ | FR-B1、FR-B3 | GAS 程式碼的目錄與版控方式決定後 | 11/28 |
| 3 | Google Form → GAS：產生申請編號、寫入 Sheet ✅ | FR-B1 | 2 | 11/29 |
| 4 | 達門檻 → 發送三按鈕訊息給區經理；未達門檻只記錄 ✅ | FR-B2 | 1（spike 判定）、3 | 11/29 |
| 5 | 按鈕 → `doPost`：驗證 token 與 payload（ADR-000）、寫入審批紀錄、更新原訊息、通知申請人 ✅ | FR-B3、NFR-03 | 1（spike 判定）、4、「通知申請人」方式決定後 | 11/30 |
| 6 | Demo 準備：重設用函式 `resetDemoData()`、樣本資料、Demo 腳本（含開始前預熱 GAS）、簡報（Google Slides）、錄影備案（時間允許時）、README、推上 GitHub | — | 5 | 12/1 |

步驟 2、3 不依賴 spike，可以在等待 spike 實測時先做。

---

## 2. Phase 2（MVP 之後）

優先順序：先補完 B，再做 A，最後做 C。理由：JD 的核心是 GWS + Slack API，B 技術含量最高、是作品集主打；Zapier/Make（C）屬加分條件。

| 順序 | 項目 | 對應 |
|---|---|---|
| 1 | 組織擴大與案件化：52 家門市、4 區、各區 Slack 頻道；以案件為單位批量登記所有商品，達門檻的商品自動送審、逐件審批；受付通知私訊申請者，承認依頼與結果發到該區頻道（細項見下方「Phase 2-1 實作順序」） | FR-B1、FR-B2、FR-B3、ADR-004 |
| 2 | 補完 MVP 其餘的簡化：照片、議價金額、審批紀錄不可竄改 | FR-B1、FR-B3、NFR-01 |
| 3 | 審批服務正式選型（簽章驗證、非同步處理、資料庫），可能取代 ADR-000。全部登記後資料量變大，試算表的上限與效能是選型論據之一 | ADR-002、NFR-03 |
| 4 | 升級通知、照片辨識 | FR-B4、FR-B5 |
| 5 | 模組 A：店舖日報 | FR-A1〜A4 |
| 6 | 模組 C：收購預約 | FR-C1〜C4 |
| 7 | 橫切關注點：權限、錯誤通知、中日雙語 | NFR-02、NFR-04、NFR-05 |
| 8 | GAS 程式碼加上型別檢查：先用 `// @ts-check` + JSDoc + `@types/google-apps-script`（不改 push 流程），視需要再改寫為 TS 並自行建置（clasp 3 不再內建 TS 轉譯；觸發函式須保持為全域函式） | — |

### Phase 2-1 實作順序（2026-12-04 決定）

| # | 步驟 | 對應 |
|---|---|---|
| 1 | FRD v1.0（新版 FR-B1〜B3）、ADR-004（登記表單的方式） | FRD、ADR-004 |
| 2 | 店舗、エリア的資料結構與通知路由（各區頻道、只有該區區經理能審） | FR-B2、FR-B3 |
| 3 | 案件與商品的資料模型、批量登記表單（GAS 網頁應用程式） | FR-B1 |
| 4 | 以案件為單位的承認依頼、逐件審批、整案判斷完後通知申請人；受付通知改私訊 | FR-B1、FR-B2、FR-B3 |

- 資料仍存在試算表，按月或按年切換新檔案；正式資料庫在第 3 項決定
- Demo 時 4 位區經理可對應到同一個 Slack 帳號，4 個頻道照樣分開

### Phase 2 的文件與管理工作

- 正式 ADR：001 日報、002 審批服務、003 預約、橫切關注點（素材見 `docs/private/context.md` §4，不公開）
- `docs/design.md`（語言待定）
- FRD 已定版 v1.0（2026-12-04）；試做一次 Google Docs 同步
- FR 轉 GitHub Issues，設定 Projects
