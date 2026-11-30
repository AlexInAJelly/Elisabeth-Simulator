# 伊麗莎白模擬器 V6 — 分檔整理版

以原有 V6 `index.html` 為基底，保留三章、九次決策、分支、十二個模擬結局、史實對照、CASEL 結算、存檔、終章與彩蛋。課堂反思表單仍已移除。

## 專案結構

```text
index.html              網頁入口與導覽
css/style.css           配色、版面、動畫與響應式樣式
js/story-data.js        三章劇情、選項、回饋、分支、結局與史料
js/pages.js             女王生平與史料／紀錄片頁面
js/app.js               遊戲流程、狀態、存檔、結局判定及結算
assets/queen-cover.jpg  使用者提供的 JPG 圖片（未重新編碼）
README.md               本文件
```

## GitHub Pages 部署

1. 將 ZIP 解壓縮，把上列檔案及三個資料夾上傳到原 Repository 根目錄（替換舊版 `index.html`）。請保持資料夾結構，不要只上傳 HTML。
2. Settings → Pages → Deploy from a branch，選擇你的發布分支（通常是 `main`）及 `/ (root)`。已有設定時不需要重設。
3. 使用原本的 Pages 網址開啟。所有本機資源使用 `./` 相對路徑，可在 GitHub 專案子路徑載入。

不需要 npm、編譯或後端。也可以在專案根目錄執行 `python -m http.server 8000`，再開啟 `http://localhost:8000` 測試。若直接雙擊 HTML，瀏覽器對 `file://` 的本機存檔支援可能不同。

## 日常維護

- 修改劇情或選項：`js/story-data.js`，資料依 `aberfan`、`windsor`、`covid` 分章。`q` 是三幕，`options` 按 A–D 順序，`branches` 對應上一幕的 A–D，`endings` 對應結局索引，`skills` 對應五個 CASEL 能力索引（0–4）。
- 修改結局規則：`js/app.js` 的 `endIndex()`。
- 修改首頁圖片：直接替換 `assets/queen-cover.jpg`。首頁與生平共用此圖。也可在 `js/app.js` 的 `COVER` 常數修改檔案路徑。
- 修改配色：`css/style.css`；修改女王生平及資料頁：`js/pages.js`。
- 腳本使用原生 JavaScript，保留原版全域函式與 inline onclick 的設計。載入順序為劇情 → 附加頁面 → 主程式。
- 存檔鍵仍為 `elizabeth-simulator-v6`，同一網站來源及同一瀏覽器的舊 V6 存檔應可沿用。

## 圖片及外部資料

封面 JPG 由使用者提供，250 × 330；原內嵌版解析度較高。圖片沒有重新壓縮。原 V5 生平頁使用的 Wikimedia Commons 檔名同為 `Queen_Elizabeth_II_in_March_2015.jpg`。公開發布前，請確認原圖授權與署名要求；本次未查驗使用者提供檔案的授權來源。可參考 [原檔案資訊頁](https://commons.wikimedia.org/wiki/File:Queen_Elizabeth_II_in_March_2015.jpg)。其他史料及影片連結沿用 V6，未重新查證。
