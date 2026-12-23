# 預覽與部署

網站是純靜態頁面：`index.html`、`assets/` 和 `docs/projects/*.md`，不需要 build。

## 本機預覽

網頁用了 ES modules，也會用 `fetch()` 讀 MD，直接雙擊 HTML（`file://`）會沒有動畫，也打不開專案經歷，所以要開一個本機 server：

```bash
npx --yes http-server@14.1.1 -p 4321 -c-1
# 開 http://localhost:4321
```

打開是空白的話，多半是 port 被別的程式占用（例如 Docker），把 `4321` 換成別的數字就好。

## GitHub Pages

repo：<https://github.com/ken1130/resume>

第一次要手動打開：repo 的 **Settings → Pages**，Source 選 **Deploy from a branch**，分支選 `main`，資料夾選 `/ (root)`，按 **Save**。約 1 分鐘後網址是 <https://ken1130.github.io/resume/>。

之後更新只要推上去，網站會自動重新部署：

```bash
git add -A
git commit -m "更新內容"
git push
```

`.nojekyll` 讓 GitHub Pages 原樣提供檔案，不要刪掉。

## Vercel（備用）

1. 到 vercel.com → **Add New → Project** → import 同一個 GitHub repo。
2. Framework Preset 選 **Other**，Build Command 和 Output Directory 都留空，按 Deploy。

`.vercelignore` 會排除網站用不到的資料夾。換網址的話，`index.html` 的 `og:image` 和 `og:url` 要一起改，否則分享連結時不會出現預覽圖。

## 更新字型

網站字型是 Noto Sans TC（SIL OFL 授權，授權文在 `assets/fonts/OFL.txt`）。為了載入快，`assets/fonts/noto-sans-tc-subset.woff2` 只包含網站用到的字。加了新的字之後重新產生：

```bash
pip install fonttools brotli       # 第一次
bash tools/build-fonts.sh          # 沒有原始字型時會自動下載
```

忘了跑也不會壞，少的字會用系統字型顯示。

## 只留在本機的檔案

以下都在 `.gitignore` 裡，不會推上 GitHub，換電腦前要自己備份：

- `reference/`：參考資料和舊版網站備份。
- `film/`、`docs/film/`：舊版首頁影片的原始碼和分鏡。
