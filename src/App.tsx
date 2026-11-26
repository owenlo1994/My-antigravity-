import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchAiStatus,
  generateMenuApi,
  swapDishLocally,
  translateMenuApi,
} from './api/client';
import { HeaderStepper } from './components/HeaderStepper';
import { RecipeLibrary } from './components/RecipeLibrary';
import { Step1Ingredients } from './components/Step1Ingredients';
import { Step2Preferences, type QuickPresetId } from './components/Step2Preferences';
import { Step3Recipes } from './components/Step3Recipes';
import {
  createDefaultDishSpecs,
  RECIPE_LANGUAGES,
  type AiStatus,
  type DietaryOption,
  type DishRecipe,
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
  const [showLibrary, setShowLibrary] = useState(false);
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);

  // Persisted Step 1 state
  const [ingredients, setIngredients] = useState<IngredientItem[]>(() => loadSavedIngredients());
  const [pantry, setPantry] = useState<PantryItem[]>(() => loadSavedPantry());

  // Step 2 state (preserved when navigating back and forth)
  const [mealType, setMealType] = useState<MealType>('3_1');
  const [servings, setServings] = useState<ServingsOption>('2');
  const [dietary, setDietary] = useState<DietaryOption[]>([]);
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
  const [seenDishIds, setSeenDishIds] = useState<string[]>([]);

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
          model: 'hk-culinary-v4',
          visionAvailable: false,
          recipeAiAvailable: false,
          translationAiAvailable: false,
          envVarsSupported: ['GEMINI_API_KEY', 'OPENAI_API_KEY'],
        });
      });
  }, []);

  // Persist ingredients & pantry staples automatically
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

  const handleToggleDietary = (opt: DietaryOption) => {
    setDietary((prev) => (prev.includes(opt) ? prev.filter((x) => x !== opt) : [...prev, opt]));
  };

  const handleApplyPreset = (preset: QuickPresetId) => {
    if (preset === 'weeknight_quick') {
      setMealType('2_0');
      setServings('2');
      setTimeBudget(30);
      setDishSpecsByType((prev) => ({
        ...prev,
        '2_0': [
          { ...prev['2_0'][0], cuisine: '由食材決定', spicy: false },
          { ...prev['2_0'][1], cuisine: '由食材決定', spicy: false },
        ],
      }));
      showToast('已套用「放工 30 分鐘快煮」');
    } else if (preset === 'hk_classic') {
      setMealType('3_1');
      setServings('2');
      setTimeBudget(30);
      setDishSpecsByType((prev) => ({
        ...prev,
        '3_1': [
          { ...prev['3_1'][0], cuisine: '廣東菜', spicy: false },
          { ...prev['3_1'][1], cuisine: '廣東菜', spicy: false },
          { ...prev['3_1'][2], cuisine: '廣東菜', spicy: false },
          { ...prev['3_1'][3], cuisine: '廣東菜', spicy: false },
        ],
      }));
      showToast('已套用「經典三餸一湯」');
    } else {
      setMealType('3_1');
      setServings('3-4');
      setTimeBudget(60);
      setDishSpecsByType((prev) => ({
        ...prev,
        '3_1': [
          { ...prev['3_1'][0], cuisine: '日本菜', spicy: false },
          { ...prev['3_1'][1], cuisine: '意大利菜', spicy: false },
          { ...prev['3_1'][2], cuisine: '東南亞菜', spicy: false },
          { ...prev['3_1'][3], cuisine: '其他西餐', spicy: false },
        ],
      }));
      showToast('已套用「異國週末大餐」');
    }
  };

  const navigateTo = (target: StepId) => {
    setShowLibrary(false);
    setStep(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateMenu = async (opts?: {
    excludeIds?: string[];
    slotRecipeIds?: Record<string, string>;
    servingsOverride?: ServingsOption;
    keepLanguage?: boolean;
  }) => {
    setGenerateError('');
    setIsGenerating(true);

    const targetServings = opts?.servingsOverride || servings;

    try {
      const response = await generateMenuApi({
        ingredients,
        pantry,
        mealType,
        dishSpecs: currentDishSpecs,
        timeBudget,
        servings: targetServings,
        dietary,
        excludeIds: opts?.excludeIds,
        slotRecipeIds: opts?.slotRecipeIds,
      });

      const nextTranslations: Partial<Record<RecipeLanguage, MenuPlan>> = {
        ...response.translations,
        'zh-HK': response.translations?.['zh-HK'] || response.menu,
      };
      setTranslations(nextTranslations);
      setSeenDishIds(response.menu.dishes.map((d) => d.id));
      if (!opts?.keepLanguage) {
        setRecipeLang('zh-HK');
      }
      setFallbackReason(response.fallbackReason);
      navigateTo(3);
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : '生成餐單失敗，請稍後再試。');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerateMenu = () => {
    handleGenerateMenu({ excludeIds: seenDishIds });
  };

  const handleLiveChangeServingsOnStep3 = async (nextServings: ServingsOption) => {
    setServings(nextServings);
    if (!activeMenu) return;
    const slotRecipeIds: Record<string, string> = {};
    for (const d of activeMenu.dishes) {
      slotRecipeIds[d.slot] = d.id;
    }
    await handleGenerateMenu({
      slotRecipeIds,
      servingsOverride: nextServings,
      keepLanguage: true,
    });
    showToast(`已即時換算為 ${nextServings.replace('-', '–')} 人份！`);
  };

  const handleSwapDish = (dish: DishRecipe) => {
    if (!activeMenu) return;
    const spec = currentDishSpecs.find(
      (s) => s.slot === dish.slot || (dish.slot === 'main' && s.slot === 'main1')
    );
    const otherProteinGroups = activeMenu.dishes
      .filter((d) => d.slot !== dish.slot && d.proteinGroup)
      .map((d) => d.proteinGroup as string);
    const exclude = Array.from(new Set([...seenDishIds, ...activeMenu.dishes.map((d) => d.id)]));

    const swapped = swapDishLocally({
      slot: dish.slot,
      cuisine: spec?.cuisine || dish.cuisineKey || '由食材決定',
      spicy: spec?.spicy ?? dish.spicy,
      timeBudget,
      excludeIds: exclude,
      excludeProteinGroups: otherProteinGroups,
      ingredients,
      pantry,
      servings,
      dietary,
    });

    if (!swapped) {
      showToast('已瀏覽完此分類食譜，再按會重新循環。');
      return;
    }

    setTranslations((prev) => {
      const next: Partial<Record<RecipeLanguage, MenuPlan>> = {};
      for (const l of RECIPE_LANGUAGES) {
        const plan = prev[l.code];
        if (!plan) continue;
        const nextDish = swapped[l.code] || swapped['zh-HK'];
        next[l.code] = {
          ...plan,
          dishes: plan.dishes.map((d) => (d.slot === dish.slot ? nextDish : d)),
        };
      }
      return next;
    });
    setSeenDishIds((prev) => Array.from(new Set([...prev, swapped['zh-HK'].id])));
    showToast(`已換成「${swapped[recipeLang]?.name || swapped['zh-HK'].name}」`);
  };

  const handleUseLibraryDish = async (dish: DishRecipe) => {
    const targetSlot: DishSlot =
      dish.slot === 'veg'
        ? 'veg'
        : dish.slot === 'soup'
          ? mealType === '3_1'
            ? 'soup'
            : 'veg'
          : mealType === '3_1'
            ? 'main1'
            : 'main';

    const existingSlotIds: Record<string, string> = {};
    if (activeMenu) {
      for (const d of activeMenu.dishes) {
        existingSlotIds[d.slot] = d.id;
      }
    }
    existingSlotIds[targetSlot] = dish.id;
    if (dish.slot === 'soup' && mealType === '2_0') {
      setMealType('3_1');
    }

    await handleGenerateMenu({ slotRecipeIds: existingSlotIds });
    showToast(`已將「${dish.name}」加入今晚餐單！`);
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
        showLibrary={showLibrary}
        onToggleLibrary={() => {
          setShowLibrary((prev) => !prev);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateStep={navigateTo}
        aiStatus={aiStatus}
      />

      <main className="main-container">
        {showLibrary ? (
          <RecipeLibrary
            servings={servings}
            language={recipeLang}
            onChangeLanguage={handleChangeRecipeLanguage}
            hasActiveMenu={Boolean(activeMenu)}
            onUseDishInMenu={handleUseLibraryDish}
            onClose={() => setShowLibrary(false)}
            onToast={showToast}
          />
        ) : (
          <>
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
                dietary={dietary}
                onToggleDietary={handleToggleDietary}
                onApplyPreset={handleApplyPreset}
                dishSpecs={currentDishSpecs}
                onChangeDishSpec={handleChangeDishSpec}
                timeBudget={timeBudget}
                onChangeTimeBudget={setTimeBudget}
                isGenerating={isGenerating}
                errorMessage={generateError}
                onBack={() => navigateTo(1)}
                onGenerate={() => handleGenerateMenu()}
              />
            )}

            {step === 3 && activeMenu && (
              <Step3Recipes
                menu={activeMenu}
                language={recipeLang}
                servings={servings}
                isTranslating={isTranslating}
                fallbackReason={fallbackReason}
                onChangeLanguage={handleChangeRecipeLanguage}
                onChangeServings={handleLiveChangeServingsOnStep3}
                onBackToStep2={() => navigateTo(2)}
                onBackToStep1={() => navigateTo(1)}
                onRegenerate={handleRegenerateMenu}
                onSwapDish={handleSwapDish}
                onOpenLibrary={() => {
                  setShowLibrary(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                isRegenerating={isGenerating}
                onToast={showToast}
              />
            )}
          </>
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
