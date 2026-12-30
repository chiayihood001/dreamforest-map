/* 築夢森居集點地圖：所有會更換的設定都在這裡 */
window.MAP_CONFIG = {
  // LINE 官方帳號 ID（含 @）。空白 = 尚未設定
  lineId: "",
  // 破關故事的 MantaGO 導流網址。空白 = 尚未設定
  storyUrl: "",
  // 第 1 階段的預覽工具。交付前會改成保密入口
  preview: true,

  text: {
    lockedHint: "到現場掃描開始闖關",
    doneTitle: "恭喜你完成所有關卡！",
    storyButton: "看破關故事",
  },

  // label = 名牌在整張地圖上的位置（百分比）
  spots: [
    { id: 1, name: "森林種樹",         place: "時光走廊",   label: { left: 64.40, top: 63.92, w: 18.05, h: 3.77 } },
    { id: 2, name: "蜘蛛補網",         place: "捕夢網",     label: { left: 44.79, top: 68.81, w: 13.29, h: 3.77 } },
    { id: 3, name: "牛津的神祕裝備",   place: "牛津的家",   label: { left: 47.58, top: 18.28, w: 18.21, h: 3.77 } },
    { id: 4, name: "會打呼的樹",       place: "會打呼的樹", label: { left: 51.35, top: 35.73, w: 18.21, h: 3.77 } },
    { id: 5, name: "落羽松的四季相簿", place: "落羽松林",   label: { left: 64.07, top: 57.36, w: 18.21, h: 3.77 } },
    { id: 6, name: "動物特色大集合",   place: "鳥禽區",     label: { left: 22.81, top: 66.99, w: 13.29, h: 3.77 } },
    { id: 7, name: "馬妮的祕密寶箱",   place: "樹屋",       label: { left: 42.49, top: 28.61, w: 11.48, h: 3.77 } },
    { id: 8, name: "誰能幫愛玉授粉？", place: "森居食堂",   label: { left: 68.83, top: 82.69, w: 18.21, h: 3.77 } },
    { id: 9, name: "阿蝶的材料清單",   place: "窯烤PIZZA",  label: { left: 56.93, top: 77.25, w: 18.21, h: 3.77 } },
  ],
};
