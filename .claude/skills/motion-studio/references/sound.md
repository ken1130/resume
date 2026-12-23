# Sound：beat grid、配樂、SFX、混音

聲音是讓「AI 影片」開始有電影感的地方。Rob Hallam 原本以為那些作品的音訊是後製加上去的，其實不是：

- @oozn 的 Steve Jobs 短片在 Node 裡合成配樂，每個 cut 都卡在 120 BPM 上。
- Vox 的「small print」在 Python 裡合成音樂，再對照音樂逐秒打磨畫面。

聲音有兩條路：**使用者有給配樂就量測它；沒給就在同一條 timeline 上合成。**

## `beats.json`：畫面和聲音共用的 grid

```json
{ "bpm": 120, "beats": [0.5, 1.0, ...], "downbeats": [0.5, 2.5, ...], "hits": [0.51, 1.27, ...] }
```

- `beats`：狀態切換放在這裡。
- `downbeats`：大場面放在這裡。假設 4/4 拍；`beats.py` 會在 4 種相位中，挑低頻能量（kick、bass）最強的那一組。
- `hits`：SFX 放在這裡（onset 峰值）。

範本的 `window.ready` 會去 fetch `beats.json`，抓得到就放進全域的 `BEATS`，抓不到就是 `null`。shot list 和 scene 的時間點，都應該從這份 grid 推出來。

## 路線一：使用者有給配樂

```bash
python3 beats.py audio/track.wav > beats.json      # 需要 numpy、librosa、soundfile
```

配樂原封不動使用，片子從 downbeat 開始。量完之後要檢查三件事：

- **第一拍可能被漏掉**：實測一條 120 BPM 的 click track，第一拍在 0.5 秒，tracker 卻從 1.0 秒才開始抓。拿 `beats[0]` 和 `hits[0]` 對照，必要時手動補上前面的拍。
- **Downbeat 的相位**：原文直接用 `beats[::4]`，第一拍一漏掉，所有 downbeat 就全部偏一拍；本 skill 改成依低頻能量挑相位，兩種相位的測試都正確。但這仍然是推測，音樂的重音如果不在低頻（例如純鋼琴），要靠聽的來確認。
- **BPM 減半或加倍**：這是 librosa 常見的誤判，照實際聽到的節奏修正。

## 路線二：在程式裡合成配樂

skill 沒有附作曲器，因為每支片的配樂都是創作，要依需求寫。要遵守的規格：

- 每支片寫自己的 `score.mjs`（或 `score.py`），輸出 48 kHz 的 WAV 到 `audio/score.wav`。
- **同一個 BPM 同時決定畫面和聲音**：作曲時就把 `beats.json` 用同一個 schema 寫出來（`beats` 就是每一拍的時間），畫面直接讀這份檔案，不必回頭量測自己合成的音樂。
- 要能重現：噪音用 seeded 隨機數，不要用 `Math.random`。
- 避免泛用的 synth pad。要寫出風格（例如鋼琴、bass、打擊樂），並讓每個 cut 都對到拍子。
- 先用 animatic 搭配 placeholder 音訊把節奏修好，再拋光配樂。

## SFX

```bash
node sfx.mjs cues.json out/sfx.wav     # cues: [{"t": 0.5, "type": "click"}, ...]
```

內建四種聲音：`click`（UI 點擊）、`pop`（元素出現）、`thump`（大場面、logo 落定）、`whoosh`（轉場）。要加新的聲音，就在 `VOICES` 加一筆 `[秒數, t => sample]`。cue 的時間從 `beats.json` 取：UI 點擊對 `beats`，重擊對 `downbeats`，配合音樂的點對 `hits`。

## 混音與響度

```bash
bash mix.sh out/silent.mp4 out/final.mp4 audio/score.wav out/sfx.wav
```

- 多軌直接相加（`amix normalize=0`）後，用 two-pass `loudnorm` 正規化到 **-14 LUFS**（true peak -1 dB）。音訊會補齊或裁切到影片長度，最後印出實測響度。
- 實測結果：有配樂墊底時約 -14.2 LUFS。**只有 SFX 時會低於目標（實測 -15 到 -16 LUFS，cue 越少越低）**，因為短促聲響的峰值先碰到 true-peak 上限，把增益卡住了。這是物理限制；有配樂就不會有這個問題。
- 混音之前，要先在 SFX 和配樂各自的程式裡把相對音量調好。

## 配音與角色

需要旁白或角色說話時，可以用 ElevenLabs 這類 TTS：

- key 放 `.env`，例如 `ELEVENLABS_API_KEY`。prompt 和程式碼裡都只寫變數名稱。
- 生成的語音存進 `audio/`，作為一軌交給 `mix.sh`。
- 嘴型或字幕的時間點，要對齊語音實際的時間軸。
