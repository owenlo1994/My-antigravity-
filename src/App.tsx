import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchAiStatus, generateMenuApi, translateMenuApi } from './api/client';
import { HeaderStepper } from './components/HeaderStepper';
import { Step1Ingredients } from './components/Step1Ingredients';
import { Step2Preferences } from './components/Step2Preferences';
import { Step3Recipes } from './components/Step3Recipes';
import {
  createDefaultDishSpecs,
  type AiStatus,
  type DishSlot,
  type DishSpec,
  type IngredientItem,
  type MealType,
  type MenuPlan,
  type PantryItem,
  type RecipeLanguage,
  type ServingsOption,
  type StepId,
  type TimeBudget,
} from './types';
import {
  loadSavedIngredients,
  loadSavedPantry,
  saveIngredients,
  savePantry,
} from './utils/storage';

export function App() {
  const [step, setStep] = useState<StepId>(1);
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);

  // Persisted Step 1 state
  const [ingredients, setIngredients] = useState<IngredientItem[]>(() => loadSavedIngredients());
  const [pantry, setPantry] = useState<PantryItem[]>(() => loadSavedPantry());

  // Step 2 state (preserved when navigating back and forth)
  const [mealType, setMealType] = useState<MealType>('3_1');
  const [servings, setServings] = useState<ServingsOption>('2');
  const [dishSpecsByType, setDishSpecsByType] = useState<Record<MealType, DishSpec[]>>(() => ({
    '3_1': createDefaultDishSpecs('3_1'),
    '2_0': createDefaultDishSpecs('2_0'),
  }));
  const [timeBudget, setTimeBudget] = useState<TimeBudget>(30);

  // Step 3 state
  const [translations, setTranslations] = useState<Partial<Record<RecipeLanguage, MenuPlan>>>({});
  const [recipeLang, setRecipeLang] = useState<RecipeLanguage>('zh-HK');
  const [fallbackReason, setFallbackReason] = useState<string | undefined>(undefined);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [generateError, setGenerateError] = useState('');

  // Toast feedback
  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg('');
    }, 2800);
  }, []);

  // Load AI backend status once on mount
  useEffect(() => {
    fetchAiStatus()
      .then(setAiStatus)
      .catch(() => {
        setAiStatus({
          aiConfigured: false,
          provider: 'demo',
          model: 'offline-demo',
          visionAvailable: false,
          recipeAiAvailable: false,
          translationAiAvailable: false,
          envVarsSupported: ['GEMINI_API_KEY', 'OPENAI_API_KEY'],
        });
      });
  }, []);

  // Persist ingredients & pantry staples automatically to localStorage
  useEffect(() => {
    saveIngredients(ingredients);
  }, [ingredients]);

  useEffect(() => {
    savePantry(pantry);
  }, [pantry]);

  const currentDishSpecs = dishSpecsByType[mealType];
  const activeMenu = translations[recipeLang] || translations['zh-HK'] || null;

  const handleChangeDishSpec = (
    slot: DishSlot,
    patch: Partial<Pick<DishSpec, 'cuisine' | 'spicy'>>
  ) => {
    setDishSpecsByType((prev) => ({
      ...prev,
      [mealType]: prev[mealType].map((spec) => (spec.slot === slot ? { ...spec, ...patch } : spec)),
    }));
  };

  const navigateTo = (target: StepId) => {
    setStep(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateMenu = async () => {
    setGenerateError('');
    setIsGenerating(true);

    try {
      const response = await generateMenuApi({
        ingredients,
        pantry,
        mealType,
        dishSpecs: currentDishSpecs,
        timeBudget,
        servings,
      });

      const nextTranslations: Partial<Record<RecipeLanguage, MenuPlan>> = {
        ...response.translations,
        'zh-HK': response.translations?.['zh-HK'] || response.menu,
      };
      setTranslations(nextTranslations);
      setRecipeLang('zh-HK');
      setFallbackReason(response.fallbackReason);
      navigateTo(3);
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : '生成餐單失敗，請稍後再試。');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleChangeRecipeLanguage = async (targetLang: RecipeLanguage) => {
    setRecipeLang(targetLang);
    if (translations[targetLang]) {
      return;
    }

    const baseMenu = translations['zh-HK'];
    if (!baseMenu) return;

    setIsTranslating(true);
    try {
      const res = await translateMenuApi({ menu: baseMenu, targetLang });
      setTranslations((prev) => ({ ...prev, [targetLang]: res.menu }));
    } catch (err) {
      showToast(err instanceof Error ? err.message : '翻譯暫時失敗，請重試');
      setRecipeLang('zh-HK');
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="app-shell">
      <HeaderStepper
        currentStep={step}
        hasGeneratedMenu={Boolean(activeMenu)}
        onNavigateStep={navigateTo}
        aiStatus={aiStatus}
      />

      <main className="main-container">
        {step === 1 && (
          <Step1Ingredients
            ingredients={ingredients}
            onChangeIngredients={setIngredients}
            pantry={pantry}
            onChangePantry={setPantry}
            aiStatus={aiStatus}
            onNext={() => navigateTo(2)}
            onToast={showToast}
          />
        )}

        {step === 2 && (
          <Step2Preferences
            ingredients={ingredients}
            pantry={pantry}
            mealType={mealType}
            onChangeMealType={setMealType}
            servings={servings}
            onChangeServings={setServings}
            dishSpecs={currentDishSpecs}
            onChangeDishSpec={handleChangeDishSpec}
            timeBudget={timeBudget}
            onChangeTimeBudget={setTimeBudget}
            isGenerating={isGenerating}
            errorMessage={generateError}
            onBack={() => navigateTo(1)}
            onGenerate={handleGenerateMenu}
          />
        )}

        {step === 3 && activeMenu && (
          <Step3Recipes
            menu={activeMenu}
            language={recipeLang}
            isTranslating={isTranslating}
            fallbackReason={fallbackReason}
            onChangeLanguage={handleChangeRecipeLanguage}
            onBackToStep2={() => navigateTo(2)}
            onBackToStep1={() => navigateTo(1)}
            onRegenerate={handleGenerateMenu}
            isRegenerating={isGenerating}
            onToast={showToast}
          />
        )}
      </main>

      {toastMsg && (
        <div className="toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

export default App;
