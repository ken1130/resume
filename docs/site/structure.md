# 網站結構與修改方法

由上到下：自我介紹 → 近期專案 → 工作經歷 → 技能與作品 → 關於我和做事方式 → 聯絡。

## 檔案

| 檔案 | 內容 |
|---|---|
| `index.html` | 所有文字內容。改文字只要改這裡 |
| `assets/css/site.css` | 樣式，顏色在最上面的 `:root` |
| `assets/js/site.js` | 導覽列、照片翻面、複製 Email、專案經歷閱讀器 |
| `assets/js/film/play.js` | 專案動畫捲到畫面裡時播放一次，不會影響捲動 |
| `assets/js/film/scenes.js` | 三個專案的動畫，一個專案一個 |
| `assets/js/film/kit.js` | 動畫用的顏色、easing 和畫圖小工具 |
| `assets/vendor/marked.min.js` | 把專案經歷的 MD 轉成網頁，打開專案經歷時才載入 |
| `tools/build-fonts.sh` | 產生只包含網站用字的字型檔 |

## 設計原則

這是給面試官看的履歷，先求快速看懂。

- 顏色只有白、深藍和它的深淺變化，加上一個強調色（金色）。金色只用在重點，不要再加新的顏色。
- 每個專案最多一個動畫，約 3 秒，只播一次。系統開啟「減少動態效果」時直接顯示完成的樣子。
- 動畫不綁捲動。曾經做過 12 個場景的捲動動畫，頁面太長，看的人會煩躁。

動畫的做法參考 [throughline](https://github.com/Lother13501350/throughline)：畫面只由時間決定，由一個物件帶著看的人走。

## 修改專案

- 改說明文字：改 `index.html` 裡對應的 `<article class="project">`。
- 改完整經歷：改 `docs/projects/<name>.md`。用 `網址#doc=<name>` 可以直接分享某一份。
- 新增專案：
  1. 加一份 `docs/projects/<name>.md`。
  2. 在 `index.html` 複製一個 `<article class="project">`，改文字、`id`、`data-doc` 和 `data-scene`。
  3. 在 `scenes.js` 加一個同名的場景。`tok(q)`、`draw(c, q)`、`front(c, q)` 只能由 `q`（0 到 1）決定畫面。
- 加了新的中文字之後，跑一次 `bash tools/build-fonts.sh`（見 [deploy.md](deploy.md)）。
