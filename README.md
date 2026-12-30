# 築夢森居集點地圖

給手機 LINE 內建瀏覽器使用的九關闖關進度地圖。純靜態網頁，不需建置，直接放上 GitHub Pages。

- `config.js`：LINE 帳號、破關故事網址、九關資料。換帳號只改這個檔案。
- `index.html`／`style.css`／`app.js`：畫面與操作。
- `assets/`：地圖、完成畫面插圖、字型。

目前是第 1 階段：畫面用假資料，重新整理後進度會歸零。

字型為 Huninn（SIL OFL 1.1，授權見 `assets/Huninn-OFL.txt`），只保留網站用到的字。
新增文字後若出現不同字型，需重新產生 `assets/huninn-subset.woff2`。
