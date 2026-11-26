/**
 * Server-side AI provider abstraction for real Vision ingredient recognition,
 * personalized Hong Kong home-cooking menu generation, and 4-language translation.
 *
 * API keys are read exclusively from process.env on the server:
 * - GEMINI_API_KEY (optional, default model: gemini-2.5-flash)
 * - OPENAI_API_KEY (optional, default model: gpt-4o-mini)
 */

const LANG_META = {
  'zh-HK': {
    label: '香港繁體中文（廣東話家常煮食口吻）',
    guidance:
      'Use authentic Hong Kong Traditional Chinese culinary terminology (e.g. 雞髀肉, 魚柳, 菜心, 豉油, 細火, 中大火, 滾湯, 醃味, 上枱).',
  },
  en: {
    label: 'English',
    guidance:
      'Use clear, beginner-friendly English with practical kitchen measurements and exact heat/doneness cues.',
  },
  id: {
    label: 'Bahasa Indonesia',
    guidance:
      'Use natural, polite everyday Bahasa Indonesia suitable for Indonesian domestic helpers in Hong Kong (e.g., api besar, api sedang, api kecil, kecap asin, tumis, rebus).',
  },
  tl: {
    label: 'Filipino (Tagalog)',
    guidance:
      'Use natural, clear everyday Filipino/Tagalog suitable for Filipino domestic helpers in Hong Kong (e.g., hiwain, igisa, katamtamang apoy, mahinang apoy, toyo, maluto nang tuluyan).',
  },
};

function resolveEnv(env) {
  if (env && typeof env === 'object') return env;
  return typeof process !== 'undefined' && process.env ? process.env : {};
}

function cleanApiKey(val) {
  return String(val || '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .trim();
}

export function getProviderStatus(env) {
  const e = resolveEnv(env);
  const preference = (e.AI_PROVIDER || 'auto').toLowerCase();
  const hasGemini = Boolean(cleanApiKey(e.GEMINI_API_KEY));
  const hasOpenAI = Boolean(cleanApiKey(e.OPENAI_API_KEY));

  let provider = 'demo';
  let model = 'hk-culinary-demo-v1';

  if (preference === 'gemini' && hasGemini) {
    provider = 'gemini';
    model = e.GEMINI_MODEL || 'gemini-2.5-flash';
  } else if (preference === 'openai' && hasOpenAI) {
    provider = 'openai';
    model = e.OPENAI_MODEL || 'gpt-4o-mini';
  } else if (preference === 'auto') {
    if (hasGemini) {
      provider = 'gemini';
      model = e.GEMINI_MODEL || 'gemini-2.5-flash';
    } else if (hasOpenAI) {
      provider = 'openai';
      model = e.OPENAI_MODEL || 'gpt-4o-mini';
    }
  }

  return {
    aiConfigured: provider !== 'demo',
    provider,
    model,
    visionAvailable: provider !== 'demo',
    recipeAiAvailable: provider !== 'demo',
    translationAiAvailable: provider !== 'demo',
    envVarsSupported: ['GEMINI_API_KEY', 'OPENAI_API_KEY'],
  };
}

function stripJsonCodeFences(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty AI response');
  }
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

async function callGeminiJson({ prompt, imageBase64, mimeType, temperature = 0.3, env }) {
  const e = resolveEnv(env);
  const apiKey = cleanApiKey(e.GEMINI_API_KEY);
  const model = e.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const parts = [{ text: prompt }];
  if (imageBase64) {
    parts.push({
      inline_data: {
        mime_type: mimeType || 'image/jpeg',
        data: imageBase64,
      },
    });
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    if (errText.includes('API_KEY_INVALID') || res.status === 400 || res.status === 401 || res.status === 403) {
      throw new Error('Gemini API 金鑰無效或未啟用，請檢查伺服器環境變數 GEMINI_API_KEY');
    }
    if (res.status === 429) {
      throw new Error('Gemini API 請求次數已達上限，請稍後再試');
    }
    throw new Error(`Gemini API 錯誤 (HTTP ${res.status})`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return stripJsonCodeFences(text);
}

async function callOpenAIJson({ systemPrompt, userPrompt, imageBase64, mimeType, temperature = 0.3, env }) {
  const e = resolveEnv(env);
  const apiKey = cleanApiKey(e.OPENAI_API_KEY);
  const model = e.OPENAI_MODEL || 'gpt-4o-mini';

  const userContent = [{ type: 'text', text: userPrompt }];
  if (imageBase64) {
    userContent.push({
      type: 'image_url',
      image_url: {
        url: `data:${mimeType || 'image/jpeg'};base64,${imageBase64}`,
        detail: 'high',
      },
    });
  }

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ],
    }),
  });

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new Error('OpenAI API 金鑰無效，請檢查伺服器環境變數 OPENAI_API_KEY');
    }
    if (res.status === 429) {
      throw new Error('OpenAI API 請求次數已達上限，請稍後再試');
    }
    throw new Error(`OpenAI API 錯誤 (HTTP ${res.status})`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  return stripJsonCodeFences(text);
}

/**
 * Real multimodal vision recognition for kitchen ingredients.
 */
export async function recognizeIngredientsWithAI({ imageBase64, mimeType, env }) {
  const status = getProviderStatus(env);
  if (!status.aiConfigured) {
    return null;
  }

  const systemPrompt =
    '你係一位香港家庭買餸同入廚專家。請仔細辨識相片中出現嘅食材，以香港繁體中文常用名稱輸出 JSON。如果相片入面有模糊、被遮擋、包裝反光或者分辨唔到嘅食物，必須明確標示 uncertain: true 同簡短說明，唔好亂估。';

  const userPrompt = `請辨識呢張相入面所有可見嘅煮食食材，並嚴格回傳 JSON 格式（唔好加額外文字）：
{
  "summary": "一句簡短總結相片見到嘅食材情況（香港繁體中文）",
  "candidates": [
    {
      "name": "香港常用食材名（例如：雞髀肉、魚柳、菜心、洋蔥、番茄）",
      "quantity": "可選填估計份量（例如：約 2 塊、1 扎、2 個；如睇唔清留空字串）",
      "confidence": "high | medium | low",
      "uncertain": false,
      "note": "如 uncertain 為 true，說明為何未能確定及疑似類別（例如：袋裝食材反光，疑似急凍肉類或海鮮，請改名或刪除）；否則留空字串"
    }
  ]
}
規則：
1. 只列食物／煮食食材，忽略廚具或餐具。
2. 任何模糊、睇唔清、無法確認品種嘅食材，都要放入 candidates，並設 confidence 為 "low"、uncertain 為 true，name 可寫「未能確定食材（疑似……）」。
3. 若相片完全見唔到任何食材，candidates 可回傳空陣列並在 summary 說明。`;

  const parsed =
    status.provider === 'gemini'
      ? await callGeminiJson({
          prompt: `${systemPrompt}\n\n${userPrompt}`,
          imageBase64,
          mimeType,
          temperature: 0.2,
          env,
        })
      : await callOpenAIJson({
          systemPrompt,
          userPrompt,
          imageBase64,
          mimeType,
          temperature: 0.2,
          env,
        });

  const candidates = Array.isArray(parsed?.candidates)
    ? parsed.candidates.map((item, idx) => ({
        id: `vision-${Date.now()}-${idx}`,
        name: String(item?.name || '未能確定食材').trim(),
        quantity: String(item?.quantity || '').trim(),
        confidence: ['high', 'medium', 'low'].includes(item?.confidence) ? item.confidence : 'medium',
        uncertain: Boolean(item?.uncertain || item?.confidence === 'low'),
        note: String(item?.note || '').trim(),
      }))
    : [];

  return {
    mode: 'live',
    provider: status.provider,
    model: status.model,
    summary: String(parsed?.summary || `已透過 AI 辨識出 ${candidates.length} 項候選食材，請核對後確認。`),
    candidates,
  };
}

/**
 * Real LLM menu & beginner-friendly recipe generation in Hong Kong Traditional Chinese.
 */
export async function generateMenuWithAI(payload, env) {
  const status = getProviderStatus(env);
  if (!status.aiConfigured) {
    return null;
  }

  const { ingredients, pantry, mealType, dishSpecs, timeBudget, servings = '2', dietary = [] } = payload;
  const servingsTextZh = `${servings.replace('-', '–')} 人份`;
  const dietaryLabels = {
    light: '少油清淡',
    no_pork: '免豬肉',
    no_beef: '免牛肉',
    high_protein: '高蛋白',
    kid_friendly: '小朋友啱食（唔辣）',
  };
  const dietaryText = Array.isArray(dietary) && dietary.length
    ? dietary.map((d) => dietaryLabels[d] || d).join('、')
    : '無特別限制';

  const inStockPantry = pantry.filter((p) => p.inStock).map((p) => p.name);
  const outOfStockPantry = pantry.filter((p) => !p.inStock).map((p) => p.name);

  const mealRule =
    mealType === '3_1'
      ? '「三餸一湯」：必須正好 4 道菜 —— 第 1 道係肉類或魚類主菜（main1），第 2 道係另一款不同肉類或魚類主菜（main2，不可與 main1 用同一種主肉／魚），第 3 道係一碟蔬菜（veg），第 4 道係一款湯（soup）。'
      : '「兩個餸」：必須正好 2 道菜 —— 第 1 道係肉類或魚類主菜（main1），第 2 道係一碟蔬菜（veg）。';

  const systemPrompt = `你係一位專為香港家庭同入廚新手設計晚餐嘅家常菜廚師。你嘅食譜必須地道、實際、易跟、時間準確，並用自然香港繁體中文書寫。`;

  const userPrompt = `請根據以下資料設計今晚 ${servingsTextZh} 家常餐單及完整食譜，嚴格輸出合法 JSON：

【目標份量】
${servingsTextZh}（所有食材重量、調味料份量、湯水量及鍋具／分批煎炒提示都要準確配合 ${servingsTextZh}！）

【飲食偏好】
${dietaryText}

【屋企已有食材】
${ingredients.length ? ingredients.map((i) => `- ${i.name}${i.quantity ? `（${i.quantity}）` : ''}`).join('\n') : '（未提供任何食材）'}

【廚房常備品（有貨）】
${inStockPantry.length ? inStockPantry.join('、') : '（無）'}

【廚房常備品（已標記用完 — 不可當作有貨！）】
${outOfStockPantry.length ? outOfStockPantry.join('、') : '（無）'}

【餐單規格】
${mealRule}

【每道菜偏好】
${dishSpecs.map((d, idx) => `${idx + 1}. slot="${d.slot}"（${d.slotLabel}）：菜系="${d.cuisine}"，辣度="${d.spicy ? '辣' : '唔辣'}"`).join('\n')}

【新手全餐總時間上限】
${timeBudget} 分鐘（由備料、醃製、等候、烹煮到全餐上枱，總耗時 estimatedTotalMinutes 必須 <= ${timeBudget} 分鐘！若係 30 分鐘，湯水必須係快手滾湯，醃製時間不可超過 5-8 分鐘並須與其他步驟並行）。

請嚴格遵守以下規則：
1. 優先使用「屋企已有食材」同「有貨常備品」。
2. 若屋企食材或常備品不足以完成選定餐單（例如某款主菜欠肉／魚、無菜、無湯料，或者某道菜需要已標記「用完」嘅常備品如豉油／油／鹽）：
   - 必須將 shortageDetected 設為 true。
   - 在 shoppingList 清楚列出每一樣需要補買嘅食材／調味料、份量同原因。
   - 在 alternatives 提供最少 1-2 個只用手頭現有材料做到嘅實用替代方案。
3. 每道菜必須配合選定份量（servingsLabel: "${servingsTextZh}"）。
4. **精簡字數規則（極重要！）**：
   - 每道菜只用 3–4 個步驟，每步 instruction 必須精準簡潔（<= 24 中文字），用動作動詞＋精確切法／火候／時間，零廢話！
   - donenessCue 必須 <= 10 中文字（例如「皮金黃脆」「魚肉全白易散」）。
   - summary 一句 <= 14 中文字。
   - ingredients：每項列明 name、amount、source（"home"、"pantry"、"buy"）。
   - steps：每步包含 stepNumber、instruction、heat、duration、donenessCue、anim（"cut"|"mix"|"sear"|"stirfry"|"fry"|"simmer"|"boil"|"steam"|"bake"|"glaze"|"plate"）。
5. cookingOrder（全餐次序）：每段 detail <= 28 中文字，確保總時間 <= ${timeBudget} 分鐘。

請回傳以下 JSON 結構：
{
  "menuTitle": "今晚餐單標題",
  "summary": "一句簡短總結（<=22字）",
  "mealType": "${mealType}",
  "timeBudget": ${timeBudget},
  "estimatedTotalMinutes": 28,
  "servings": "${servings}",
  "servingsLabel": "${servingsTextZh}",
  "shortageDetected": false,
  "shoppingList": [
    { "item": "食材或常備品名稱", "amount": "建議份量", "reason": "簡短原因" }
  ],
  "alternatives": [
    { "title": "替代方案標題", "description": "一句免買餸替代做法" }
  ],
  "cookingOrder": [
    { "timeRange": "0–6 分鐘", "title": "階段標題", "detail": "精簡步驟" }
  ],
  "dishes": [
    {
      "id": "main1",
      "slot": "main1",
      "slotLabel": "主菜一",
      "name": "菜名（<=10字）",
      "cuisine": "實際菜系",
      "spicy": false,
      "servingsLabel": "${servingsTextZh}",
      "totalMinutes": 15,
      "marinateOrWaitMinutes": 5,
      "summary": "一句風味簡介（<=14字）",
      "ingredients": [
        { "name": "雞髀肉", "amount": "250 克", "source": "home" }
      ],
      "prep": [
        "雞切 3 厘米件，印乾"
      ],
      "steps": [
        {
          "stepNumber": 1,
          "instruction": "皮向下中火煎 6 分鐘，翻面 3 分鐘",
          "heat": "中火",
          "duration": "9 分鐘",
          "donenessCue": "皮金黃，肉汁清澈",
          "anim": "sear"
        }
      ],
      "donenessSummary": "肉汁清澈無血絲"
    }
  ]
}`;

  const parsed =
    status.provider === 'gemini'
      ? await callGeminiJson({
          prompt: `${systemPrompt}\n\n${userPrompt}`,
          temperature: 0.45,
          env,
        })
      : await callOpenAIJson({
          systemPrompt,
          userPrompt,
          temperature: 0.45,
          env,
        });

  const expectedCount = mealType === '3_1' ? 4 : 2;
  if (!parsed || !Array.isArray(parsed.dishes) || parsed.dishes.length !== expectedCount) {
    throw new Error('AI returned unexpected dish count');
  }

  const { inferStepAnim, resolveDishPhotoUrl } = await import('./recipes/matcher.mjs');

  return {
    ...parsed,
    dishes: parsed.dishes.map((d) => ({
      ...d,
      photoUrl: resolveDishPhotoUrl({
        photoUrl: d.photoUrl,
        cuisine: d.cuisine,
        slot: d.slot,
        name: d.name,
      }),
      steps: Array.isArray(d.steps)
        ? d.steps.map((s) => ({
            ...s,
            anim: s.anim || inferStepAnim(s.instruction, s.heat),
          }))
        : [],
    })),
    estimatedTotalMinutes: Math.min(Number(parsed.estimatedTotalMinutes) || timeBudget, timeBudget),
    mode: 'live',
    provider: status.provider,
    model: status.model,
    language: 'zh-HK',
  };
}

/**
 * Real LLM translation for a generated menu into zh-HK, en, id, or tl.
 */
export async function translateMenuWithAI(menu, targetLang, env) {
  const status = getProviderStatus(env);
  if (!status.aiConfigured) {
    return null;
  }

  const targetMeta = LANG_META[targetLang];
  if (!targetMeta) {
    throw new Error(`Unsupported language: ${targetLang}`);
  }

  const systemPrompt = `You are a culinary translator specializing in Hong Kong home cooking for families and domestic helpers. Translate ALL text fields into ${targetMeta.label}. ${targetMeta.guidance}`;

  const userPrompt = `Translate the following recipe menu JSON completely into ${targetMeta.label}.
Keep the EXACT same JSON structure and keys.
Do NOT change numeric values, "id", "slot", "mealType", "source" ("home"|"pantry"|"buy"), "spicy", "mode", "provider", or "model".
Set "language" to "${targetLang}".
Translate EVERY human-readable field thoroughly: menuTitle, summary, shoppingList (item, amount, reason), alternatives (title, description), cookingOrder (timeRange, title, detail), and for every dish: slotLabel, name, cuisine, servingsLabel, summary, ingredients (name, amount), prep, steps (instruction, heat, duration, donenessCue), and donenessSummary.

Input JSON:
${JSON.stringify(menu)}`;

  const parsed =
    status.provider === 'gemini'
      ? await callGeminiJson({
          prompt: `${systemPrompt}\n\n${userPrompt}`,
          temperature: 0.2,
          env,
        })
      : await callOpenAIJson({
          systemPrompt,
          userPrompt,
          temperature: 0.2,
          env,
        });

  return {
    ...parsed,
    language: targetLang,
    mode: menu.mode || 'live',
    provider: status.provider,
    model: status.model,
  };
}
