# Claude Code skill 分類

## 放在這個 repo 的 skill

| skill | 用途 | 怎麼觸發 |
|---|---|---|
| `motion-studio`<br>`.claude/skills/motion-studio/` | 用程式做動態影片：Claude 寫 canvas 動畫，逐格截圖後壓成 MP4 | 說「做動畫」「做影片」「片頭」，或打 `/motion-studio` |

`motion-studio` 的流程在 `SKILL.md`，細節在 `references/`（prompting、motion、sound、critique、tools），工具在 `scripts/`。方法和部分程式的來源寫在 `SKILL.md` 最後的「來源與測試狀態」。實作經驗見 [film-notes.md](film-notes.md)。

## 其他常用的 skill 和指令

不在這個 repo 裡，由 Claude Code 內建或另外安裝。

| 分類 | 名稱 | 什麼時候用 |
|---|---|---|
| 網頁設計 | `frontend-design` | 做網頁 UI 時先定美術方向，避免模板感 |
| 文件 | `pdf` | 讀 PDF、抽出圖片 |
| 程式品質 | `/code-review` | 找出程式的錯誤 |
| | `/simplify` | 只整理程式碼，不找錯誤 |
| 自動化 | `/loop 5m <指令>` | 定時重複執行 |
| | `/schedule` | 雲端排程 |
| 設定 | `/fewer-permission-prompts` | 把常用的唯讀指令加進允許清單，減少詢問 |
