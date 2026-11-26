import {
  generateDemoMenuPlan,
  getSwapRecipeForSlot,
  queryRecipeCatalog,
  recognizeIngredientsDemo,
} from '../../server/culinaryEngine.mjs';
import type {
  AiStatus,
  DietaryOption,
  DishRecipe,
  DishSpec,
  GenerateMenuResponse,
  IngredientItem,
  MealType,
  MenuPlan,
  PantryItem,
  RecipeCatalogResponse,
  RecipeLanguage,
  ServingsOption,
  TimeBudget,
  VisionResponse,
} from '../types';

const STATIC_DEMO_STATUS: AiStatus = {
  aiConfigured: false,
  provider: 'demo',
  model: 'hk-culinary-v4',
  visionAvailable: false,
  recipeAiAvailable: false,
  translationAiAvailable: false,
  envVarsSupported: ['GEMINI_API_KEY', 'OPENAI_API_KEY'],
};

async function tryFetchJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, init);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return null;
    }
    const data = await res.json();
    if (!res.ok) {
      throw new Error((data as { error?: string }).error || `請求失敗 (HTTP ${res.status})`);
    }
    return data as T;
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('請求失敗')) {
      throw err;
    }
    return null;
  }
}

export async function fetchAiStatus(): Promise<AiStatus> {
  const remote = await tryFetchJson<AiStatus>('./api/status');
  if (remote) return remote;
  const rootRemote = await tryFetchJson<AiStatus>('/api/status');
  return rootRemote || STATIC_DEMO_STATUS;
}

export async function recognizeIngredientsApi(payload: {
  imageBase64: string;
  mimeType: string;
  fileName: string;
}): Promise<VisionResponse> {
  const remote = await tryFetchJson<VisionResponse>('/api/vision/recognize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (remote) return remote;

  // Automatic fallback for static hosting (e.g. GitHub Pages)
  return recognizeIngredientsDemo({ fileName: payload.fileName });
}

export async function generateMenuApi(payload: {
  ingredients: IngredientItem[];
  pantry: PantryItem[];
  mealType: MealType;
  dishSpecs: DishSpec[];
  timeBudget: TimeBudget;
  servings: ServingsOption;
  excludeIds?: string[];
  slotRecipeIds?: Record<string, string>;
  dietary?: DietaryOption[];
}): Promise<GenerateMenuResponse> {
  const remote = await tryFetchJson<GenerateMenuResponse>('/api/menu/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (remote) return remote;

  // Automatic fallback for static hosting (e.g. GitHub Pages)
  return generateDemoMenuPlan(payload);
}

export async function translateMenuApi(payload: {
  menu: MenuPlan;
  targetLang: RecipeLanguage;
}): Promise<{ menu: MenuPlan }> {
  const remote = await tryFetchJson<{ menu: MenuPlan }>('/api/menu/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (remote) return remote;

  return { menu: { ...payload.menu, language: payload.targetLang } };
}

export async function fetchRecipeCatalogApi(params: {
  cuisine?: string;
  slot?: string;
  spicy?: string;
  q?: string;
  lang?: RecipeLanguage;
  servings?: ServingsOption;
} = {}): Promise<RecipeCatalogResponse> {
  const search = new URLSearchParams();
  if (params.cuisine) search.set('cuisine', params.cuisine);
  if (params.slot) search.set('slot', params.slot);
  if (params.spicy) search.set('spicy', params.spicy);
  if (params.q) search.set('q', params.q);
  if (params.lang) search.set('lang', params.lang);
  if (params.servings) search.set('servings', params.servings);

  const remote = await tryFetchJson<RecipeCatalogResponse>(`/api/recipes?${search.toString()}`);
  if (remote) return remote;

  return queryRecipeCatalog(params);
}

export function swapDishLocally(opts: {
  slot: string;
  cuisine?: string;
  spicy?: boolean;
  timeBudget: TimeBudget;
  excludeIds: string[];
  excludeProteinGroups: string[];
  ingredients: IngredientItem[];
  pantry: PantryItem[];
  servings: ServingsOption;
  dietary?: DietaryOption[];
}): Record<RecipeLanguage, DishRecipe> | null {
  const swapped = getSwapRecipeForSlot(opts);
  return swapped ? swapped.localized : null;
}
