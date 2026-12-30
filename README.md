# 築夢森居集點地圖

給手機 LINE 內建瀏覽器使用的九關闖關進度地圖。純靜態網頁，不需建置，直接放上 GitHub Pages。

- `config.js`：LINE 帳號、破關故事網址、九關資料。換帳號只改這個檔案。
- `index.html`／`style.css`／`app.js`：畫面與操作。
- `progress.js`：進度保存、解鎖代碼比對、雲端同步。
- `firestore.rules`：雲端資料庫的安全規則，要貼到 Firebase 主控台。
- `assets/`：地圖、完成畫面插圖、字型。

解鎖連結格式為 `?k=代碼`。這裡只放代碼的 SHA-256，原始代碼與測試入口另外保存，不可放進這個公開專案。

字型為 Huninn（SIL OFL 1.1，授權見 `assets/Huninn-OFL.txt`），只保留網站用到的字。
新增文字後若出現不同字型，需重新產生 `assets/huninn-subset.woff2`。
