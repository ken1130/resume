# Critique：讓模型看自己 render 出來的 frame

Opus 5.5 讀得懂圖片，所以它可以檢查自己 render 的成果。爆紅作品和被說「有點 mid」的作品，差別就在這個習慣。iteration 就是方法本身：

- 一支 170 萬次觀看的 launch-day 作品，有好幾輪看得出來的清理。
- 一支水彩短片公開說明它用了 163 次 model call、約 6¾ 小時。

## 要看哪些圖

在 film 資料夾裡執行：

| 指令 | 產出 | 抓什麼問題 |
|---|---|---|
| `node render.mjs --at <beat times>` 再跑 `bash qa.sh stills` | `out/stills_contact.png` | 完整 render 之前，每拍一格：構圖、變化度、hook |
| `bash qa.sh contact` | `out/contact.png` | 整支片均勻取 30 格，每列 6 格：整體節奏、有沒有沒事發生的拍子 |
| `bash qa.sh phone` | `out/phone.png` | 360px 寬取 15 格：手機上讀不讀得清楚 |
| `bash qa.sh strip 4.2` | `out/strip.png` | 4.1 秒起連續 12 格：快速動作時的跳格、重疊 |
| `bash qa.sh loop` | `out/loop_check.mp4` | 接起來播兩次：loop 接縫會不會頓 |
| `bash qa.sh determinism 2` | 印出 hash | 同樣 2 秒 render 兩次，畫面要完全一樣 |
| `bash qa.sh poster 3.5` | `out/poster.png` | 封面圖 |

產出圖片後要**真的用 Read 打開來看**，不能只確認檔案存在。

## Critique prompt（原文）

```text
Open out/contact.png, out/strip.png and out/phone.png and look at them properly.
Be a harsh motion director, not a proud author.

Score 1-10: hook in first 2s · readability at phone size · motion quality (springs,
no dead frames) · variety (new thing every 2-4s) · composition · brand accuracy · sound sync.

List the 3 biggest problems with timestamps. Hunt specifically for: text overlapping during
swaps, anything sliding instead of easing, corner labels and frame borders, centered-on-gradient
shots, blurry scaled text, a dead beat with nothing happening, a stutter at the loop seam.

Fix them, re-render only the affected seconds, show me the new contact sheet and new scores.
```

## 評分項目

1. **Hook**：前 2 秒有沒有最搶眼的畫面？第一格不能是空白或純背景。
2. **手機可讀性**：360px 寬時，字還讀得到嗎？
3. **動態品質**：是不是都用 spring？有沒有只是滑過去、沒有 ease 的東西？有沒有死格？
4. **變化度**：每 2 到 4 秒有沒有新東西出現？
5. **構圖**：有沒有用到整個畫面？是不是又落入預設的置中構圖？
6. **品牌準確度**：顏色、字體、產品 UI 是不是真的？
7. **音畫同步**：cut 和 SFX 有沒有對到 beat grid？
8. 長片再加上**深度**與**完成度**。

## 每一輪的流程

1. 產出上面的圖並打開來看。
2. 打分，列出最嚴重的 3 個問題並附時間點，寫進 `docs/review_log.md`（每輪記一段：輪次、分數、問題、修法）。
3. 修正後，用 `node render.mjs --from <s> --dur <n> --out out/fix.mp4` 只 render 受影響的那幾秒來確認，或直接用 `--at` 出 stills。
4. 重新產出 contact sheet，重新打分。
5. 至少跑 3 輪，所有分數都 8 分以上才進完整 render 或交付。

## 要特別找的問題

- 容器變形時，裡面的文字和下一個狀態的文字重疊（改用 `swapAlpha`）。
- 東西只是滑過去，沒有 ease（改用 spring）。
- 角落標籤、畫框，這是 AI 影片的典型破綻。
- 漸層背景加置中標題、所有東西都 fade in。
- 被縮放而變糊的文字（DOM 的 `will-change`，或 canvas 先畫小再放大）。
- 某一拍什麼事都沒發生。
- loop 接縫會頓：最後一格的位置或速度跟第一格不一樣。
