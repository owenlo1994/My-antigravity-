import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  generateMenuWithAI,
  getProviderStatus,
  recognizeIngredientsWithAI,
  translateMenuWithAI,
} from './aiProvider.mjs';
import {
  generateDemoMenuPlan,
  queryRecipeCatalog,
  recognizeIngredientsDemo,
  SUPPORTED_LANGS,
} from './culinaryEngine.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(express.json({ limit: '15mb' }));

// Health & AI provider configuration status
app.get('/api/status', (_req, res) => {
  res.json(getProviderStatus());
});

// Browsable 6-cuisine curated recipe catalog
app.get('/api/recipes', (req, res) => {
  try {
    const data = queryRecipeCatalog({
      cuisine: String(req.query.cuisine || 'all'),
      slot: String(req.query.slot || 'all'),
      spicy: String(req.query.spicy || 'all'),
      q: String(req.query.q || ''),
      lang: SUPPORTED_LANGS.includes(String(req.query.lang)) ? String(req.query.lang) : 'zh-HK',
      servings: ['1', '2', '3-4', '5-7'].includes(String(req.query.servings)) ? String(req.query.servings) : '2',
    });
    res.json(data);
  } catch (err) {
    console.error('[recipes] Error:', err);
    res.status(500).json({ error: '無法載入食譜庫。' });
  }
});

// Photo ingredient recognition endpoint (Real Vision AI if key configured, clearly labeled Demo Mode otherwise)
app.post('/api/vision/recognize', async (req, res) => {
  try {
    const { imageBase64, mimeType = 'image/jpeg', fileName = '' } = req.body || {};

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return res.status(400).json({ error: '請先影相或選擇一張食材相片。' });
    }

    // Strip data URL prefix if client sent one
    const cleanedBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');

    const status = getProviderStatus();
    if (status.aiConfigured) {
      try {
        const liveResult = await recognizeIngredientsWithAI({
          imageBase64: cleanedBase64,
          mimeType,
        });
        if (liveResult) {
          return res.json(liveResult);
        }
      } catch (aiErr) {
        console.error('[vision] Real AI call failed, falling back to demo:', aiErr.message);
        const fallback = recognizeIngredientsDemo({ fileName });
        return res.json({
          ...fallback,
          fallbackReason: `即時 AI 影像辨識暫時連線失敗（${aiErr.message}），已切換至示範辨識結果供你修改確認。`,
        });
      }
    }

    const demoResult = recognizeIngredientsDemo({ fileName });
    return res.json(demoResult);
  } catch (err) {
    console.error('[vision] Unexpected error:', err);
    return res.status(500).json({ error: '辨識相片時發生錯誤，請重試或直接打字輸入食材。' });
  }
});

// Dinner menu & recipe generation endpoint
app.post('/api/menu/generate', async (req, res) => {
  try {
    const {
      ingredients = [],
      pantry = [],
      mealType = '3_1',
      dishSpecs = [],
      timeBudget = 30,
      servings = '2',
      excludeIds = [],
      slotRecipeIds = {},
    } = req.body || {};

    if (!['3_1', '2_0'].includes(mealType)) {
      return res.status(400).json({ error: '不支援的餐單規格，請選擇「三餸一湯」或「兩個餸」。' });
    }

    const safeBudget = [30, 60, 120].includes(Number(timeBudget)) ? Number(timeBudget) : 30;
    const safeServings = ['1', '2', '3-4', '5-7'].includes(String(servings))
      ? String(servings)
      : '2';
    const payload = {
      ingredients: Array.isArray(ingredients) ? ingredients : [],
      pantry: Array.isArray(pantry) ? pantry : [],
      mealType,
      dishSpecs: Array.isArray(dishSpecs) ? dishSpecs : [],
      timeBudget: safeBudget,
      servings: safeServings,
      excludeIds: Array.isArray(excludeIds) ? excludeIds : [],
      slotRecipeIds: slotRecipeIds && typeof slotRecipeIds === 'object' ? slotRecipeIds : {},
    };

    const status = getProviderStatus();
    if (status.aiConfigured && !Object.keys(payload.slotRecipeIds).length) {
      try {
        const liveMenu = await generateMenuWithAI(payload);
        if (liveMenu) {
          return res.json({
            menu: liveMenu,
            translations: { 'zh-HK': liveMenu },
          });
        }
      } catch (aiErr) {
        console.error('[menu] Real AI call failed, falling back to curated HK culinary engine:', aiErr.message);
        const fallbackPlan = generateDemoMenuPlan(payload);
        return res.json({
          ...fallbackPlan,
          fallbackReason: `即時 AI 生成餐單暫時失敗（${aiErr.message}），已改用內置精選食譜庫為你編排。`,
        });
      }
    }

    const demoPlan = generateDemoMenuPlan(payload);
    return res.json(demoPlan);
  } catch (err) {
    console.error('[menu] Unexpected error:', err);
    return res.status(500).json({ error: '生成餐單時發生錯誤，請稍後再試。' });
  }
});

// On-demand menu translation endpoint (used for live AI menus when switching to en / id / tl)
app.post('/api/menu/translate', async (req, res) => {
  try {
    const { menu, targetLang } = req.body || {};
    if (!menu || !SUPPORTED_LANGS.includes(targetLang)) {
      return res.status(400).json({ error: '請提供有效的餐單及目標語言。' });
    }

    const status = getProviderStatus();
    if (status.aiConfigured) {
      const translated = await translateMenuWithAI(menu, targetLang);
      if (translated) {
        return res.json({ menu: translated });
      }
    }

    return res.json({ menu: { ...menu, language: targetLang } });
  } catch (err) {
    console.error('[translate] Unexpected error:', err);
    return res.status(500).json({ error: '翻譯餐單時發生錯誤，請稍後再試。' });
  }
});

// Serve built production frontend if dist/ exists
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(DIST_DIR, 'index.html'));
    }
    return next();
  });
}

app.listen(PORT, '0.0.0.0', () => {
  const status = getProviderStatus();
  console.log(
    `[今晚煮咩餸？] API server listening on http://localhost:${PORT} (mode: ${status.aiConfigured ? `${status.provider}/${status.model}` : 'demo'})`
  );
});
