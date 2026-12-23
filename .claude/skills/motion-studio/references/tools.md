# Tools：工具清單、route B、範例 repo

## 工具（按角色分）

| 角色 | 工具 | 用途 |
|---|---|---|
| Agent | Claude Code + Opus 5.5 | 要能跑 shell，才能 render、聽音訊、看自己的 frame |
| Effort | `medium` / `xhigh` / `max` | 小修和重新 render 用 medium，新片用 xhigh，launch 主打片用 max |
| Runtime | Node 22+、Python | Node 負責 render 和 SFX，Python 負責量測配樂 |
| Headless 瀏覽器 | Playwright + Chromium | 逐格呼叫 `seek(t)` 再截圖；也拿來抓產品網站的截圖 |
| 編碼與 QA | ffmpeg | image2pipe 收 frame、tmix 做 motion blur、H.264 yuv420p CRF 16；做 contact sheet、loop 檢查、loudnorm |
| 配樂分析 | numpy、librosa、soundfile | `beats.py` 輸出 beat grid |
| 外部 API（選用，key 放 `.env`） | ElevenLabs、FAL（`FAL_KEY`）、Seedance 2.5 | 配音與角色；生圖和生影片；先生成再描的底片 |

安裝（macOS）：

```bash
brew install node ffmpeg python
pip install numpy librosa soundfile         # 只有使用者給配樂時才需要
# Playwright 由 scripts/new-film.sh 裝在每個 film 資料夾裡
```

系統 Python 太新、librosa 裝不起來時（例如 2026-10 時的 Python 3.14，pip 卡住），可以用 uv 臨時起一個 3.12 環境，不必全域安裝：

```bash
uv run --no-project --python 3.12 --with numpy --with librosa --with soundfile \
  python beats.py audio/track.wav > beats.json
```

## Route A 與 Route B

**Route A（預設）**：單一 `index.html` + `window.seek(t)` + Playwright + ffmpeg，零套件，也就是本 skill 的 `assets/template` 和 `scripts/`。Tommy Rossi 分析 one-shot 的輸出後發現，Opus 自己就會選這條路，即使 Remotion 或 HyperFrames 已經裝好也不會用。所以想用 framework 時一定要明講。

**Route B（framework）**：以下指令照文章抄錄，**本 skill 沒有實測**：

```bash
# Remotion (React)：最適合系列片、模板、資料驅動的影片
npx create-video@latest launch-film && cd launch-film
npx skills add remotion-dev/skills
claude
> /remotion-create a 20s 9:16 launch film for [PRODUCT], springs only, one accent color
npx remotion studio                 # live timeline preview
npx remotion render Main out/launch.mp4

# HyperFrames (HTML + GSAP)：習慣用網頁思考時最順手
npx hyperframes init my-video && cd my-video
npx hyperframes skills update
claude
> Using /hyperframes, turn ./notes.md into a 45-second pitch video with kinetic captions
npx hyperframes preview && npx hyperframes render
```

選擇原則：
- 一次性的片子、要完全掌控畫面：route A。
- 同一個模板要量產很多支（每週的數據影片、多語系版本）：Remotion。
- 素材本來就是網頁或 HTML 簡報：HyperFrames。

走 route B 時，本 skill 的 render contract、spring、beat grid、critique loop 一樣適用，只是 render 指令換成 framework 自己的。

**手繪風（選用）**：`buildwithhanif/claude-animation-skill` 是 Claude Code plugin，提供 Node canvas 的 rig、筆刷和水彩質感、合成音效：

```bash
claude plugin marketplace add buildwithhanif/claude-animation-skill
claude plugin install claude-animation@claude-animation-skill
```

`JohnHeibel/ClaudeAnimationBase` 則是用 p5.js + p5.brush 做手繪卡通的 starter kit。

## 範例 repo

2026-10-07 確認過，⭐ 是當天的數字：

| Repo | ⭐ | 看什麼 |
|---|---|---|
| [JohnHeibel/PDoomVideo](https://github.com/JohnHeibel/PDoomVideo) | 1.9k | 長篇 MV：subagent 分章節、`ANIMATION_GUIDE.md`、`STORYBOARD.md` |
| [JohnHeibel/ClaudeAnimationBase](https://github.com/JohnHeibel/ClaudeAnimationBase) | 903 | p5.js + p5.brush 手繪卡通 starter |
| [buildwithhanif/claude-animation-skill](https://github.com/buildwithhanif/claude-animation-skill) | 30 | 把手繪動畫包成 skill／plugin 的範例 |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | 58k | HTML 轉影片的 framework，專為 agent 設計 |
| [remotion-dev/skills](https://github.com/remotion-dev/skills)（[docs](https://www.remotion.dev/docs/ai/skills)） | 4.9k | Remotion 官方 agent skills |
| [WinterArc21/Battle-of-Austerlitz-Film](https://github.com/WinterArc21/Battle-of-Austerlitz-Film) | 20 | 長篇歷史短片 |
| [guanmo-ai/awesome-ai-motion](https://github.com/guanmo-ai/awesome-ai-motion) | 249 | 動態作品、原始碼與 prompt 合集 |
| [athemeroy/awesome-opus-5-5-videos](https://github.com/athemeroy/awesome-opus-5-5-videos) | 487 | Opus 5.5 影片的 workflow 資料集（附來源）；brief contagion 的觀察出自這裡 |

## Reference 素材從哪裡找

whatships.com（launch 影片）、Dribbble motion、競品的 launch 影片，以及使用者自己過去的作品或圖庫。自己的圖庫是別人抄不走的 reference。
