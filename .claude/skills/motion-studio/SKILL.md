---
name: motion-studio
description: Make motion-design videos rendered from code — showreels, product launch videos, motion ads, kinetic typography, UI animation demos, animated explainers, music videos, short films. Claude writes a deterministic seek(t) animation, renders it frame by frame with headless Chromium + ffmpeg, scores sound to a beat grid, and critiques its own frames until they pass. Use this whenever the user wants Claude/AI to make, animate or render any video or motion graphic (做動畫、做影片、動態設計、motion graphics、launch video、showreel、產品宣傳片、片頭), mentions Remotion or HyperFrames, or asks to "render video from code" — even if they only say "make a short animation for X".
---

# Motion Studio

模型不能直接輸出 MP4。這個 skill 的做法是讓 Claude 寫一個程式：`window.seek(t)` 畫出任一時間點的畫面，headless Chromium 逐格呼叫並截圖，ffmpeg 再壓成影片。因為畫面只取決於 t，每次 render 結果都一樣，修改通常是改一行再 render 一次。

一句 prompt 只做得出 clip，要做出 studio 需要 harness。prompt 大概佔一支片的 10%，另外 90% 靠三件事：給模型 reference、給它 render engine、讓它看自己 render 出來的 frame。這三件事都做到，跟只丟一句 prompt 的差別，就是爆紅作品和被說「有點 mid」的差別。

## 開工前

- **需要 shell**：只有 Claude Code 這類能跑指令的 agent 才能 render、聽音訊、看自己的 frame；chat app 只能寫出程式碼。
- **Effort**：新片用 `xhigh`，launch 主打片用 `max`，小修和重新 render 用 `medium`。爆紅的 one-shot 都是 xhigh 以上。
- **環境**：Node 22+、ffmpeg。只有使用者提供配樂時才需要 Python + `librosa`。
- **Route**：預設走 route A，也就是單一 `index.html` + `seek(t)` + Playwright + ffmpeg，零套件。只有使用者指定，或確實需要系列化／模板化（Remotion）、偏好 HTML+GSAP（HyperFrames）時才改走 route B，見 `references/tools.md`。Opus 自己會選 route A，就算環境裡有 framework 也不會用，所以要用 framework 必須明講。

## 1. 先收 inputs，不要猜

開工前問清楚，缺的就問：
- 主題或產品；有產品就要 URL。
- 長度與格式（9:16 / 1:1 / 16:9）。
- 品牌色、字體、一個 accent。
- **Reference**：一格畫面、一支影片，或一個圖庫資料夾。沒有 reference 時，模型會退回預設風格：漸層背景、置中文字、所有東西 fade in。直接說出風格名稱，比用文字描述有效。
- 音樂：使用者提供檔案，或「在程式裡合成」。
- 外部 API（配音、生圖）：key 放 `.env`，prompt 裡只寫變數名稱，不貼真的 key。

使用者只丟一句話時（例如「做一支 15 秒 showreel」），可以直接開工，但要知道這種一句話的 prompt 只能測試環境，測不出點子，因為 prompt 裡本來就沒有點子。prompt 由淺到深的寫法見 `references/prompting.md`。

## 2. 建立 film 專案

```bash
bash <skill-dir>/scripts/new-film.sh <film-dir>      # 例：~/films/launch-2026-10
```

film 資料夾要問使用者放哪裡。不要放在 skill 資料夾裡，也不要放進別的 repo 的資料目錄。腳本會複製 `index.html`、`lib/motion.js`、pipeline 腳本，以及 `CLAUDE.md`（film 的 house rules，在 skill 裡存成 `assets/template/house-rules.md`），在 film 資料夾內安裝 Playwright，並寫好 `.gitignore`（排除 `node_modules/`、`out/`、`.env`）。之後所有指令都在 film 資料夾裡執行。

| 指令 | 用途 |
|---|---|
| `node render.mjs --serve` | 開瀏覽器即時預覽 |
| `node render.mjs --every 0.5` 或 `--at 0,1.5,3` | 只輸出 stills 到 `out/stills/`（給 critique 用） |
| `node render.mjs --w 540 --h 960 --fps 30 --sub 1` | animatic、草稿（快） |
| `node render.mjs` | 正式 render：1080×1920、60fps、4 subframes 的 motion blur；長度取自 `window.DUR`，也可以用 `--dur` 覆寫 |
| `node render.mjs --from 4 --dur 2 --out out/fix.mp4` | 只 render 修改的那幾秒來檢查 |
| `node sfx.mjs cues.json out/sfx.wav` | 合成 click / pop / thump / whoosh |
| `python3 beats.py audio/track.wav > beats.json` | 量測使用者提供的配樂 |
| `bash mix.sh out/silent.mp4 out/final.mp4 <wav…>` | 混音、two-pass 正規化到 -14 LUFS、mux |
| `bash qa.sh contact\|phone\|strip <t>\|stills\|poster <t>\|loop\|determinism\|all` | 產出給自己看的 frame，加上 loop 與確定性檢查 |

速度參考：540×960、30fps、sub 2 的 9 秒片大約 30 秒 render 完。1080p、60fps、sub 4 的 15 秒片要跑幾分鐘，所以只在最後一關才跑。

## 3. 工作流程：每一關都要過，不跳關

1. **素材**：有產品就用 Playwright 到網站截真實畫面、logo，抓品牌色和字體，存進 `./assets`，先列出抓到了什麼再開始做動畫。產品 UI 不准憑想像重畫，要拿真的來裁切、動畫化。
2. **Style guide**：有 reference 時，先用 ffmpeg 每 0.5 秒抽一格來研究，再寫 `docs/style_guide.md`，內容包括 palette（hex）、字體（family、weight、tracking）、鏡頭長度、轉場、運鏡、質感、文字怎麼進出。只學 reference 的文法，不搬它的內容、logo、角色。
3. **聲音**：有配樂就跑 `beats.py`；沒有就在程式裡合成，並輸出同樣 schema 的 `beats.json`（見 `references/sound.md`）。
4. **Shot list**：在 beat grid 上寫 `docs/shotlist.md`，每個 shot 都寫上時間、畫面、運鏡、文字、SFX。**先給使用者看，拿到 OK 再寫 code。**
5. **Stills + critique**：每個 shot 先做 stills，跑 `--every` 或 `--at <beat times>`，再用 `qa.sh stills` 拼成 contact sheet，**打開來看**。打分、修最嚴重的 3 個問題，至少跑 3 輪，所有分數都 8 分以上才往下走。
6. **Animatic**：用低解析度 render 整支片，先把節奏修好再拋光。
7. **完整 render**：依序跑完整 render、`sfx.mjs`、`mix.sh`、`qa.sh all`，再對 contact、phone、strip 做一輪 critique。
8. **其他格式**：用同一條 timeline，帶不同的 `--w/--h` 重新 render。畫面是用 layout 單位寫的，所以每種格式各自重新構圖，不會把 16:9 裁成直的。
9. **交付**：`out/final.mp4`、`contact.png`、`poster.png`；是 loop 片的話再附 `loop_check.mp4`。最後說明下一輪會改什麼。

迭代就是做法本身，不代表失敗。有一支水彩短片公開說明它用了 163 次 model call、將近 7 小時，不是 one-shot。

## 4. Render contract

完整版在 film 的 `CLAUDE.md`。這些規則是讓整條 pipeline 能重現的關鍵：

- **整支片是 t 的純函數**：不用 CSS transition、`setTimeout`，render 模式下不用 `requestAnimationFrame`，狀態不跨 frame 保留，不用 `Math.random`（改用 `rng(seed)`）。只要違反任何一條，同一格 render 兩次就會不一樣，「改一行再重新 render」就不成立了。可以用 `bash qa.sh determinism` 驗證。
- **第 0 格要用到的東西，都在 `window.ready` 裡 await**：canvas 畫字不會觸發 `@font-face` 載入，沒等字型載完，前幾格會變成 fallback 字型。
- **用 spring，不用 easing curve**：便宜的動態是從 A 照固定曲線 ease 到 B；有質感的動態有質量感，會加速、稍微過衝一點、再落定。會多次改變目標的值（游標、容器寬度）用 `track()`，每次變化各加一個 spring，不要重新啟動 spring，這樣第 812 格不用從第 0 格模擬上來。preset 和數字見 `references/motion.md`。
- **用 layout 單位寫畫面**（`L.u`、`L.cx`、`L.portrait`），不寫死像素。
- **Loop 片的最後一格要等於第一格**，游標的位置和速度也要一致。
- DOM 寫法時，會被鏡頭縮放的元素不要加 `will-change`，否則文字會糊。

## 5. Look

禁用的預設：漸層背景加置中標題、所有東西都 fade in、角落標籤和畫框（看起來就像 AI 做的影片）、UI 上的 glow、廉價的粒子爆炸。

要做到的：前 2 秒要有 hook；每 2 到 4 秒畫面上要出現新東西；一個 display 字體、一個 UI 字體、一個 accent 色；在手機寬度（360px）下還讀得清楚。

## 6. 長片與過夜 run

要做 30 秒以上，或一次跑好幾小時時，寫一份 director's brief。brief 不是在描述一支影片，而是在「雇一整個團隊」：一句話講完整部片、references、工具和 key、角色設定、帶時間點的 beat sheet、流程關卡、critique loop、交付物清單。

- 按章節分給多個 subagent 平行做。先寫 `docs/ANIMATION_GUIDE.md`，讓每個 subagent 用同一種風格寫 code；第一輪生成後再寫 `docs/STORYBOARD.md`。
- **先生成再描**：用影片模型生成有角色和物理的底片，再用 JS 整段重畫，觀眾只看到程式畫的那一層。影片模型提供手寫很難做出的動態，JS 那一層提供一致、可擁有的風格。

模板見 `references/prompting.md`。

## References：什麼時候讀

| 檔案 | 讀的時機 |
|---|---|
| `references/prompting.md` | 寫 prompt 或 brief 時。內含 one-liner、品牌片、reference 轉 style guide、UI morph XML spec、director's brief 模板 |
| `references/motion.md` | 調整動態時。內含 spring preset 數字、`track`、`indicator`、`swapAlpha`、layout 與多格式、motion blur |
| `references/sound.md` | 處理配樂、SFX、混音時。內含 `beats.json` schema、合成配樂的規格、配音 |
| `references/critique.md` | 每一輪自我審查時。內含 QA 指令、critique prompt、評分項目、要找的問題清單 |
| `references/tools.md` | 選 route、裝 framework、找範例 repo 時。內含 Remotion / HyperFrames 指令、外部 API、repo 清單 |

## 來源與測試狀態

- 方法、規則、prompt 模板，以及 `render.mjs`、`sfx.mjs`、`beats.py`、`lib/motion.js`、`house-rules.md` 的原型，都來自 Movez〈How to build motion design studio with Opus 5.5 (Full-course)〉（2026-09-27，https://x.com/0xMovez/status/2104216919033192746）。
- 本 skill 自己加的部分（每個檔案開頭都有標註）：
  - `new-film.sh`、`mix.sh`
  - render.mjs 的本機 server、stills、`--from`、`--serve`
  - qa.sh 涵蓋整支片的 sheet 與 determinism 子指令
  - `window.ready`、layout 單位
  - spring preset 的數字
  - beats.py 的 downbeat 相位修正
- 2026-10-07 在 Node 25.5、ffmpeg 8.1、Playwright 1.63 環境實測通過：
  - scaffold 與防呆
  - 影片、stills、局部 render（9:16 / 1:1 / 16:9）
  - preview server
  - qa 全部子指令
  - determinism（兩次 render 的 MD5 相同）
  - sfx
  - two-pass mix（有配樂時約 -14.2 LUFS）
  - `beats.py`：Python 3.12 + librosa 量 120 BPM click track，結果 119.7 BPM，hits 全中；downbeat 測了兩種相位都正確
- route B 的 Remotion / HyperFrames 指令照文章抄錄，未實測。
