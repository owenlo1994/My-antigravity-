import type {
  AiStatus,
  DishSpec,
  GenerateMenuResponse,
  IngredientItem,
  MealType,
  MenuPlan,
  PantryItem,
  RecipeLanguage,
  ServingsOption,
  TimeBudget,
  VisionResponse,
} from '../types';

async function handleJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `請求失敗 (HTTP ${res.status})`);
  }
  return data as T;
}

export async function fetchAiStatus(): Promise<AiStatus> {
  const res = await fetch('/api/status');
  return handleJson<AiStatus>(res);
}

export async function recognizeIngredientsApi(payload: {
  imageBase64: string;
  mimeType: string;
  fileName: string;
}): Promise<VisionResponse> {
  const res = await fetch('/api/vision/recognize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson<VisionResponse>(res);
}

export async function generateMenuApi(payload: {
  ingredients: IngredientItem[];
  pantry: PantryItem[];
  mealType: MealType;
  dishSpecs: DishSpec[];
  timeBudget: TimeBudget;
  servings: ServingsOption;
}): Promise<GenerateMenuResponse> {
  const res = await fetch('/api/menu/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson<GenerateMenuResponse>(res);
}

export async function translateMenuApi(payload: {
  menu: MenuPlan;
  targetLang: RecipeLanguage;
}): Promise<{ menu: MenuPlan }> {
  const res = await fetch('/api/menu/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson<{ menu: MenuPlan }>(res);
}
