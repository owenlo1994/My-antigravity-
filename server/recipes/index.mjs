/**
 * Unified Curated Recipe Catalog Index (v3)
 * Aggregates all 6 cuisines (>= 9 distinct recipes each, 64 total),
 * enriches each recipe with photo paths, multilingual formatting, servings scaling,
 * and ingredient/pantry matching helpers.
 */
import { ING, STAPLE_KEYS, UNITS } from './ingredients.mjs';
import { recipes as cantonese } from './cantonese.mjs';
import { recipes as japanese } from './japanese.mjs';
import { recipes as southeastAsian } from './southeastAsian.mjs';
import { recipes as italian } from './italian.mjs';
import { recipes as american } from './american.mjs';
import { recipes as western } from './western.mjs';

const LANG_INDEX = { 'zh-HK': 0, en: 1, id: 2, tl: 3 };

export const CUISINE_CATALOG_GROUPS = [
  { key: '廣東菜', slug: 'cantonese', recipes: cantonese },
  { key: '日本菜', slug: 'japanese', recipes: japanese },
  { key: '東南亞菜', slug: 'southeastAsian', recipes: southeastAsian },
  { key: '意大利菜', slug: 'italian', recipes: italian },
  { key: '美國菜', slug: 'american', recipes: american },
  { key: '其他西餐', slug: 'western', recipes: western },
];

export const ALL_CURATED_RECIPES = CUISINE_CATALOG_GROUPS.flatMap((group) =>
  group.recipes.map((recipe) => ({
    ...recipe,
    cuisine: group.key,
    photoUrl: `./images/dishes/${recipe.photo}.webp`,
  }))
);

export const RECIPES_BY_ID = new Map(ALL_CURATED_RECIPES.map((r) => [r.id, r]));

export const CUISINE_COUNTS = Object.fromEntries(
  CUISINE_CATALOG_GROUPS.map((g) => [g.key, g.recipes.length])
);

const HEAT_SHORT = {
  off: ['熄火', 'No heat', 'Tanpa api', 'Walang apoy'],
  low: ['細火', 'Low', 'Api kecil', 'Mahina'],
  medLow: ['中細火', 'Med-low', 'Sedang-kecil', 'Katamtaman-mahina'],
  med: ['中火', 'Medium', 'Api sedang', 'Katamtaman'],
  medHigh: ['中大火', 'Med-high', 'Sedang-besar', 'Katamtaman-malakas'],
  high: ['大火', 'High', 'Api besar', 'Malakas'],
  oven: ['焗爐', 'Oven', 'Oven', 'Oven'],
};

const MIN_UNIT = ['分鐘', 'min', 'mnt', 'min'];

const SERVINGS_SCALES = {
  '1': { scale: 0.55, labels: ['1 人份', '1 serving', '1 porsi', 'Para sa 1 tao'] },
  '2': { scale: 1, labels: ['2 人份', '2 servings', '2 porsi', 'Para sa 2 tao'] },
  '3-4': { scale: 1.75, labels: ['3–4 人份', '3–4 servings', '3–4 porsi', 'Para sa 3–4 tao'] },
  '5-7': { scale: 2.75, labels: ['5–7 人份', '5–7 servings', '5–7 porsi', 'Para sa 5–7 tao'] },
};

const CUISINE_I18N = {
  廣東菜: ['廣東菜', 'Cantonese', 'Kanton', 'Cantonese'],
  日本菜: ['日本菜', 'Japanese', 'Jepang', 'Japanese'],
  東南亞菜: ['東南亞菜', 'SE Asian', 'Asia Tenggara', 'SE Asian'],
  意大利菜: ['意大利菜', 'Italian', 'Italia', 'Italian'],
  美國菜: ['美國菜', 'American', 'Amerika', 'American'],
  其他西餐: ['其他西餐', 'Western', 'Barat', 'Western'],
};

const SLOT_I18N = {
  main: ['主菜', 'Main', 'Lauk Utama', 'Ulam'],
  main1: ['主菜一', 'Main 1', 'Lauk 1', 'Ulam 1'],
  main2: ['主菜二', 'Main 2', 'Lauk 2', 'Ulam 2'],
  veg: ['蔬菜', 'Veg', 'Sayur', 'Gulay'],
  soup: ['湯水', 'Soup', 'Sup', 'Sabaw'],
};

/**
 * Format scaled amount cleanly for kitchen measurements.
 */
export function formatIngredientAmount(ingKey, baseAmount, scale = 1, lang = 'zh-HK') {
  const idx = LANG_INDEX[lang] ?? 0;
  const meta = ING[ingKey];
  if (!meta) return String(baseAmount);
  const uKey = meta.u;
  if (uKey === 'pinch') {
    return UNITS.pinch[idx];
  }
  const scaled = baseAmount * scale;
  let num;
  if (uKey === 'g') {
    num = scaled >= 40 ? Math.round(scaled / 10) * 10 : Math.max(5, Math.round(scaled / 5) * 5);
  } else if (uKey === 'ml') {
    num = scaled >= 100 ? Math.round(scaled / 50) * 50 : Math.max(15, Math.round(scaled / 10) * 10);
  } else if (uKey === 'tbsp' || uKey === 'tsp') {
    num = Math.max(0.5, Math.round(scaled * 2) / 2);
  } else {
    num = scaled < 1 ? Math.max(0.5, Math.round(scaled * 2) / 2) : Math.max(1, Math.round(scaled));
  }
  const unitLabel = idx === 0 && meta.zu ? meta.zu : (UNITS[uKey]?.[idx] ?? uKey);
  if (idx === 0) return `${num} ${unitLabel}`;
  if (uKey === 'g' || uKey === 'ml') return `${num}${unitLabel}`;
  return `${num} ${unitLabel}`;
}

/**
 * Match a raw user ingredient name (zh or en) to ingredient keys in ING.
 */
export function matchIngredientKeys(rawName) {
  const s = String(rawName || '').trim().toLowerCase();
  if (!s) return [];
  const exact = [];
  const partial = [];
  for (const meta of Object.values(ING)) {
    const terms = [...meta.n, ...(meta.a || [])].map((t) => t.toLowerCase());
    if (terms.includes(s)) {
      exact.push(meta.key);
    } else if (terms.some((t) => t.length >= 2 && (s.includes(t) || t.includes(s)))) {
      partial.push(meta.key);
    }
  }
  return exact.length ? exact : partial;
}

/**
 * Resolve source ('home' | 'pantry' | 'buy') for a recipe ingredient given user home items and pantry.
 */
export function resolveIngredientSource(ingKey, homeKeys, inStockPantryKeys) {
  if (ingKey === 'water') return 'pantry';
  if (homeKeys.has(ingKey)) return 'home';
  if (inStockPantryKeys.has(ingKey)) return 'pantry';
  const meta = ING[ingKey];
  if (meta?.c === 's' && !STAPLE_KEYS.includes(ingKey)) {
    // Secondary pantry seasoning: mark buy if not explicitly in stock
    return 'buy';
  }
  return 'buy';
}

/**
 * Convert a curated recipe into the app's localized DishRecipe object.
 */
export function localizeCuratedRecipe(
  recipe,
  {
    lang = 'zh-HK',
    servings = '2',
    slotOverride = null,
    homeKeys = new Set(),
    inStockPantryKeys = new Set(STAPLE_KEYS),
  } = {}
) {
  const idx = LANG_INDEX[lang] ?? 0;
  const sMeta = SERVINGS_SCALES[String(servings)] || SERVINGS_SCALES['2'];
  const slot = slotOverride || recipe.slot;
  const stepSum = recipe.steps.reduce((acc, s) => acc + s.m, 0);
  const waitMin = Math.max(0, recipe.min - stepSum);
  const lastCue = recipe.steps[recipe.steps.length - 1]?.c?.[idx] || '';

  return {
    id: recipe.id,
    slot,
    slotLabel: (SLOT_I18N[slot] || SLOT_I18N.main)[idx],
    name: recipe.name[idx],
    cuisine: (CUISINE_I18N[recipe.cuisine] || CUISINE_I18N['廣東菜'])[idx],
    cuisineKey: recipe.cuisine,
    spicy: recipe.spicy,
    servingsLabel: sMeta.labels[idx],
    totalMinutes: recipe.min,
    marinateOrWaitMinutes: waitMin,
    summary: recipe.tag[idx],
    photoUrl: recipe.photoUrl,
    proteinGroup: recipe.g || null,
    ingredients: recipe.ing.map(([k, amt]) => ({
      key: k,
      name: ING[k]?.n?.[idx] || k,
      amount: formatIngredientAmount(k, amt, sMeta.scale, lang),
      source: resolveIngredientSource(k, homeKeys, inStockPantryKeys),
    })),
    prep: recipe.steps
      .filter((s) => s.a === 'cut' || s.a === 'mix')
      .slice(0, 1)
      .map((s) => s.t[idx]),
    steps: recipe.steps.map((s, i) => ({
      stepNumber: i + 1,
      instruction: s.t[idx],
      heat: (HEAT_SHORT[s.h] || HEAT_SHORT.med)[idx],
      duration: `${s.m} ${MIN_UNIT[idx]}`,
      durationMinutes: s.m,
      donenessCue: s.c[idx],
      anim: s.a,
    })),
    donenessSummary: lastCue,
  };
}

/**
 * Return browsable recipe catalog filtered by cuisine/slot/spicy/query.
 */
export function queryRecipeCatalog({
  cuisine = 'all',
  slot = 'all',
  spicy = 'all',
  q = '',
  lang = 'zh-HK',
  servings = '2',
} = {}) {
  const query = String(q || '').trim().toLowerCase();
  const filtered = ALL_CURATED_RECIPES.filter((r) => {
    if (cuisine && cuisine !== 'all' && r.cuisine !== cuisine) return false;
    if (slot && slot !== 'all' && r.slot !== slot) return false;
    if (spicy === 'spicy' && !r.spicy) return false;
    if (spicy === 'mild' && r.spicy) return false;
    if (query) {
      const hay = [
        ...r.name,
        ...r.tag,
        r.cuisine,
        ...r.ing.flatMap(([k]) => ING[k]?.n || []),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  return {
    total: ALL_CURATED_RECIPES.length,
    counts: CUISINE_COUNTS,
    cuisines: CUISINE_CATALOG_GROUPS.map((g) => ({
      key: g.key,
      label: CUISINE_I18N[g.key][LANG_INDEX[lang] ?? 0],
      count: g.recipes.length,
    })),
    recipes: filtered.map((r) => localizeCuratedRecipe(r, { lang, servings })),
  };
}
