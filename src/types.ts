export type StepId = 1 | 2 | 3;

export type MealType = '3_1' | '2_0';

export type ServingsOption = '1' | '2' | '3-4' | '5-7';

export type TimeBudget = 30 | 60 | 120;

export type RecipeLanguage = 'zh-HK' | 'en' | 'id' | 'tl';

export type CuisineOption =
  | '廣東菜'
  | '日本菜'
  | '東南亞菜'
  | '意大利菜'
  | '美國菜'
  | '其他西餐'
  | '由食材決定';

export interface IngredientItem {
  id: string;
  name: string;
  quantity: string;
  fromPhoto?: boolean;
}

export interface VisionCandidate {
  id: string;
  name: string;
  quantity: string;
  confidence: 'high' | 'medium' | 'low';
  uncertain: boolean;
  note: string;
}

export interface VisionResponse {
  mode: 'live' | 'demo';
  provider: string;
  model: string;
  summary: string;
  fallbackReason?: string;
  candidates: VisionCandidate[];
}

export interface PantryItem {
  id: string;
  name: string;
  inStock: boolean;
  isDefault?: boolean;
}

export type DishSlot = 'main1' | 'main2' | 'main' | 'veg' | 'soup';

export interface DishSpec {
  slot: DishSlot;
  slotLabel: string;
  slotHint: string;
  cuisine: CuisineOption;
  spicy: boolean;
}

export interface RecipeIngredient {
  name: string;
  amount: string;
  source: 'home' | 'pantry' | 'buy';
}

export type StepAnim =
  | 'cut'
  | 'mix'
  | 'sear'
  | 'stirfry'
  | 'fry'
  | 'simmer'
  | 'boil'
  | 'steam'
  | 'bake'
  | 'glaze'
  | 'plate';

export type DietaryOption =
  | 'light'
  | 'no_pork'
  | 'no_beef'
  | 'high_protein'
  | 'kid_friendly';

export interface RecipeStep {
  stepNumber: number;
  instruction: string;
  heat: string;
  duration: string;
  durationMinutes?: number;
  donenessCue: string;
  anim?: StepAnim;
}

export interface DishRecipe {
  id: string;
  slot: DishSlot;
  slotLabel: string;
  name: string;
  cuisine: string;
  cuisineKey?: string;
  spicy: boolean;
  servingsLabel: string;
  totalMinutes: number;
  marinateOrWaitMinutes: number;
  summary: string;
  photoUrl?: string;
  proteinGroup?: string | null;
  ingredients: RecipeIngredient[];
  prep: string[];
  steps: RecipeStep[];
  donenessSummary: string;
}

export interface RecipeCatalogResponse {
  total: number;
  counts: Record<string, number>;
  cuisines: { key: string; label: string; count: number }[];
  recipes: DishRecipe[];
}

export interface ShoppingItem {
  item: string;
  amount: string;
  reason: string;
}

export interface AlternativeIdea {
  title: string;
  description: string;
}

export interface CookingOrderStage {
  timeRange: string;
  title: string;
  detail: string;
}

export interface MenuPlan {
  menuTitle: string;
  summary: string;
  mealType: MealType;
  timeBudget: TimeBudget;
  estimatedTotalMinutes: number;
  servings: ServingsOption;
  servingsLabel: string;
  shortageDetected: boolean;
  shoppingList: ShoppingItem[];
  alternatives: AlternativeIdea[];
  cookingOrder: CookingOrderStage[];
  dishes: DishRecipe[];
  mode: 'live' | 'demo';
  provider: string;
  model: string;
  language: RecipeLanguage;
}

export interface GenerateMenuResponse {
  menu: MenuPlan;
  translations: Partial<Record<RecipeLanguage, MenuPlan>>;
  fallbackReason?: string;
}

export interface AiStatus {
  aiConfigured: boolean;
  provider: 'gemini' | 'openai' | 'demo';
  model: string;
  visionAvailable: boolean;
  recipeAiAvailable: boolean;
  translationAiAvailable: boolean;
  envVarsSupported: string[];
}

export const CUISINE_OPTIONS: CuisineOption[] = [
  '廣東菜',
  '日本菜',
  '東南亞菜',
  '意大利菜',
  '美國菜',
  '其他西餐',
  '由食材決定',
];

export const SERVINGS_OPTIONS: {
  value: ServingsOption;
  label: string;
  hint: string;
  isDefault?: boolean;
}[] = [
  { value: '1', label: '1 人份', hint: '獨食剛剛好' },
  { value: '2', label: '2 人份', hint: '預設・二人晚餐', isDefault: true },
  { value: '3-4', label: '3–4 人份', hint: '小家庭份量' },
  { value: '5-7', label: '5–7 人份', hint: '多人聚餐／大戶' },
];

export const DIETARY_OPTIONS: {
  value: DietaryOption;
  label: string;
  hint: string;
}[] = [
  { value: 'light', label: '少油清淡', hint: '多蒸灼少油炸' },
  { value: 'no_pork', label: '免豬肉', hint: '不含豬肉及煙肉' },
  { value: 'no_beef', label: '免牛肉', hint: '不含牛肉及牛湯' },
  { value: 'high_protein', label: '高蛋白', hint: '優先肉魚海鮮蛋' },
  { value: 'kid_friendly', label: '小朋友啱食', hint: '全餐唔辣易入口' },
];

export const TIME_OPTIONS: {
  value: TimeBudget;
  label: string;
  difficulty: string;
  detail: string;
}[] = [
  {
    value: 30,
    label: '30 分鐘',
    difficulty: '簡單',
    detail: '快手醃煎／快炒配滾湯，放工即刻有得食',
  },
  {
    value: 60,
    label: '1 小時',
    difficulty: '普通',
    detail: '有時間醃味入味，從容煮出豐富家常菜',
  },
  {
    value: 120,
    label: '2 小時',
    difficulty: '困難',
    detail: '適合慢燜主菜同老火靚湯，週末慢慢歎',
  },
];

export const RECIPE_LANGUAGES: {
  code: RecipeLanguage;
  label: string;
  shortLabel: string;
}[] = [
  { code: 'zh-HK', label: '繁體中文', shortLabel: '繁中' },
  { code: 'en', label: 'English', shortLabel: 'EN' },
  { code: 'id', label: 'Bahasa Indonesia', shortLabel: 'Indo' },
  { code: 'tl', label: 'Filipino (Tagalog)', shortLabel: 'Filipino' },
];

/**
 * v2 default in-stock kitchen pantry staples:
 * 米，油，鹽，糖，豉油，薑，蒜，黑胡椒
 */
export const DEFAULT_PANTRY: PantryItem[] = [
  { id: 'pantry-rice', name: '米', inStock: true, isDefault: true },
  { id: 'pantry-oil', name: '油', inStock: true, isDefault: true },
  { id: 'pantry-salt', name: '鹽', inStock: true, isDefault: true },
  { id: 'pantry-sugar', name: '糖', inStock: true, isDefault: true },
  { id: 'pantry-soy', name: '豉油', inStock: true, isDefault: true },
  { id: 'pantry-ginger', name: '薑', inStock: true, isDefault: true },
  { id: 'pantry-garlic', name: '蒜', inStock: true, isDefault: true },
  { id: 'pantry-black-pepper', name: '黑胡椒', inStock: true, isDefault: true },
];

export const QUICK_PANTRY_SUGGESTIONS: string[] = [
  '生粉',
  '蠔油',
  '麻油',
  '老抽',
  '米酒',
  '白胡椒粉',
  '雞粉',
  '豆瓣醬',
  '魚露',
  '辣椒油',
  '茄汁',
  '牛油',
];

/**
 * Categorized one-tap ingredient suggestion chips for Step 1
 */
export const INGREDIENT_SUGGESTION_GROUPS: {
  id: string;
  label: string;
  items: string[];
}[] = [
  {
    id: 'meat-seafood',
    label: '肉類／海鮮',
    items: ['雞髀肉', '魚柳', '牛肉', '豬肉', '蝦仁', '雞翼', '排骨', '三文魚'],
  },
  {
    id: 'veg-aromatics',
    label: '蔬菜／湯料',
    items: ['菜心', '洋蔥', '番茄', '西蘭花', '娃娃菜', '芥蘭', '薯仔', '紅蘿蔔', '冬菇'],
  },
  {
    id: 'eggs-tofu',
    label: '蛋／豆類',
    items: ['雞蛋', '豆腐', '腐竹'],
  },
];

export function createDefaultDishSpecs(mealType: MealType): DishSpec[] {
  if (mealType === '3_1') {
    return [
      {
        slot: 'main1',
        slotLabel: '主菜一',
        slotHint: '肉類或魚類主菜',
        cuisine: '廣東菜',
        spicy: false,
      },
      {
        slot: 'main2',
        slotLabel: '主菜二',
        slotHint: '另一款不同肉類或魚類',
        cuisine: '由食材決定',
        spicy: false,
      },
      {
        slot: 'veg',
        slotLabel: '蔬菜',
        slotHint: '一碟青菜／配菜',
        cuisine: '由食材決定',
        spicy: false,
      },
      {
        slot: 'soup',
        slotLabel: '湯水',
        slotHint: '一款家常湯水',
        cuisine: '由食材決定',
        spicy: false,
      },
    ];
  }

  return [
    {
      slot: 'main1',
      slotLabel: '主菜',
      slotHint: '一道肉類或魚類主菜',
      cuisine: '廣東菜',
      spicy: false,
    },
    {
      slot: 'veg',
      slotLabel: '蔬菜',
      slotHint: '一碟青菜／配菜',
      cuisine: '由食材決定',
      spicy: false,
    },
  ];
}
