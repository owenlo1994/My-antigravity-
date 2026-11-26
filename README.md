# 今晚煮咩餸？（香港家常晚餐餐單及食譜助手）

一個手機優先（Mobile-First）嘅香港家常晚餐規劃及食譜網頁 App。用戶可以即場影相、上傳雪櫃相片或一次過打字輸入屋企食材，自由揀「三餸一湯」或「兩個餸」、每道菜嘅菜系與辣度、新手總時間上限，即時生成 2 人份家常食譜，支援切換四種語言（繁體中文、English、Bahasa Indonesia、Filipino / Tagalog）並直接分享單道菜或全餐到 WhatsApp 畀家人或家傭照住煮。

## 設計系統

採用來自 [`VoltAgent/awesome-design-md`](https://github.com/VoltAgent/awesome-design-md) 嘅 **Claude 明亮暖紙設計系統**（已保存於專案根目錄 [`DESIGN.md`](./DESIGN.md)）：
- 暖米白畫布（`#faf9f5`）、分層暖忌廉卡片（`#f5f0e8` / `#efe9de`）、暖陶土主按鈕（`#cc785c`）、深墨字色（`#141413`）
- 編輯感襯線標題（`Cormorant Garamond` + `Noto Serif TC`）配人文無襯線內文（`Inter` + `Noto Sans TC`）
- 明亮護眼、適合廚房一邊睇手機一邊煮食

## 功能一覽

1. **第一頁｜屋企有咩餸？**
   - 支援手機即場影相（`capture="environment"`）、上傳相片、雲端內置示範相片測試，以及一次過打字輸入多樣食材
   - 內置分類「常見食材建議」（肉類／海鮮、蔬菜／湯料、蛋／豆類），一按即選、再按移除
   - 相片辨識後先列出候選食材供核對，支援改名、選填份量、刪除、補加，並以琥珀色框明確標示分辨唔到嘅食材
   - 獨立顯示「廚房常備品」，預設有貨：**米、油、鹽、糖、豉油、薑、蒜、黑胡椒**，另附一按補加常見調味建議（生粉、蠔油、麻油、老抽等）並自動記存狀態
2. **第二頁｜今餐想點食？**
   - 餐單規格二選一：「三餸一湯」（兩道不同肉類／魚類主菜＋一碟菜＋一款湯）或「兩個餸」（一道肉類／魚類主菜＋一碟菜）
   - **食譜份量四選一**：`1 人份`、`2 人份（預設）`、`3–4 人份`、`5–7 人份`，自動按比例換算食材、調味料同湯水份量
   - 每道餸及湯可獨立揀菜系（廣東菜、日本菜、東南亞菜、意大利菜、美國菜、其他西餐、由食材決定）及辣度（預設唔辣／辣）
   - 新手全餐時間預算三選一：30 分鐘（簡單）、1 小時（普通）、2 小時（困難），計埋醃製同等候時間
3. **第三頁｜精簡圖解食譜 ＋ 3D 點線步驟模型**
   - 每道菜均附**實拍食物相片**及**互動式 3D 點線動畫模型**（支援拖曳 360° 旋轉，點選步驟自動切換切備、醃拌、香煎、猛火炒、清蒸、慢燜、收汁等 3D 動作）
   - 嚴格精簡步驟字數，精準標示切法、火候、分鐘數及熟度提示，一睇即懂
   - 支援**一按「換一道菜」**即時切換同菜系其他食譜、優先使用屋企現有食材與常備品，不足時列出補買清單及零購物替代方案
   - 一鍵切換四種語言：**繁體中文 / English / Bahasa Indonesia / Filipino (Tagalog)**，支援 **WhatsApp 單道菜／全餐分享**（含預覽）及複製全文
   - **廚房貼心功能**：即場切換 1／2／3–4／5–7 人份自動換算、輕按材料剔選備料、每步內置倒數計時器（附提示音）
4. **精選六大菜系食譜庫（共 100 款獨立食譜）**
   - 涵蓋**廣東菜（20 款）、日本菜（16 款）、東南亞菜（16 款）、意大利菜（16 款）、美國菜（16 款）、其他西餐（16 款）**
   - 支援即時搜尋、按菜系／類別／辣度篩選，以及 Step 2 飲食偏好（少油清淡、免豬肉、免牛肉、高蛋白、小朋友啱食）與一按懶人組合

## 雲端自動部署（Netlify 優先）

本專案已連接 **Netlify** 自動部署（推送至 `main` 即自動建置 `dist/` 與 `netlify/functions/*`）：
- **Netlify 正式網址**：https://thunderous-sprinkles-aca2b3.netlify.app
- 專案內同時保留 `netlify.toml` + `netlify/functions/`、`functions/api/`（Cloudflare Pages）與 `vercel.json` + `api/`（Vercel）全平台 Serverless 支援。
- 如需啟用真實 AI 影像辨識及即時生成，只需於 Netlify 後台 **Environment variables** 加入有效的 `GEMINI_API_KEY`（或 `OPENAI_API_KEY`）再重新部署即可。

## 本地啟動指令

```bash
# 1. 安裝依賴
npm install

# 2a. 開發模式（同時啟動 Express API 3001 + Vite 5173）
npm run dev

# 2b. 建置並以單一伺服器啟動（http://localhost:3001）
npm run build
npm start
```

## 設定真實 AI 影像辨識及即時生成（選填）

未設定環境變數時，系統會以清楚標示嘅**示範模式**運作，所有流程（包括手動輸入、示範相片核對、餐單生成、四語切換與 WhatsApp 分享）均可完整運行。

如需接通真實外部 AI 影像辨識及即時 AI 食譜生成／翻譯，請複製 `.env.example` 為 `.env`，於伺服器端設定其中一個金鑰並重啟伺服器（金鑰只於後端讀取，絕不外洩至前端）：

```bash
cp .env.example .env
```

```env
# 選項一：Google Gemini API（推薦）
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash

# 選項二：OpenAI API
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o-mini
```