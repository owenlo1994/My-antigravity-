import { DEFAULT_PANTRY, type IngredientItem, type PantryItem } from '../types';

const STORAGE_KEYS = {
  ingredients: 'hk_dinner_ingredients_v1',
  pantry: 'hk_dinner_pantry_v1',
};

const WINDOW_NAME_PREFIX = '__HK_DINNER_STATE__:';

function readStateBag(): Record<string, unknown> {
  try {
    if (typeof window.name === 'string' && window.name.startsWith(WINDOW_NAME_PREFIX)) {
      return JSON.parse(window.name.slice(WINDOW_NAME_PREFIX.length)) || {};
    }
  } catch {
    // ignore
  }
  return {};
}

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    const bag = readStateBag();
    return typeof bag[key] === 'string' ? (bag[key] as string) : null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    try {
      const bag = readStateBag();
      bag[key] = value;
      window.name = WINDOW_NAME_PREFIX + JSON.stringify(bag);
    } catch {
      // ignore
    }
  }
}

export function loadSavedIngredients(): IngredientItem[] {
  try {
    const raw = readStorage(STORAGE_KEYS.ingredients);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.name === 'string' && item.name.trim())
      .map((item, idx) => ({
        id: typeof item.id === 'string' ? item.id : `ing-${Date.now()}-${idx}`,
        name: item.name.trim(),
        quantity: typeof item.quantity === 'string' ? item.quantity.trim() : '',
        fromPhoto: Boolean(item.fromPhoto),
      }));
  } catch {
    return [];
  }
}

export function saveIngredients(items: IngredientItem[]): void {
  writeStorage(STORAGE_KEYS.ingredients, JSON.stringify(items));
}

export function loadSavedPantry(): PantryItem[] {
  try {
    const raw = readStorage(STORAGE_KEYS.pantry);
    if (raw === null) {
      return DEFAULT_PANTRY.map((p) => ({ ...p }));
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return DEFAULT_PANTRY.map((p) => ({ ...p }));
    }
    return parsed
      .filter((item) => item && typeof item.name === 'string' && item.name.trim())
      .map((item, idx) => ({
        id: typeof item.id === 'string' ? item.id : `pantry-${Date.now()}-${idx}`,
        name: item.name.trim(),
        inStock: Boolean(item.inStock),
        isDefault: Boolean(item.isDefault),
      }));
  } catch {
    return DEFAULT_PANTRY.map((p) => ({ ...p }));
  }
}

export function savePantry(items: PantryItem[]): void {
  writeStorage(STORAGE_KEYS.pantry, JSON.stringify(items));
}

/**
 * Parse multi-item text input such as:
 * "雞髀肉、魚柳、牛肉、雞蛋、洋蔥"
 * or "雞髀肉 2塊, 番茄(2個), 菜心半斤"
 */
export function parseIngredientsText(raw: string): Array<{ name: string; quantity: string }> {
  if (!raw || !raw.trim()) return [];

  const tokens = raw
    .split(/[、,，;；/\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const results: Array<{ name: string; quantity: string }> = [];

  for (const token of tokens) {
    // Support optional inline quantity inside parentheses, e.g. 番茄（2個） or 雞髀肉(2塊)
    const parenMatch = token.match(/^(.+?)[（(]([^）)]+)[）)]$/);
    if (parenMatch) {
      const name = parenMatch[1].trim();
      const quantity = parenMatch[2].trim();
      if (name) results.push({ name, quantity });
      continue;
    }

    // Support trailing quantity separated by space or colon, e.g. "雞髀肉 2塊" or "菜心:半斤"
    const qtyMatch = token.match(/^(.+?)(?:[:：\s]+)((?:約)?\d+.*|半斤|一斤|一扎|半個|一個|少許|適量)$/);
    if (qtyMatch) {
      const name = qtyMatch[1].trim();
      const quantity = qtyMatch[2].trim();
      if (name) results.push({ name, quantity });
      continue;
    }

    results.push({ name: token, quantity: '' });
  }

  return results;
}
