# game-template：HTML 遊戲工程化與雙平台上架 monorepo

> 期間：2026-08 ～ 2026-10　｜　角色：全端／行動 App 工程師（架構、後端、原生殼、出版自動化）

## 一句話介紹

把創意部用 AI 快速做出來的 HTML 小遊戲，工程化、接上共用後端，包成 iOS／Android App 並上架兩家商店的 monorepo。
同時也是一份 template：「原型 → 工程化 → 上架」整條路上的決策和慣例都已經寫好，新專案不用從零開始。

## 解決的問題

- 外部或創意部交來的網頁遊戲能玩，但還不是工程版本：資產裡有死檔、存檔只放 localStorage、沒有驗收測試，也沒有原生殼。
- 每款遊戲各自處理帳號、存檔、內購、上架，成本很高，也很容易踩一樣的坑。
- 非工程背景的創意部和開發部要在同一個 repo 協作，需要清楚的所有權邊界和自動檢查。

## 技術棧

| 層 | 技術 |
|---|---|
| 遊戲前端 | Vanilla JS 多頁應用、WebP 資產最佳化 |
| 原生殼 | Capacitor 8（iOS＋Android），一款遊戲一個 App |
| 後端 | Laravel（PHP 8.2）、MariaDB、Redis、Queue、Laravel Reverb（WebSocket）、JWT |
| 金流與廣告 | RevenueCat（消耗型內購）、Google AdMob（獎勵廣告） |
| 登入 | 訪客帳號、Google／Apple 原生登入 |
| 測試 | Playwright E2E（三種手機尺寸）、PHPUnit |
| DevOps | Docker Compose、GitLab CI（iOS TestFlight 自動出版、GitLab Pages）、Python 自動化腳本 |
| 上架 | App Store Connect API、Google Play Developer API |
| AI 協作 | Claude Code／Codex 的 repo 層 skills |

## 主要成果

### 1. Monorepo 架構與決策紀錄

- 設計多遊戲 monorepo：`games/` 放遊戲、`apps/` 放原生殼、`api/` 是共用後端、`e2e/` 是驗收測試、`scripts/` 是出版工具。
- 用 27 份 ADR（架構決策紀錄）把關鍵選擇寫下來，例如一遊戲一 App、禁用 Service Worker、內購走 RevenueCat、連線對戰的伺服器裁判模型。
- 定位為「單機玩法加可選連線」：遊戲開機先探測後端，探不到就退回本機模式，沒有後端也能玩。

### 2. 多遊戲共用後端

- 以 Laravel 建立可插拔的遊戲模組結構，共用核心涵蓋 20 多個領域模組，例如帳號、雲端存檔、錢包、商店、排行榜、每日任務、好友社交、PK 對戰、遙測。
- 每款遊戲在 `Games/` 底下只寫自己的規則和設定，核心模組重複使用。
- 即時連線對戰採用「Reverb 轉送、客戶端模擬、伺服器裁判」架構。
- 好友系統一次補齊：名稱與 ID 搜尋、隨機推薦、名片與戰績、每日送愛心、房間邀請通知、一對一私訊。
- 修正帳號安全問題：已綁定 Google／Apple 的玩家，登出後按訪客登入不會再被免密碼登入原帳號。
- 處理同裝置多帳號衝突：新帳號登入時回 409，讓玩家選擇沿用原帳號或建立新帳號。

### 3. 原生殼、登入、內購與廣告

- 建立 Capacitor iOS／Android 殼模板，加一款新遊戲只要一支腳本。
- Android 殼的原生相依改走 Maven Central，build 不需要 Node。
- 串接 Google／Apple 原生登入，以及 RevenueCat 消耗型內購，Android 內購端到端實測通過，從購買到後端入帳。
- 串接 AdMob 獎勵廣告：「看廣告復活」和「看廣告領金幣」，後端記錄廣告版位和獎勵規則。

### 4. 上架自動化

- 方塊對決（blockfall）完成 iOS 和 Android 雙平台送審，並推出 1.1 版更新。
- 撰寫 App Store Connect 和 Google Play 的上架腳本，可以推送文案、截圖、定價、年齡分級、IAP 資料，預設 dry-run。
- 用 Playwright 自動截取遊戲畫面，再合成 iPhone 6.9 吋、6.5 吋和 iPad 的商店截圖。
- 做了常駐瀏覽器加 CDP 的「後台代點」工具，處理商店後台沒有 API 的表單，例如 Play Console 的資料安全性問卷。
- GitLab CI 以 tag 觸發 iOS TestFlight 自動出版。build 號改成時間制，避免版號衝突。
- 把實際送審踩過的坑整理成 known-failures 文件，例如首批 IAP 只能用 Draft Submission 送審。
- 撰寫隱私權政策、服務條款、刪除帳號入口、privacy manifest，並用 GitLab Pages 自架法務頁和 app-ads.txt。

### 5. 開發體驗與跨部門協作

- 後端一條指令就能起整套環境：`python3 api/dev.py up` 會自動找空埠、產生金鑰並印出所有網址，本機不用裝 PHP。
- 創意部只要有 Python 就能跑遊戲和檢查腳本，不需要 Node。
- 撰寫 11 個開發部 AI skills，涵蓋 ADR、分支與 PR、handoff、包殼、TestFlight、Play 出版、原生登入、內購、上架送審。
- 做了互動式的 onboarding「skill 觸發地圖」，讓新成員知道每個情境該用哪個流程。
- 遊戲資產批次轉成 WebP，單一遊戲資源縮小約 26MB。

## 規模

| 項目 | 數量 |
|---|---|
| Commit 總數 | 1,300+ |
| 遊戲數 | 5 款 |
| ADR | 27 份 |
| 後端共用核心模組 | 20+ 個 |
| 開發部 AI skills | 11 個 |
| 已上架 App | 方塊對決，iOS＋Android，1.1 版 |

## 設計決策與問題處理

- **為什麼內購不自己驗收據？** 交給 RevenueCat 處理收據和兩家商店差異，後端只接 webhook 入帳。小團隊把力氣放在遊戲本身，詳見 ADR-019。
- **為什麼禁用 Service Worker？** 在 Capacitor 殼裡，快取會讓更新後的遊戲讀到舊資產，除錯成本很高，所以統一關掉。
- **連線對戰怎麼防作弊？** 客戶端負責模擬和畫面，伺服器負責裁判結果，Reverb 只做訊息轉送。
- **Android versionCode 怎麼管？** 改成依時間計算，多人同時出版也不會撞號。iOS build 號後來也改成時間制。
- **商店後台沒有 API 怎麼辦？** 用常駐瀏覽器透過 CDP 代點表單，並把每一步寫成可以重跑的步驟檔。
- **最難查的一個問題？** 正式機 Apple 首次登入出現 500，原因是同裝置已有綁帳號玩家時沿用了 device_id。修正後改成回 409 讓玩家選擇。
- **怎麼讓非工程師安全地改 repo？** 劃清部門所有權邊界，再用 check-game 腳本和 git hook 在提交前擋掉錯誤。
