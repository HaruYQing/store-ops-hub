# Store Ops Hub

中古品チェーンの店舗運営を、Google Workspace と Slack API で自動化するポートフォリオです。現在は MVP として、高額買取の承認フロー（モジュールB）が動作します。

> 以 Google Workspace 與 Slack API 自動化二手連鎖店店舖營運的作品集。目前以 MVP 形式完成高額收購的審批流程（模組 B）。

> ※ 架空の中古品チェーン（台湾3店舗）を想定したシナリオです。 ／ ※ 以虛構的二手連鎖店（台灣 3 間門市）為情境。

---

## 1. 解決する課題 ／ 解決的問題

高額買取では、スタッフが電話でエリアマネージャー（AM）に確認しています。通話中はスタッフが接客できず、口頭のため細かい情報が漏れやすく、承認者が会議中なら電話に出られません。誰がいつ承認したかの記録も残りません（`docs/frd.md` P2）。

> 高額收購時，店員以電話詢問區經理。通話期間店員無法接待顧客，口頭傳達容易漏掉細節，審批人開會時也無法接聽。而且不會留下誰在什麼時候核准的紀錄（`docs/frd.md` P2）。

この MVP では、Google フォーム・Slack・スプレッドシートを組み合わせ、申請から承認・記録までの流れを自動化します。

> 這個 MVP 結合 Google 表單、Slack 與試算表，將申請、審批到記錄的流程自動化。

---

## 2. 構成 ／ 架構

```
 staff                       area manager
   |                              |
   | Google Form                  | Slack buttons
   v                              v
 GAS (form trigger)          GAS Web App (doPost)
   |  request ID, threshold     |  verify, update status
   v                            v
 +------------------------------------------+
 | Spreadsheet: requests / approval log /   |
 |              settings / approvers / staff|
 +------------------------------------------+
   |                            |
   +--> Slack: notice,          +--> Slack: replace message,
        approval request             notify applicant
```

| 機能 ／ 功能 | 日本語 | 中文 | 要件 ／ 需求 |
|---|---|---|---|
| 申請 ／ 申請 | Google フォームで申請し、申請番号（`B-YYYYMMDD-NNN`）を Slack で申請者に知らせる | 以 Google 表單申請，申請編號（`B-YYYYMMDD-NNN`）以 Slack 告知申請人 | FR-B1 |
| 承認依頼 ／ 送審 | 提示金額が承認閾値（NT$30,000）以上なら、AM に「承認／却下／交渉」ボタン付きの依頼を送る。未満は記録のみ | 金額達審批門檻（NT$30,000）時，發送附「核准／駁回／議價」按鈕的請求給區經理；未達門檻只記錄 | FR-B2 |
| 判断と記録 ／ 判斷與記錄 | ボタンの判断を承認記録に保存し、元のメッセージを結果に置き換え、申請者に通知する | 將按鈕的判斷寫入審批紀錄，把原訊息換成結果，並通知申請人 | FR-B3 |

デモの流れは `docs/demo.md` を参照してください。

> 展示流程請見 `docs/demo.md`。

---

## 3. 技術選定 ／ 技術選型

期限と開発体制（1名）を考慮し、MVP は GAS とスプレッドシートだけで構築しました。前期検討の Cloud Run + Firestore は、未経験のインフラ構築を含むため見送りました。決定の経緯は `docs/adr/000-mvp-gas-only.md` にあります。

> 考量期限與開發人力（1 人），MVP 只用 GAS 與試算表建置。前期構想的 Cloud Run + Firestore 包含尚未有經驗的基礎設施建置，因此暫緩。決策經過見 `docs/adr/000-mvp-gas-only.md`。

採用前に、Slack ボタンへ3秒以内に応答できるかをスパイクで実測しました（`spikes/slack-gas-button/`）。

> 採用前，先用 spike 實測能否在 3 秒內回應 Slack 按鈕（`spikes/slack-gas-button/`）。

---

## 4. セキュリティ ／ 安全性

GAS の Web App はリクエストヘッダーを読めないため、Slack の署名検証ができません。MVP では次のチェックで補い、1つでも通らなければ処理しません。

> GAS 的 Web App 讀不到 request header，無法驗證 Slack 簽章。MVP 以下列檢查補強，任何一項不通過就不處理。

| # | 日本語 | 中文 |
|---|---|---|
| 1 | ペイロードの `token` が verification token と一致する | payload 的 `token` 與 verification token 一致 |
| 2 | 押した人が「承認者」シートに登録されている | 按按鈕的人登記在「承認者」工作表 |
| 3 | 申請が「承認待ち」である（スクリプトロック内で確認し、二重承認を防ぐ） | 申請仍為「承認待ち」（在 script lock 內確認，防止重複核准） |
| 4 | 押されたメッセージの `ts` が、申請に記録したものと一致する（古いボタンを拒否） | 被點擊訊息的 `ts` 與申請記錄的一致（拒絕舊按鈕） |

verification token は Slack が非推奨としている方式で、署名検証の代わりにはなりません。正式な署名検証は Phase 2 で対応します。トークンなどの認証情報はスクリプト プロパティに保存し、リポジトリには含めません。

> verification token 是 Slack 已不建議使用的方式，無法取代簽章驗證，正式的簽章驗證在 Phase 2 處理。token 等憑證存在指令碼屬性，不進 repo。

---

## 5. MVP の範囲と Phase 2 ／ MVP 範圍與 Phase 2

| 日本語 | 中文 |
|---|---|
| 申請は Google フォーム（Slack 上のフォームと写真は Phase 2） | 申請用 Google 表單（Slack 上的表單與照片在 Phase 2） |
| 交渉は「要交渉」と記録するのみ（金額の入力は Phase 2） | 議價只記錄為「要交渉」（輸入金額在 Phase 2） |
| 承認記録はスプレッドシートで、手動編集できる（改ざん防止は Phase 2） | 審批紀錄存在試算表，可被手動編集（防竄改在 Phase 2） |
| 処理は同期的で、署名検証なし（承認サービスの正式選定は Phase 2） | 同步處理、無簽章驗證（審批服務正式選型在 Phase 2） |

Phase 2 では、店舗日報（モジュールA）と買取予約（モジュールC）も追加する予定です。範囲と順序は `docs/roadmap.md` にあります。

> Phase 2 預計再加入店舖日報（模組 A）與收購預約（模組 C）。範圍與順序見 `docs/roadmap.md`。

---

## 6. ドキュメント ／ 文件

| ファイル ／ 檔案 | 日本語 | 中文 |
|---|---|---|
| `docs/frd.md` | 機能要件定義書（何を・なぜ作るか） | 功能需求文件（做什麼、為什麼） |
| `docs/adr/` | 技術選定の記録（ADR） | 技術選型紀錄（ADR） |
| `docs/roadmap.md` | MVP / Phase 2 の範囲と実装順序 | MVP / Phase 2 的範圍與實作順序 |
| `docs/demo.md` | デモ台本 | Demo 腳本 |
| `spikes/` | 技術検証（使い捨てのコード） | 技術驗證（用完即丟的程式碼） |
| `gas/approval/README.md` | 実装の説明と初期設定の手順 | 實作說明與初次設定步驟 |

```
 ├─ README.md
 ├─ CLAUDE.md          <- rules for the AI pair (Claude Code)
 ├─ docs/              <- requirements, ADR, roadmap, demo script, conventions
 ├─ gas/approval/      <- module B (GAS, managed with clasp)
 └─ spikes/            <- throwaway experiments, kept as evidence
```

---

## 7. 開発の進め方 ／ 開發方式

要件定義（FRD）→ MVP と Phase 2 への分割 → 不確実な技術のスパイク → ADR → 実装、の順に進めました。判断や課題は `docs/` と git の履歴に残しています。

> 依「需求定義（FRD）→ 切分 MVP 與 Phase 2 → 對不確定的技術做 spike → ADR → 實作」的順序進行。決策與問題都留在 `docs/` 與 git 歷史中。

開発には Claude Code を使いました。コードと文書の下書きは Claude が担当し、判断・レビュー・デプロイはすべて私が行っています。協働のルールは `CLAUDE.md` と `docs/conventions/` にあります。

> 開發時使用 Claude Code 協作：程式與文件草稿由 Claude 撰寫，所有決策、review 與部署都由我負責。協作規則見 `CLAUDE.md` 與 `docs/conventions/`。

---

## 8. セットアップ ／ 設定

GAS プロジェクトは clasp で管理しています。初期設定の手順（スプレッドシート、フォーム、Slack App、Web App のデプロイ）は `gas/approval/README.md` §4 を参照してください。

> GAS 專案以 clasp 管理。初次設定步驟（試算表、表單、Slack App、Web App 部署）請見 `gas/approval/README.md` §4。
