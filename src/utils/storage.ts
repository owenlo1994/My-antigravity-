import { DEFAULT_PANTRY, type IngredientItem, type PantryItem } from '../types';

const STORAGE_KEYS = {
  ingredients: 'hk_dinner_ingredients_v1',
  pantry: 'hk_dinner_pantry_v2',
  pantryLegacyV1: 'hk_dinner_pantry_v1',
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
    const rawV2 = readStorage(STORAGE_KEYS.pantry);
    if (rawV2 !== null) {
      const parsed = JSON.parse(rawV2);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((item) => item && typeof item.name === 'string' && item.name.trim())
          .map((item, idx) => ({
            id: typeof item.id === 'string' ? item.id : `pantry-${Date.now()}-${idx}`,
            name: item.name.trim(),
            inStock: Boolean(item.inStock),
            isDefault: Boolean(item.isDefault),
          }));
      }
    }

    // One-time seamless migration from v1 pantry: keep user's saved stock states & custom items,
    // while seeding newly added v2 defaults (米、油、鹽、薑、蒜、黑胡椒).
    const rawV1 = readStorage(STORAGE_KEYS.pantryLegacyV1);
    if (rawV1 !== null) {
      const parsedV1 = JSON.parse(rawV1);
      if (Array.isArray(parsedV1)) {
        const v1ByName = new Map<string, PantryItem>();
        for (const item of parsedV1) {
          if (item && typeof item.name === 'string' && item.name.trim()) {
            v1ByName.set(item.name.trim(), {
              id: typeof item.id === 'string' ? item.id : `pantry-${Date.now()}`,
              name: item.name.trim(),
              inStock: Boolean(item.inStock),
              isDefault: Boolean(item.isDefault),
            });
          }
        }
        const merged: PantryItem[] = DEFAULT_PANTRY.map((def) => {
          const existing = v1ByName.get(def.name);
          if (existing) {
            v1ByName.delete(def.name);
            return { ...def, inStock: existing.inStock };
          }
          return { ...def };
        });
        for (const extra of v1ByName.values()) {
          merged.push({ ...extra, isDefault: false });
        }
        return merged;
      }
    }

    return DEFAULT_PANTRY.map((p) => ({ ...p }));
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
