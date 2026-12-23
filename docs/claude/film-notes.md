# 用程式做影片：實作筆記

用 `motion-studio` skill 做舊版首頁影片時留下的經驗。新網站沒有用影片，但下次做影片還用得到。影片原始碼只留在本機的 `film/`。

## 這次實作學到的重點

| 重點 | 說明 |
|---|---|
| 先 stills 再 render | `node render.mjs --at 0,1.5,3` 只輸出幾格，`bash qa.sh stills` 拼成 contact sheet，一定要打開來看 |
| 每輪修最嚴重的 3 個問題 | 這次第 1 輪抓到手機上字太小，第 2 輪抓到文字溢出框外，第 3 輪抓到切點是空白死格 |
| 切點不能空白 | 每個 scene 的元素用 `t + 0.1` 之類讓第 0 格就有東西，否則 contact sheet 會出現整格空白 |
| 字型要在 `window.ready` 等 | canvas 畫字不會觸發 `@font-face` 載入；中文字型要用 `document.fonts.load('900 100px "Noto Sans TC"', '要用到的字')` |
| 沒有 sudo 也能裝 ffmpeg | `npm i -D ffmpeg-static ffprobe-static`，再 symlink 到 `film/bin/` 並加進 PATH（見 `film/setup.sh`） |
| 網頁用的壓縮 | 正式 render 後再用 `-crf 24 -movflags +faststart -an` 壓一次，16 秒 1080p 約 1 MB |
| 確定性 | `bash qa.sh determinism 2` 會 render 兩次比對 MD5；不要用 `Math.random`，改用 `rng(seed)` |

## Prompt 筆記

整理自 skill 的 `references/prompting.md`。

- 一句話 prompt 只能測環境，測不出點子；要給 reference、品牌色、字體、一個 accent。
- 禁用預設：漸層背景加置中標題、所有東西都 fade in、角落標籤和畫框、glow。
- 用 spring 取代 easing curve：文字不要過衝，UI 可以有很小的過衝。
