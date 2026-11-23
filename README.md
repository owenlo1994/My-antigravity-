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
3. **第三頁｜今晚餐單同食譜**
   - 按所選份量與菜系生成食譜，優先使用屋企現有食材同有貨常備品；食材或常備品不足時列出「需要補買清單」及「手頭材料替代方案」
   - 每道菜列明材料份量、備料切法、編號步驟（含火候、時間、判斷煮熟方法），並附「全餐煮食次序」
   - 一鍵切換四種語言：**繁體中文 / English / Bahasa Indonesia / Filipino (Tagalog)**
   - 支援 **WhatsApp 分享單道菜或全餐**（含站內訊息預覽彈窗）及 **複製全文**

## 雲端一鍵部署（Netlify 或 Cloudflare Pages，無需下載任何檔案）

本專案已內建完整 Serverless API（[`netlify.toml`](./netlify.toml) + [`netlify/functions/`](./netlify/functions/) 以及 [`functions/api/`](./functions/api/)）並鎖定 Node 22（`.nvmrc` / `.node-version`），推上 GitHub 後即可直接於瀏覽器部署：

- **Netlify**：登入 [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project → GitHub** → 揀選 `owenlo1994/My-antigravity-` → 直接按 **Deploy**（自動讀取 `netlify.toml`）。
- **Cloudflare Pages**：登入 [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Connect to Git** → 揀選 `owenlo1994/My-antigravity-` → Build command 填 `npm run build`、Output directory 填 `dist` → **Save and Deploy**（自動啟用 `functions/api/*`）。
- 如需啟用真實 AI 影像辨識及即時生成，只需於 Netlify 或 Cloudflare 後台嘅 **Environment variables** 加入 `GEMINI_API_KEY`（或 `OPENAI_API_KEY`）再重新部署即可。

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