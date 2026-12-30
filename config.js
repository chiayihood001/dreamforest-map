/* 築夢森居集點地圖：所有會更換的設定都在這裡 */
window.MAP_CONFIG = {
  // LINE 官方帳號 ID（含 @）。空白 = 尚未設定
  lineId: "",
  // 破關故事的 MantaGO 導流網址。空白 = 尚未設定
  storyUrl: "",
  // 雲端備份（Firebase）。projectId 空白 = 只存在手機裡
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    appId: "",
  },

  // 測試模式的保密入口，這裡只放比對用的雜湊值
  testHash: "5699d262585c8f618370fcfa843c4c27dff97ff428c62bedb2b2a1f5c03fb9c4",

  text: {
    lockedHint: "到現場掃描開始闖關",
    doneTitle: "恭喜你完成所有關卡！",
    storyButton: "看破關故事",
    badLinkTitle: "這個連結沒辦法解鎖",
    badLinkNote: "請回到 LINE，再按一次「解鎖關卡」。你原本點亮的站都還在。",
  },

  // codeHash = 解鎖代碼的 SHA-256。原始代碼絕對不要寫進這裡
  // label = 名牌在整張地圖上的位置（百分比）
  spots: [
    { id: 1, name: "森林種樹",         place: "時光走廊",   label: { left: 64.40, top: 63.92, w: 18.05, h: 3.77 },
      codeHash: "ddee50908eab516e447ebda3b3783835e6a15fff34382c17e97bf8bcab33408a" },
    { id: 2, name: "蜘蛛補網",         place: "捕夢網",     label: { left: 44.79, top: 68.81, w: 13.29, h: 3.77 },
      codeHash: "fa0be7717dcfbef370ac7af945431f7c7a9d5dd26beb5f65ce9be5d8d1b17e46" },
    { id: 3, name: "牛津的神祕裝備",   place: "牛津的家",   label: { left: 47.58, top: 18.28, w: 18.21, h: 3.77 },
      codeHash: "d2e1e641ae3403d2992229e886fc2bfaa4844e22df1a42d657d280957a38145f" },
    { id: 4, name: "會打呼的樹",       place: "會打呼的樹", label: { left: 51.35, top: 35.73, w: 18.21, h: 3.77 },
      codeHash: "6b543859f976863e582f4256cc3353b30eab6e0fd8e7128f98e43e1e7b6217c0" },
    { id: 5, name: "落羽松的四季相簿", place: "落羽松林",   label: { left: 64.07, top: 57.36, w: 18.21, h: 3.77 },
      codeHash: "b6b672f54a2569095af47f8a0ba04dbb16a4cba84aff7691f4ba908969a5456f" },
    { id: 6, name: "動物特色大集合",   place: "鳥禽區",     label: { left: 22.81, top: 66.99, w: 13.29, h: 3.77 },
      codeHash: "91b47330852e60e8dd8516e53a6a12ae81148dc64f953c9a079457db3299c5cf" },
    { id: 7, name: "馬妮的祕密寶箱",   place: "樹屋",       label: { left: 42.49, top: 28.61, w: 11.48, h: 3.77 },
      codeHash: "2edd243660fd55f236f926b5acdd873b05d61075c4f93fe2d54ab6851b214473" },
    { id: 8, name: "誰能幫愛玉授粉？", place: "森居食堂",   label: { left: 68.83, top: 82.69, w: 18.21, h: 3.77 },
      codeHash: "e85d5bd0a188e139531c6b7c9932063643f00fe631f2a9dd170c686cd33ff015" },
    { id: 9, name: "阿蝶的材料清單",   place: "窯烤PIZZA",  label: { left: 56.93, top: 77.25, w: 18.21, h: 3.77 },
      codeHash: "40d98cc8ab2645a88f7e384ef5d4f1e8988b60c14fedb71b4cf6d6fcecc3b533" },
  ],
};
