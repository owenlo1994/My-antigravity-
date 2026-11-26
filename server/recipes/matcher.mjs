/**
 * Smart recipe matching, photo mapping, 3D animation inference,
 * and concise parallel cooking timeline builder for the v3 curated catalog.
 */
import {
  ALL_CURATED_RECIPES,
  RECIPES_BY_ID,
  localizeCuratedRecipe,
  matchIngredientKeys,
} from './index.mjs';
import { ING, STAPLE_KEYS } from './ingredients.mjs';

const VALID_CUISINES = ['廣東菜', '日本菜', '東南亞菜', '意大利菜', '美國菜', '其他西餐'];

const PHOTO_BY_CUISINE_SLOT = {
  廣東菜: { mainA: 'yue_main_a', mainB: 'yue_main_b', veg: 'yue_veg', soup: 'yue_soup' },
  日本菜: { mainA: 'jp_main_a', mainB: 'jp_main_b', veg: 'jp_veg', soup: 'jp_soup' },
  東南亞菜: { mainA: 'sea_main_a', mainB: 'sea_main_b', veg: 'sea_veg', soup: 'sea_soup' },
  意大利菜: { mainA: 'it_main_a', mainB: 'it_main_b', veg: 'it_veg', soup: 'it_soup' },
  美國菜: { mainA: 'us_main_a', mainB: 'us_main_b', veg: 'us_veg', soup: 'it_soup' },
  其他西餐: { mainA: 'us_main_a', mainB: 'us_main_b', veg: 'it_veg', soup: 'it_soup' },
};

/**
 * Pick a real dish photo path for any dish (curated, classic, or AI-generated).
 */
export function resolveDishPhotoUrl({ photoUrl, cuisine = '廣東菜', slot = 'main', name = '', proteinGroup = '' } = {}) {
  if (photoUrl && photoUrl.startsWith('./images/dishes/')) return photoUrl;
  const map = PHOTO_BY_CUISINE_SLOT[cuisine] || PHOTO_BY_CUISINE_SLOT['廣東菜'];
  if (slot === 'veg') return `./images/dishes/${map.veg}.webp`;
  if (slot === 'soup') return `./images/dishes/${map.soup}.webp`;
  const lower = String(name || '').toLowerCase();
  const isLightOrSeafood =
    ['fish', 'seafood', 'egg_tofu'].includes(proteinGroup) ||
    /魚|蝦|蟹|蜆|蒸|蛋|豆腐|fish|salmon|shrimp|prawn|steam|karaage|fry|炸/.test(lower);
  return `./images/dishes/${isLightOrSeafood ? map.mainB : map.mainA}.webp`;
}

/**
 * Infer a 3D dots-and-lines animation mode for any recipe step (classic or AI fallback).
 */
export function inferStepAnim(instruction = '', heat = '') {
  const s = String(instruction || '').toLowerCase();
  if (/切|印乾|洗|剝|拍|削|slice|cut|dice|chop|trim|pat dry/.test(s)) return 'cut';
  if (/醃|拌|打散|攪|撈勻|marinate|mix|beat|whisk|toss|coat/.test(s)) return 'mix';
  if (/蒸|steam/.test(s)) return 'steam';
  if (/收汁|淋|埋芡|塗|掃|glaze|reduce|drizzle|thicken|brush/.test(s)) return 'glaze';
  if (/炸|半煎炸|deep-fry|shallow-fry|\bfry\b/.test(s)) return 'fry';
  if (/焯|灼|飛水|烚|blanch|boil/.test(s)) return 'boil';
  if (/煲|燜|炆|燉|煮|simmer|braise|stew|poach/.test(s)) return 'simmer';
  if (/焗|烤|bake|roast|oven/.test(s) || /焗爐|oven/i.test(heat)) return 'bake';
  if (/炒|爆香|兜|stir-fry|sauté|saute/.test(s)) return 'stirfry';
  if (/煎|sear|pan-fry|brown/.test(s)) return 'sear';
  if (/上碟|撒|盛|靜置|plate|serve|garnish|rest/.test(s)) return 'plate';
  return 'stirfry';
}

/**
 * Extract sets of normalized ingredient keys from user's home ingredients & pantry.
 */
export function buildUserKeySets(rawIngredients = [], pantry = []) {
  const homeKeys = new Set();
  for (const item of rawIngredients) {
    const keys = matchIngredientKeys(item?.name || '');
    for (const k of keys) homeKeys.add(k);
  }
  const inStockPantryKeys = new Set();
  const outOfStockPantryKeys = new Set();
  for (const p of pantry) {
    const keys = matchIngredientKeys(p?.name || '');
    for (const k of keys) {
      if (p.inStock) inStockPantryKeys.add(k);
      else outOfStockPantryKeys.add(k);
    }
  }
  // If pantry list wasn't provided at all, default the 8 staples as in stock
  if (!pantry.length) {
    for (const k of STAPLE_KEYS) inStockPantryKeys.add(k);
  }
  return { homeKeys, inStockPantryKeys, outOfStockPantryKeys };
}

const PORK_KEYS = new Set([
  'pork_collar', 'pork_belly', 'pork_ribs', 'pork_mince', 'pork_chop',
  'lean_pork', 'pork_tenderloin', 'pork_bone', 'bacon', 'ham', 'sausage',
  'chinese_sausage', 'pancetta',
]);
const BEEF_KEYS = new Set([
  'beef_slice', 'beef_steak', 'beef_brisket', 'beef_mince', 'beef_shank',
  'beef_shortrib', 'beef_tenderloin', 'beef_stock',
]);

function matchesDietaryHard(recipe, dietarySet) {
  if (dietarySet.has('no_pork')) {
    if (recipe.g === 'pork' || recipe.ing.some(([k]) => PORK_KEYS.has(k))) return false;
  }
  if (dietarySet.has('no_beef')) {
    if (recipe.g === 'beef' || recipe.ing.some(([k]) => BEEF_KEYS.has(k))) return false;
  }
  if (dietarySet.has('kid_friendly') && recipe.spicy) {
    return false;
  }
  return true;
}

/**
 * Select the highest-scoring curated recipe for a single menu slot.
 */
export function pickBestCuratedRecipe({
  slot = 'main',
  requestedCuisine = '由食材決定',
  spicy = false,
  timeBudget = 30,
  preferredProteinGroup = null,
  excludeIds = new Set(),
  excludeProteinGroups = new Set(),
  homeKeys = new Set(),
  inStockPantryKeys = new Set(),
  outOfStockPantryKeys = new Set(),
  forcedRecipeId = null,
  dietary = [],
} = {}) {
  if (forcedRecipeId && RECIPES_BY_ID.has(forcedRecipeId)) {
    return RECIPES_BY_ID.get(forcedRecipeId);
  }

  const dietarySet = new Set(Array.isArray(dietary) ? dietary : []);
  const effectiveSpicy = dietarySet.has('kid_friendly') ? false : Boolean(spicy);
  const targetSlot = slot === 'main1' || slot === 'main2' || slot === 'main' ? 'main' : slot;
  const strictCuisine = VALID_CUISINES.includes(requestedCuisine) ? requestedCuisine : null;

  let pool = ALL_CURATED_RECIPES.filter(
    (r) => r.slot === targetSlot && !excludeIds.has(r.id) && matchesDietaryHard(r, dietarySet)
  );
  if (!pool.length) {
    pool = ALL_CURATED_RECIPES.filter((r) => r.slot === targetSlot && matchesDietaryHard(r, dietarySet));
  }
  if (!pool.length) {
    pool = ALL_CURATED_RECIPES.filter((r) => r.slot === targetSlot);
  }

  let best = null;
  let bestScore = -Infinity;

  for (const recipe of pool) {
    let score = 0;

    // 1. Cuisine alignment (strongest priority when user chose a specific cuisine)
    if (strictCuisine) {
      score += recipe.cuisine === strictCuisine ? 120 : -60;
    }

    // 2. Distinct protein group enforcement for main1 vs main2
    if (targetSlot === 'main' && recipe.g && excludeProteinGroups.has(recipe.g)) {
      score -= 140;
    }

    // 3. Preferred protein group from user's home ingredients
    if (targetSlot === 'main' && preferredProteinGroup) {
      if (recipe.g === preferredProteinGroup) score += 55;
      else if (recipe.g === 'egg_tofu') score -= 12;
    }

    // 4. Time budget adherence
    if (recipe.min <= timeBudget) {
      score += 45;
      if (timeBudget >= 120 && recipe.min >= 40) score += 12;
      if (timeBudget <= 30 && recipe.min <= 22) score += 8;
    } else {
      score -= 70 + (recipe.min - timeBudget);
    }

    // 5. Spiciness match
    if (effectiveSpicy) {
      score += recipe.spicy ? 38 : -15;
    } else {
      score += !recipe.spicy ? 22 : -30;
    }

    // 5b. Dietary soft boosts
    if (dietarySet.has('light')) {
      const hasFry = recipe.steps.some((s) => s.a === 'fry');
      const hasSteamOrBoil = recipe.steps.some((s) => s.a === 'steam' || s.a === 'boil');
      const heavyFat = recipe.ing.some(([k, v]) => (k === 'oil' && v >= 4) || k === 'cream' || k === 'coconut_milk');
      if (hasSteamOrBoil) score += 26;
      if (hasFry || heavyFat) score -= 32;
    }
    if (dietarySet.has('high_protein')) {
      if (['chicken', 'fish', 'seafood', 'beef', 'egg_tofu'].includes(recipe.g)) score += 24;
    }
    if (dietarySet.has('kid_friendly')) {
      if (!recipe.spicy) score += 20;
      if (['chicken', 'egg_tofu', 'fish'].includes(recipe.g)) score += 10;
    }

    // 6. Home ingredient & pantry overlap
    let homeHits = 0;
    let missingMajor = 0;
    for (const [k] of recipe.ing) {
      if (k === 'water') continue;
      if (homeKeys.has(k)) {
        homeHits += 1;
        score += ING[k]?.c === 'p' ? 28 : 16;
      } else if (outOfStockPantryKeys.has(k)) {
        score -= 10;
      } else if (inStockPantryKeys.has(k)) {
        score += 3;
      } else if (ING[k]?.c === 'p' || ING[k]?.c === 'v') {
        missingMajor += 1;
        score -= 4;
      }
    }
    if (homeHits > 0) score += 10;
    if (missingMajor === 0) score += 12;

    if (score > bestScore) {
      bestScore = score;
      best = recipe;
    }
  }

  return best;
}

/**
 * Find replacement recipes for the 「換一道菜」 swap button on Step 3.
 */
export function getSwapRecipeForSlot({
  slot = 'main1',
  cuisine = '由食材決定',
  spicy = false,
  timeBudget = 30,
  excludeIds = [],
  excludeProteinGroups = [],
  ingredients = [],
  pantry = [],
  servings = '2',
  dietary = [],
} = {}) {
  const { homeKeys, inStockPantryKeys, outOfStockPantryKeys } = buildUserKeySets(ingredients, pantry);
  const picked = pickBestCuratedRecipe({
    slot,
    requestedCuisine: cuisine,
    spicy,
    timeBudget,
    excludeIds: new Set(excludeIds),
    excludeProteinGroups: new Set(excludeProteinGroups),
    homeKeys,
    inStockPantryKeys,
    outOfStockPantryKeys,
    dietary,
  });
  if (!picked) return null;

  const localized = {};
  for (const lang of ['zh-HK', 'en', 'id', 'tl']) {
    localized[lang] = localizeCuratedRecipe(picked, {
      lang,
      servings,
      slotOverride: slot,
      homeKeys,
      inStockPantryKeys,
    });
  }
  return { recipe: picked, localized };
}

/**
 * Concise, word-limited parallel cooking timeline matching the selected dishes.
 */
export function buildCompactCookingOrder({ mealType, timeBudget, dishes, riceInStock }) {
  const dishMin = dishes.map((d) => d.totalMinutes || 20);
  const maxDish = Math.max(...dishMin, 15);
  const estimated = Math.min(timeBudget, Math.max(15, Math.min(maxDish + (mealType === '3_1' ? 8 : 5), timeBudget)));

  const riceTip = riceInStock
    ? {
        'zh-HK': '先洗米煲飯。',
        en: 'Start rice cooker first. ',
        id: 'Nyalakan rice cooker dulu. ',
        tl: 'Magsaing muna. ',
      }
    : { 'zh-HK': '', en: '', id: '', tl: '' };

  if (mealType === '2_0') {
    const [main, veg] = dishes;
    const t1 = Math.min(6, Math.max(4, Math.round(estimated * 0.25)));
    const t2 = Math.max(t1 + 6, estimated - 5);
    return {
      estimatedTotalMinutes: estimated,
      order: [
        {
          timeRange: { 'zh-HK': `0–${t1} 分鐘`, en: `0–${t1} min`, id: `0–${t1} mnt`, tl: `0–${t1} min` },
          title: { 'zh-HK': '備料醃味', en: 'Prep & season', id: 'Persiapan & marinasi', tl: 'Paghahanda' },
          detail: {
            'zh-HK': `${riceTip['zh-HK']}先切醃「${main.name['zh-HK']}」，再洗切「${veg.name['zh-HK']}」。`,
            en: `${riceTip.en}Cut & season ${main.name.en}; wash & cut ${veg.name.en}.`,
            id: `${riceTip.id}Potong & marinasi ${main.name.id}; siapkan ${veg.name.id}.`,
            tl: `${riceTip.tl}Hiwain at timplahan ang ${main.name.tl}; ihanda ang ${veg.name.tl}.`,
          },
        },
        {
          timeRange: { 'zh-HK': `${t1}–${t2} 分鐘`, en: `${t1}–${t2} min`, id: `${t1}–${t2} mnt`, tl: `${t1}–${t2} min` },
          title: { 'zh-HK': '烹煮主菜', en: 'Cook main dish', id: 'Masak lauk utama', tl: 'Lutuin ang ulam' },
          detail: {
            'zh-HK': `完成「${main.name['zh-HK']}」上碟保溫。`,
            en: `Cook ${main.name.en} and plate warm.`,
            id: `Masak ${main.name.id} lalu sajikan hangat.`,
            tl: `Lutuin ang ${main.name.tl} at ihain nang mainit.`,
          },
        },
        {
          timeRange: { 'zh-HK': `${t2}–${estimated} 分鐘`, en: `${t2}–${estimated} min`, id: `${t2}–${estimated} mnt`, tl: `${t2}–${estimated} min` },
          title: { 'zh-HK': '快煮青菜上枱', en: 'Cook veg & serve', id: 'Masak sayur & sajikan', tl: 'Lutuin ang gulay' },
          detail: {
            'zh-HK': `最後快煮「${veg.name['zh-HK']}」，保持翠綠即開飯。`,
            en: `Finish ${veg.name.en} last for crisp greens; serve together.`,
            id: `Masak ${veg.name.id} terakhir agar tetap renyah; sajikan.`,
            tl: `Huling lutuin ang ${veg.name.tl} para malutong; ihain sabay.`,
          },
        },
      ],
    };
  }

  // 3_1 三餸一湯
  const [main1, main2, veg, soup] = dishes;
  const t1 = Math.min(8, Math.max(5, Math.round(estimated * 0.2)));
  const t2 = Math.round(estimated * 0.55);
  const t3 = Math.max(t2 + 5, estimated - 5);

  return {
    estimatedTotalMinutes: estimated,
    order: [
      {
        timeRange: { 'zh-HK': `0–${t1} 分鐘`, en: `0–${t1} min`, id: `0–${t1} mnt`, tl: `0–${t1} min` },
        title: { 'zh-HK': '一次過備齊料', en: 'Batch prep all', id: 'Siapkan semua bahan', tl: 'Ihanda lahat' },
        detail: {
          'zh-HK': `${riceTip['zh-HK']}先醃「${main1.name['zh-HK']}」，再切湯料、「${main2.name['zh-HK']}」及「${veg.name['zh-HK']}」。`,
          en: `${riceTip.en}Season ${main1.name.en} first; prep soup, ${main2.name.en}, and ${veg.name.en}.`,
          id: `${riceTip.id}Marinasi ${main1.name.id} dulu; potong bahan sup, ${main2.name.id}, ${veg.name.id}.`,
          tl: `${riceTip.tl}Ibabad muna ang ${main1.name.tl}; ihanda ang sabaw, ${main2.name.tl}, at ${veg.name.tl}.`,
        },
      },
      {
        timeRange: { 'zh-HK': `${t1}–${t2} 分鐘`, en: `${t1}–${t2} min`, id: `${t1}–${t2} mnt`, tl: `${t1}–${t2} min` },
        title: { 'zh-HK': '雙爐：煲湯＋主菜一', en: 'Dual: Soup + Main 1', id: '2 kompor: Sup + Lauk 1', tl: 'Sabay: Sabaw + Ulam 1' },
        detail: {
          'zh-HK': `爐 A 滾「${soup.name['zh-HK']}」；爐 B 同時煮「${main1.name['zh-HK']}」上碟。`,
          en: `Burner A: simmer ${soup.name.en}. Burner B: cook ${main1.name.en} and plate.`,
          id: `Kompor A: masak ${soup.name.id}. Kompor B: masak ${main1.name.id}.`,
          tl: `Kalan A: pakuluan ang ${soup.name.tl}. Kalan B: lutuin ang ${main1.name.tl}.`,
        },
      },
      {
        timeRange: { 'zh-HK': `${t2}–${t3} 分鐘`, en: `${t2}–${t3} min`, id: `${t2}–${t3} mnt`, tl: `${t2}–${t3} min` },
        title: { 'zh-HK': '煮主菜二＋湯調味', en: 'Main 2 + finish soup', id: 'Lauk 2 + selesaikan sup', tl: 'Ulam 2 + tapusin ang sabaw' },
        detail: {
          'zh-HK': `完成「${main2.name['zh-HK']}」上碟；「${soup.name['zh-HK']}」調味加蓋保溫。`,
          en: `Cook ${main2.name.en} and plate; season ${soup.name.en} and cover warm.`,
          id: `Masak ${main2.name.id}; bumbui ${soup.name.id} lalu tutup hangat.`,
          tl: `Lutuin ang ${main2.name.tl}; timplahan at takpan ang ${soup.name.tl}.`,
        },
      },
      {
        timeRange: { 'zh-HK': `${t3}–${estimated} 分鐘`, en: `${t3}–${estimated} min`, id: `${t3}–${estimated} mnt`, tl: `${t3}–${estimated} min` },
        title: { 'zh-HK': '快煮青菜齊開飯', en: 'Cook greens & serve', id: 'Masak sayur & sajikan', tl: 'Gulay at ihain lahat' },
        detail: {
          'zh-HK': `最後快煮「${veg.name['zh-HK']}」，三餸一湯熱辣辣上枱！`,
          en: `Finish ${veg.name.en} last — serve all 4 dishes hot!`,
          id: `Masak ${veg.name.id} terakhir — sajikan 4 hidangan hangat!`,
          tl: `Huling lutuin ang ${veg.name.tl} — ihain ang lahat nang mainit!`,
        },
      },
    ],
  };
}
