declare module '*culinaryEngine.mjs' {
  import type {
    DishSpec,
    GenerateMenuResponse,
    IngredientItem,
    MealType,
    PantryItem,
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
  }): GenerateMenuResponse;

  export function recognizeIngredientsDemo(opts?: { fileName?: string }): VisionResponse;
}
