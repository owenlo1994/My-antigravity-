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

export function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export async function handleStatus(env) {
  return jsonResponse(getProviderStatus(env));
}

export async function handleRecipesCatalog(query = {}) {
  try {
    const data = queryRecipeCatalog({
      cuisine: query.cuisine || 'all',
      slot: query.slot || 'all',
      spicy: query.spicy || 'all',
      q: query.q || '',
      lang: SUPPORTED_LANGS.includes(query.lang) ? query.lang : 'zh-HK',
      servings: ['1', '2', '3-4', '5-7'].includes(String(query.servings)) ? String(query.servings) : '2',
    });
    return jsonResponse(data);
  } catch {
    return jsonResponse({ error: '無法載入食譜庫。' }, 500);
  }
}

export async function handleVisionRecognize(body, env) {
  try {
    const { imageBase64, mimeType = 'image/jpeg', fileName = '' } = body || {};
    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return jsonResponse({ error: '請先影相或選擇一張食材相片。' }, 400);
    }

    const cleanedBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
    const status = getProviderStatus(env);

    if (status.aiConfigured) {
      try {
        const liveResult = await recognizeIngredientsWithAI({
          imageBase64: cleanedBase64,
          mimeType,
          env,
        });
        if (liveResult) {
          return jsonResponse(liveResult);
        }
      } catch (aiErr) {
        const fallback = recognizeIngredientsDemo({ fileName });
        return jsonResponse({
          ...fallback,
          fallbackReason: `即時 AI 影像辨識暫時連線失敗（${aiErr.message}），已切換至示範辨識結果供你修改確認。`,
        });
      }
    }

    return jsonResponse(recognizeIngredientsDemo({ fileName }));
  } catch {
    return jsonResponse({ error: '辨識相片時發生錯誤，請重試或直接打字輸入食材。' }, 500);
  }
}

export async function handleMenuGenerate(body, env) {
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
    } = body || {};

    if (!['3_1', '2_0'].includes(mealType)) {
      return jsonResponse({ error: '不支援的餐單規格，請選擇「三餸一湯」或「兩個餸」。' }, 400);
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

    const status = getProviderStatus(env);
    if (status.aiConfigured && !Object.keys(payload.slotRecipeIds).length) {
      try {
        const liveMenu = await generateMenuWithAI(payload, env);
        if (liveMenu) {
          return jsonResponse({
            menu: liveMenu,
            translations: { 'zh-HK': liveMenu },
          });
        }
      } catch (aiErr) {
        const fallbackPlan = generateDemoMenuPlan(payload);
        return jsonResponse({
          ...fallbackPlan,
          fallbackReason: `即時 AI 生成餐單暫時失敗（${aiErr.message}），已改用內置精選食譜庫為你編排。`,
        });
      }
    }

    return jsonResponse(generateDemoMenuPlan(payload));
  } catch {
    return jsonResponse({ error: '生成餐單時發生錯誤，請稍後再試。' }, 500);
  }
}

export async function handleMenuTranslate(body, env) {
  try {
    const { menu, targetLang } = body || {};
    if (!menu || !SUPPORTED_LANGS.includes(targetLang)) {
      return jsonResponse({ error: '請提供有效的餐單及目標語言。' }, 400);
    }

    const status = getProviderStatus(env);
    if (status.aiConfigured) {
      const translated = await translateMenuWithAI(menu, targetLang, env);
      if (translated) {
        return jsonResponse({ menu: translated });
      }
    }

    return jsonResponse({ menu: { ...menu, language: targetLang } });
  } catch {
    return jsonResponse({ error: '翻譯餐單時發生錯誤，請稍後再試。' }, 500);
  }
}
