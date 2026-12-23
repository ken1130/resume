# Motion：spring、多目標值、layout、motion blur

所有函數都在 film 的 `lib/motion.js`（classic script，函數都是全域可用）。

## 為什麼用 closed-form spring

便宜的動態是從 A 照一條固定曲線 ease 到 B。有質感的動態有質量感：會加速、稍微過衝一點、再落定。用 closed-form（解析解）而不是逐步模擬，是為了讓 spring 本身也是 t 的純函數，這樣 `seek(t)` 才能維持確定性：要畫第 812 格時直接代入 t 算出來，不必先跑完第 0 到 811 格。

```js
spring(t, k = 170, d = 26)   // 0 → 1；k = stiffness、d = damping；t <= 0 時回傳 0
springP(t, 'snappy')         // 使用 preset
```

把 `t` 減去起始時間就能延遲啟動，例如 `spring(t - 0.3)`；做 stagger 時再減去 `i * 0.03`。

## Presets

文章把 spring 分成四種用途，但沒給參數。下表的 `[k, d]` 是本 skill 自己訂的，過衝量和落定時間（誤差 1% 內）是用數值方式實測出來的：

| Preset | `[k, d]` | ζ（阻尼比） | 過衝 | 落定 | 用在 |
|---|---|---|---|---|---|
| `snappy` | 320, 30 | 0.84 | 0.8% | 0.24s | 按鈕、toggle、指示條的前緣 |
| `default` | 170, 26 | 1.00 | 0 | 0.51s | 卡片、容器、鏡頭 |
| `heavy` | 90, 19 | 1.00 | 0 | 0.70s | 大字、3D 物件、logo 定版 |
| `playful` | 200, 14 | 0.49 | 16.7% | 0.62s | 吉祥物、貼紙（過衝看得出來） |

文章範例裡出現過的其他參數：
- `220, 22`（ζ 0.74，過衝 3.1%）：標題縮放
- `260, 20`（ζ 0.62，過衝 8.3%）：方塊陣列的 stagger
- `140, 22`（ζ 0.93，沒有過衝）：指示條的後緣

原則：UI 只能有很小的過衝，文字不要有過衝。

想把整個檔案都換成 spring 時，可以直接這樣下指令（原文）：

```text
Replace every easing curve with closed-form springs from lib/motion.js. Tiny overshoot on UI,
none on type. Any value with more than one target uses track().
```

## `track()`：會多次換目標的值

這是大多數人會漏掉的關鍵：一個值會換好幾次目標時（游標、容器寬度），**不要重新啟動 spring**。做法是每次變化都加一個 spring，各自從自己的時間點開始：

```js
// keys: [[time, value], ...]，依時間排序
const w = track(t, [[0, 120], [0.6, 600], [1.8, 300]]);
```

這樣動態保持連續（換目標時速度不會突然歸零），而且依然可以直接算出任一格。

## 其他 helper

- `indicator(t, stops, width)`：分頁指示條。前緣用硬的 spring（320/30）、後緣用軟的（140/22），移動時就會有拉伸感。
- `swapAlpha(t, tIn, tOut)`：變形容器裡的文字，在變形開始後 0.08 秒才淡入，在下一次變形前 0.1 秒就淡出，避免文字在容器形變中途重疊。
- `loopT(t, dur)`：把時間折回 loop 範圍內。loop 片的最後一格要等於第一格，游標的位置和速度也要一樣（`qa.sh loop` 會把片子接起來播兩次，用來看接縫）。
- `rng(seed)`：mulberry32 的 seeded 隨機數。每個 scene 用固定的 seed，每一格都重新建立（`const r = rng(7)`），每格才會拿到同一串數字。

## Layout 單位與多格式

範本會依照 `?w=&h=` 決定 canvas 大小，並提供：

```js
L = { W, H, u /* min(W,H)/100 */, cx, cy, portrait, wide, safe: { x, y } }
```

畫面一律用 `L.u` 這類單位寫，再依 `L.portrait`、`L.wide` 決定構圖，例如欄數或文字是否換行。這樣同一條 timeline 可以分別 render 出 9:16（1080×1920）、1:1（1080×1080）、16:9（1920×1080），每個格式都是重新構圖，不是把 16:9 裁成直的。

```bash
node render.mjs --dur 15 --w 1080 --h 1920 --out out/final_9x16.mp4
node render.mjs --dur 15 --w 1080 --h 1080 --out out/final_1x1.mp4
node render.mjs --dur 15 --w 1920 --h 1080 --out out/final_16x9.mp4
```

這三支可以分給三個 subagent 或三個 shell 平行跑。

## Motion blur（subframes）

`--sub 4` 會在每一格裡 render 4 個子格，用 ffmpeg 的 `tmix` 平均起來，快速移動的物體就有真實的 motion blur。代價是 render 時間變成 4 倍，所以 animatic 和草稿用 `--sub 1`，最後一關才開 4。

## DOM 與 canvas

範本用 canvas，這是 route A 預設的做法。如果改用 DOM／CSS 來畫（例如直接截 HTML UI），規則一樣：

- 狀態全部從 t 算出來後寫進 style。
- 不用 CSS transition 或 animation。
- 會被鏡頭縮放的元素不要加 `will-change`，否則文字會糊。

render.mjs 截的是 `#c`；改用 DOM 的話，記得把截圖目標換成對應的容器。
