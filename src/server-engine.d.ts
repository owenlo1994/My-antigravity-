declare module '*culinaryEngine.mjs' {
  import type {
    DietaryOption,
    DishRecipe,
    DishSpec,
    GenerateMenuResponse,
    IngredientItem,
    MealType,
    PantryItem,
    RecipeCatalogResponse,
    RecipeLanguage,
    ServingsOption,
    TimeBudget,
    VisionResponse,
  } from './types';

  export function generateDemoMenuPlan(payload: {
    ingredients: IngredientItem[];
    pantry: PantryItem[];
    mealType: MealType;
    dishSpecs: DishSpec[];
    timeBudget: TimeBudget;
    servings: ServingsOption;
    excludeIds?: string[];
    slotRecipeIds?: Record<string, string>;
    dietary?: DietaryOption[];
  }): GenerateMenuResponse;

  export function recognizeIngredientsDemo(opts?: { fileName?: string }): VisionResponse;

  export function queryRecipeCatalog(opts?: {
    cuisine?: string;
    slot?: string;
    spicy?: string;
    q?: string;
    lang?: RecipeLanguage;
    servings?: ServingsOption;
  }): RecipeCatalogResponse;

  export function getSwapRecipeForSlot(opts: {
    slot: string;
    cuisine?: string;
    spicy?: boolean;
    timeBudget?: TimeBudget;
    excludeIds?: string[];
    excludeProteinGroups?: string[];
    ingredients?: IngredientItem[];
    pantry?: PantryItem[];
    servings?: ServingsOption;
    dietary?: DietaryOption[];
  }): {
    recipe: { id: string; cuisine: string; g?: string };
    localized: Record<RecipeLanguage, DishRecipe>;
  } | null;
}
