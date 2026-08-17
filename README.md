# East Asia Route Animation

以 SVG、HTML、CSS 與 JavaScript 重建的 4K 東亞航線動畫。畫面由臺北松山機場（TSA）拉遠至東亞地圖，依序顯示航點、繪製航線，並讓飛機沿 SVG path 移動。

[線上瀏覽動畫](https://yching.github.io/east-asia-route-animation/)

![東亞航線動畫預覽](preview.png)

## 特色

- 原生畫布：3840 × 2160、30 fps、5.5 秒
- 海洋／畫布為透明背景，土地帶半透明底色與密集斜線
- 單一陸地輪廓，不顯示中國、韓國等國界
- SVG 航線、地標、原創俯視飛機與事件式脈衝動畫
- 飛機錯開出發，抵達前淡出，不在終點停頓
- 繁體中文、英文、日文、韓文四語切換
- 可輸出 ProRes 4444 Alpha MOV

## 專案結構

| 檔案 | 用途 |
| --- | --- |
| `route-config.js` | 航點、啟用航線、四語名稱與動畫時間；日常修改以此檔為主 |
| `app.js` | SVG 元件、航線、飛機、鏡頭及時間軸邏輯 |
| `map-data.js` | 3840 × 2160 的東亞陸地向量路徑 |
| `styles.css` | 土地、斜線、海岸、文字、航線與控制列樣式 |
| `index.html` | 網頁與 SVG symbol 結構 |
| `render-4k.mjs` | 逐幀輸出透明 PNG |
| `translation-audit.md` | 四語文字校對紀錄 |

## 本機預覽

直接開啟 `index.html`，即可播放並使用左下角控制列切換語言或拖曳時間軸。

可使用網址參數指定語言：

- `?lang=zh-TW`
- `?lang=en`
- `?lang=ja`
- `?lang=ko`

例如 `?frame=90&lang=ja` 會固定顯示日文版第 90 幀並隱藏控制列。

## 刪除航線

開啟 `route-config.js`，從 `activeRoutes` 移除機場代碼即可。機場地標、航線、飛機與抵達脈衝會一併消失。

```js
activeRoutes: ['XMN', 'FOC', 'SHA', 'PVG', 'WUH', 'CKG', 'CTU', 'GMP', 'HND'],
```

例如要移除羽田，只需刪除 `'HND'`。

## 新增航線

以新增大阪關西機場 `KIX` 為例：

1. 將 `'KIX'` 加入 `activeRoutes`。
2. 在 `airports` 加入經緯度、文字方向與垂直位置。
3. 在 `labels` 補上四種語言。

```js
activeRoutes: [..., 'KIX'],

airports: {
  // 經緯度順序為 [longitude, latitude]
  KIX: { ll: [135.2440, 34.4347], side: 'right', dy: 0 },
},

labels: {
  'zh-TW': { ..., KIX: '大阪' },
  en:      { ..., KIX: 'Osaka' },
  ja:      { ..., KIX: '大阪' },
  ko:      { ..., KIX: '오사카' },
},
```

機場預設依真實經緯度投影。若為了避免圖示或文字重疊，可在該機場加入 `visualXY: [x, y]` 做視覺位置調整；航線終點與圖釘尖端會同步使用此位置。上海虹橋與浦東目前即採用這種分離構圖。

## 調整動畫時間

`route-config.js` 的 `timing` 集中管理時間：

- `routeDrawStart`：開始繪製航線
- `routeDrawGap`：各航線繪製的時間差
- `routeDrawDuration`：航線完成繪製所需時間
- `departureStart`：第一架飛機出發時間
- `departureGap`：各架飛機出發的時間差
- `flightDuration`：單架飛機飛行時間

目前依參考影片校準：航線約 2.70 秒開始；9 架飛機從 3.00 秒起在約 0.13 秒內分批出發；飛行約 1.85 秒，並在抵達前淡出。

## 輸出 4K Alpha MOV

需要 Node.js、npm 與 FFmpeg。第一次使用時：

```sh
npm install
npx playwright install chromium
```

輸出繁體中文版 165 張透明 PNG：

```sh
npm run render:zh
```

其他語言使用 `npm run render:en`、`npm run render:ja` 或 `npm run render:ko`。

將 PNG 封裝為 ProRes 4444 Alpha MOV：

```sh
ffmpeg -y -framerate 30 -i render/zh-TW/%04d.png \
  -c:v prores_ks -profile:v 4 -pix_fmt yuva444p10le \
  -vendor apl0 -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  east-asia-zh-TW-4k-alpha.mov
```

MOV 與逐幀 PNG 體積很大，因此不納入 Git repository；請在需要時由原始碼重新產生。

## GitHub Pages

此專案是純靜態網頁，`main` 分支可直接透過 GitHub Pages 發布。Repository 的 `Settings` → `Pages` 中選擇：

- Source：`Deploy from a branch`
- Branch：`main`
- Folder：`/(root)`

`.nojekyll` 已停用 Jekyll 處理，更新 `main` 後 GitHub Pages 會重新發布。

## 視覺與資料說明

- 陸地輪廓取代原 1080p 地圖像素，因此放大時仍保持清晰。
- 地圖、航線、飛機、地標、橢圓及文字均為向量或瀏覽器即時繪製。
- CJK 字型會依播放／輸出電腦選用已安裝字型；若需完全固定字型，可將文字轉成 SVG path。
- 一般機場以圖釘尖端對準經緯度；上海虹橋／浦東為避免重疊而採視覺位置。
