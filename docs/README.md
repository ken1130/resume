# 李仁凱 Ken｜後端工程師履歷網站

網站：<https://ken1130.github.io/resume/>

純靜態網頁，不需要 build，也沒有用到前端框架。

## 文件分類

所有 Markdown 都放在 `docs/`，依用途分成三類：

| 分類 | 檔案 | 內容 |
|---|---|---|
| **專案經歷** `projects/`<br>網站會直接讀這裡，不要改檔名 | [payment-service.md](projects/payment-service.md) | 金流微服務 |
| | [sports-predict.md](projects/sports-predict.md) | 運動賽事預測平台 |
| | [game-template.md](projects/game-template.md) | HTML 遊戲上架 iOS 和 Android |
| **網站維護** `site/` | [structure.md](site/structure.md) | 檔案結構、設計原則、怎麼改內容 |
| | [deploy.md](site/deploy.md) | 本機預覽、部署、更新字型 |
| **Claude Code** `claude/` | [skills.md](claude/skills.md) | 會用到的 skill，依用途分類 |
| | [film-notes.md](claude/film-notes.md) | 用程式做影片的實作筆記 |

## 新的 Markdown 要放哪裡

- 介紹做過的專案：`projects/`
- 說明這個網站怎麼改、怎麼上線：`site/`
- Claude Code 的 skill、prompt、工作流程：`claude/`

放好之後，在上面的表格加一行。

skill 本身是例外，要放在 `.claude/skills/<名稱>/`，Claude Code 才讀得到。`docs/claude/skills.md` 只記錄有哪些、什麼時候用。
