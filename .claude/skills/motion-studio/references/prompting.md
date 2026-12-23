# Prompting：從一句話到 director's brief

模板原文出自 Movez〈How to build motion design studio with Opus 5.5〉（2026-09-27）。prompt 保留英文原文，`[方括號]` 是要替換的欄位。

## 目錄
1. One-liner 與變體
2. 品牌片
3. Reference 轉 style guide
4. Spec：UI morph state list（XML）
5. Director's brief（長片、過夜 run）

---

## 1. One-liner 與變體

在九篇定義這波潮流的貼文裡，有四篇用了同一句：

```text
make a dynamic 15-second motion graphics video that shows what an
incredible motion designer you are, like it's your showreel for a résumé.
go all out.
```

這句之所以有效：
- 「showreel for a résumé」設定了一個規則已知的類型：快切、每個鏡頭換一種技法、最好的作品放最前面。
- 「what an incredible motion designer you are」讓模型本身成為主角，所以它會展示技法，而不是解釋產品，也就沒有內容可以寫錯。
- 「15-second」短到一次就能做完，又長到能塞進 6 到 8 個鏡頭。
- 「go all out」在 xhigh 或 max effort 之上再加一層 effort。

弱點是 brief contagion：幾百個人用同一句 prompt，做出來的 reel 都長得很像。這句拿來測試環境就好，測完就往下一層走。**一句話能測 engine，測不出點子，因為它根本不包含點子。**

```text
# Longer, with a sound bar (pattern from @kloss_xyz's 90-second piano reel)
make a dynamic 16:9, 60-second motion graphics showreel that shows your real creative limits.
S-tier sound design, no generic synth pads. Compose an original piano score and sync every
cut to it. Export 1080p MP4.

# Anti-slop guardrail (pattern from @1littlecoder)
make a dynamic 10-second motion graphics video that introduces who you are as Opus 5.5.
Avoid frames and text in the corners, the usual giveaways of AI-made video.

# Story instead of techniques (pattern from @sonnylazuardi)
use your showreel energy, but tell a story: the history of [TOPIC] from [START] to today,
surprise me with the storyboard. 45 seconds, vertical 9:16.

# Agency persona
make a 30-second showreel as if you were a niche branding studio for startup founders.
Create every graphic from scratch. One accent color. Every shot is a different technique.
```

## 2. 品牌片

Tony Dinh 的例子：一年前他花了 1,000 美元以上做類似的 launch 影片，這次不到 30 分鐘。差別只在多加三行：產品 URL、「use actual product screenshot, logo, assets」、「must have music」。Opus 會自己去網站把素材抓下來。

**同一個品牌固定用同一個 session**：第二支片會更快，因為 renderer、音訊合成和輸出 pipeline 都已經在了。

```text
Make a dynamic 20-second motion graphics video for [PRODUCT] ([URL]), with the energy
of a motion designer's showreel. Go all out.

Assets
- Visit the site. Use real screenshots (Playwright), the real logo, real colors and fonts.
  Save everything to ./assets and list what you found before you animate.
- Never redraw the product UI from imagination. Crop and animate the real thing.

Story (one beat each, 2 to 4 seconds)
1. Hook: the problem in 5 words of huge kinetic type.
2. The product appears, the UI assembles itself piece by piece.
3. Three features, each as a UI moment with a cursor doing a real action.
4. One number that proves it works: [METRIC].
5. Logo lockup + [CTA].

Sound
- Original music, 120 BPM, synthesized in code. UI clicks and whooshes on the beat.

Format: 1080x1920 (9:16) first, then 1:1 and 16:9 from the same timeline.
Before the full render, show me a contact sheet of one frame per beat.
```

進階做法是加吉祥物和配音：把 ElevenLabs key 放進 `.env`，請模型做一個角色來介紹產品。prompt 裡只寫「the ElevenLabs key is ELEVENLABS_API_KEY in .env」，不要把真的 key 貼進可能被截圖分享的 prompt。

## 3. Reference 轉 style guide

給 reference 有三種方式：
- **一格畫面**：截下你喜歡的影片中的一格，說清楚要拿什麼（palette、字體、顆粒感），不拿什麼（主體）。
- **一支影片**：先用 ffmpeg 抽 frame，逐鏡描述節奏，再開始寫 code。
- **一個圖庫**：你自己的作品或圖片資料夾。先請模型從裡面寫出 `style_guide.md`。你自己的圖庫是別人抄不走的 reference。

reference 可以去 whatships.com（launch 影片）、Dribbble motion、競品的 launch 影片找。

```text
Reference: ./refs/launch.mp4 (and ./refs/frames/*.png)

1. Extract one frame every 0.5s with ffmpeg. Study them.
2. Write ./docs/style_guide.md: palette (hex), type (family, weight, tracking),
   shot lengths, transition types, camera moves, texture/grain, how text enters and exits.
3. Write ./docs/shotlist.md for a [DURATION]s video about [SUBJECT] in THAT style.
   Take the grammar of the reference, never its content, logos or characters.
4. Show me both files. Wait for my OK before any code.
```

給了 reference 之後，技法讓模型自己挑：規定外觀和限制，不規定 library。有人建議用 p5.js，結果 Opus 自己寫了一個紙質 renderer。

## 4. Spec：UI morph state list（XML）

那週被收藏最多的 prompt（@twoclipping，90.7 萬次觀看、1.9 萬收藏）不是一句話，而是一份 XML spec。它的概念是「一個形狀，從頭到尾不切鏡」：同一個元素在各狀態之間改變大小、圓角、顏色（按鈕 → loader → player → slider → chart → command palette），每次變化都由游標真的點擊觸發，最後一格等於第一格，所以可以無縫 loop。

把假 UI 當成片場：每個元素在每一刻的狀態都是已知的。

```xml
<inputs>
Ask me for: my product + URL, 8 to 12 UI states that tell its story, the real data shown in
each state, brand colors + fonts + one accent, a royalty-free track near 120 BPM, formats.
</inputs>

<direction>
Product-film UI motion. One container never cuts: every state is the same element changing
size, radius and fill while its content swaps behind a short blur. A cursor drives every change.
Warm neutral canvas, one accent. Springs with at most a tiny overshoot.
Banned: bouncy easing, glows, gradients on UI chrome, particle bursts, dead time.
</direction>

<structure>
120 BPM, 8 bars, something happens on every beat.
logo → CTA button → email field (typed) → loader → success check → dashboard card
→ chart draws itself → tooltip on hover → ⌘K palette → toast → logo.
</structure>

<build>
1. One HTML file, one canvas, window.seek(t). No CSS transitions, no timers, no carried state.
2. Closed-form springs. A value with many targets = sum of one spring per change.
3. Text inside a morphing container enters after the morph starts, leaves before the next one.
4. Tab indicators: leading and trailing edges on different springs so they stretch.
5. Beat grid from the track (numpy/librosa). Start on a downbeat. UI sounds on measured peaks.
6. Render in headless Chrome at 60 fps, 4 subframes per frame, blended for motion blur.
</build>

<gotchas>
Never use will-change on anything the camera scales (blurry text).
The last frame must equal the first, cursor position and velocity included.
</gotchas>

<start>
Ask for the inputs, then show me the state list on the beat grid before writing code.
</start>
```

## 5. Director's brief（長片、過夜 run）

Donald 口述了 5 分鐘就去睡，醒來得到一支 142 秒的 MV（210 萬次觀看）。他公開的 brief 大約 9,500 字元；@pradeepXkapoor 的「Pip」機器人短片用了 19,000 字元的 brief。這類 brief 的骨架是：

- **一句話講完整部片**：logline 加上笑點，每個決定都可以拿它來檢查。
- **References**：來源影片、歌曲、圖庫、過去作品的 GitHub repo；寫清楚要保留什麼、要推進什麼。
- **工具與 key**：要載入哪些 skill、有哪些 API（圖、影片、聲音）、預算多少、文件在哪；加一句「Spend it economically」。
- **角色設定**：比例、從設定稿取樣的 palette、表情，以及一個不論風格怎麼變都不能動的身分鎖定。
- **Beat sheet**：分幕並標時間戳，每 3 到 5 秒一個視覺高潮，前 2 秒要有 hook。
- **畫面文字**：歌詞或字幕什麼時候放大、什麼時候像字幕一樣靠邊；構圖要留位置給它們。
- **流程關卡**：Plan → rig → stills → animatic → full pass → polish → audio → render，不能跳關。
- **Critique loop**：render stills、打分、寫出最嚴重的 3 個問題、修、重複，直到每項都 8 分以上。
- **交付物**：最終 MP4、loop 檢查、poster frame、contact sheet、乾淨的原始碼加 README。

**先生成再描（generate-then-trace）**：Seedance 2.5 先生成有角色和物理的底片，Opus 再用 JavaScript 把整支片重畫一遍，觀眾只看得到程式畫的那一層。換一個圖庫重跑同一份 brief，會得到完全不同的片。

**Subagent 模式**（John Heibel 的 PDoom repo）：Opus 先寫 `ANIMATION_GUIDE.md` 來 brief 平行跑的 subagent，第一輪生成後再寫 `STORYBOARD.md`，九個章節分別放在 `src/ch/`。要用這個模式時，直接指名要這兩個檔案。

```markdown
You are the director, animator, sound designer and render engineer for a [DURATION] film
made in code. Treat this as a multi-session production. Don't rush to a final render.

## The film in one line
[LOGLINE. What the viewer should feel at the end.]

## References and inputs
- ./refs/ : [video / frames / image library]. Take the grammar, never the content.
- ./audio/track.wav : use it unchanged. Measure beats with beats.py first.
- Skills available: [/remotion-best-practices | /hyperframes | /claude-animation].
- APIs in .env: [ELEVENLABS_API_KEY, FAL_KEY]. Budget: [$X]. Be economical.

## Look
[3-5 lines: palette, type, texture, camera language. Banned looks.]

## Beat sheet
0:00-0:02  hook: [the single most striking image]
0:02-0:10  [act 1]
...        a new visual payoff every 3-5 seconds
[END]      the last frame sets up the first frame (loop)

## Workflow, with gates
1. Write docs/style_guide.md and docs/shotlist.md (every shot: frames, camera, text, SFX).
   Show me the shot list. Then continue without waiting if I don't answer in 10 minutes.
2. Build stills for every shot. Contact sheet. Critique.
3. Animatic at 960x540 with placeholder audio. Fix pacing before polish.
4. Full animation, polish pass, sound pass, final render.
5. Split work across subagents per chapter. Write docs/ANIMATION_GUIDE.md first
   so every subagent codes in the same style.

## Critique loop (every shot, at least 3 rounds)
Render 3-5 stills, score 1-10 on: hook, readability at 360px wide, motion, composition,
depth, sound sync, polish. Log scores + 3 biggest problems in docs/review_log.md. Fix. Repeat
until all are 8+.

## Deliverables
out/final.mp4 · out/loop_check.mp4 · out/poster.png · out/contact.png · README.md
```
