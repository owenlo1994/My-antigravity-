import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Clock,
  Flame,
  Sparkles,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import {
  CUISINE_OPTIONS,
  SERVINGS_OPTIONS,
  TIME_OPTIONS,
  type CuisineOption,
  type DishSlot,
  type DishSpec,
  type IngredientItem,
  type MealType,
  type PantryItem,
  type ServingsOption,
  type TimeBudget,
} from '../types';

interface Step2PreferencesProps {
  ingredients: IngredientItem[];
  pantry: PantryItem[];
  mealType: MealType;
  onChangeMealType: (next: MealType) => void;
  servings: ServingsOption;
  onChangeServings: (next: ServingsOption) => void;
  dishSpecs: DishSpec[];
  onChangeDishSpec: (slot: DishSlot, patch: Partial<Pick<DishSpec, 'cuisine' | 'spicy'>>) => void;
  timeBudget: TimeBudget;
  onChangeTimeBudget: (next: TimeBudget) => void;
  isGenerating: boolean;
  errorMessage: string;
  onBack: () => void;
  onGenerate: () => void;
}

export function Step2Preferences({
  ingredients,
  pantry,
  mealType,
  onChangeMealType,
  servings,
  onChangeServings,
  dishSpecs,
  onChangeDishSpec,
  timeBudget,
  onChangeTimeBudget,
  isGenerating,
  errorMessage,
  onBack,
  onGenerate,
}: Step2PreferencesProps) {
  const outOfStockPantry = pantry.filter((p) => !p.inStock);
  const activeServingOpt = SERVINGS_OPTIONS.find((s) => s.value === servings) || SERVINGS_OPTIONS[1];

  return (
    <div>
      <section className="page-hero">
        <p className="page-eyebrow">第二頁・餐單偏好</p>
        <h1 className="page-title">今餐想點食？</h1>
        <p className="page-desc">
          揀好今餐煮幾多道餸、幾多人食、每道菜嘅菜系同辣度，再揀你嘅時間預算，即時自動換算份量生成食譜。
        </p>
      </section>

      {/* Compact Context Bar from Step 1 */}
      <div className="context-strip">
        <div className="context-strip-text">
          <strong>已確認食材（{ingredients.length} 樣）：</strong>
          {ingredients.length > 0
            ? ingredients.map((i) => (i.quantity ? `${i.name}(${i.quantity})` : i.name)).join('、')
            : '暫未輸入食材（系統會建議補買清單）'}
          {outOfStockPantry.length > 0 && (
            <div style={{ marginTop: 4, color: 'var(--color-amber-ink)' }}>
              常備品已用完：{outOfStockPantry.map((p) => p.name).join('、')}
            </div>
          )}
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onBack}
          style={{ flexShrink: 0 }}
        >
          修改食材
        </button>
      </div>

      {/* 1. Meal Format */}
      <section className="surface-card" aria-label="餐單規格二選一">
        <div className="section-header">
          <h2 className="section-title">
            <UtensilsCrossed size={19} style={{ color: 'var(--color-primary)' }} />
            餐單規格
          </h2>
          <span className="section-meta">已選 {activeServingOpt.label}</span>
        </div>

        <div className="meal-format-grid" role="radiogroup" aria-label="餐單規格">
          <button
            id="meal-type-3_1"
            type="button"
            role="radio"
            aria-checked={mealType === '3_1'}
            className={`choice-card ${mealType === '3_1' ? 'choice-card--selected' : ''}`}
            onClick={() => onChangeMealType('3_1')}
          >
            <div className="choice-card-title">
              <span>三餸一湯</span>
              {mealType === '3_1' && (
                <span className="badge badge--coral">
                  <Check size={12} /> 已選
                </span>
              )}
            </div>
            <p className="choice-card-desc" style={{ margin: 0 }}>
              兩道不同嘅肉類或魚類主菜 ＋ 一碟菜 ＋ 一款湯，最齊全嘅香港住家飯。
            </p>
          </button>

          <button
            id="meal-type-2_0"
            type="button"
            role="radio"
            aria-checked={mealType === '2_0'}
            className={`choice-card ${mealType === '2_0' ? 'choice-card--selected' : ''}`}
            onClick={() => onChangeMealType('2_0')}
          >
            <div className="choice-card-title">
              <span>兩個餸</span>
              {mealType === '2_0' && (
                <span className="badge badge--coral">
                  <Check size={12} /> 已選
                </span>
              )}
            </div>
            <p className="choice-card-desc" style={{ margin: 0 }}>
              一道肉類或魚類主菜 ＋ 一碟菜，簡簡單單、快靚正開飯。
            </p>
          </button>
        </div>
      </section>

      {/* 1b. Servings Selector (v2: 1人份, default 2人份, 3-4人份, 5-7人份) */}
      <section className="surface-soft-card" aria-label="用餐人數與份量">
        <div className="section-header">
          <h2 className="section-title">
            <Users size={19} style={{ color: 'var(--color-primary)' }} />
            食譜份量
          </h2>
          <span className="section-meta">自動換算用料</span>
        </div>
        <p className="helper-note" style={{ marginTop: 0, marginBottom: 12 }}>
          預設 2 人份，揀好人數後系統會自動按比例調整食材、調味料同湯水份量。
        </p>

        <div className="servings-grid" role="radiogroup" aria-label="食譜份量選擇">
          {SERVINGS_OPTIONS.map((opt) => {
            const selected = servings === opt.value;
            return (
              <button
                key={opt.value}
                id={`servings-${opt.value}`}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`serving-card ${selected ? 'serving-card--selected' : ''}`}
                onClick={() => onChangeServings(opt.value)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                  <span className="serving-card-label">{opt.label}</span>
                  {selected && (
                    <span className="badge badge--coral" style={{ padding: '2px 7px', fontSize: 11 }}>
                      <Check size={11} />
                    </span>
                  )}
                </div>
                <span className="serving-card-hint">{opt.hint}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Per-Dish Cuisine & Spiciness */}
      <section className="surface-soft-card" aria-label="每道餸菜系同辣度設定">
        <div className="section-header">
          <h2 className="section-title">每道菜獨立菜系同辣度</h2>
          <span className="section-meta">共 {dishSpecs.length} 道</span>
        </div>
        <p className="helper-note" style={{ marginTop: 0, marginBottom: 12 }}>
          每道餸同湯都可以各自配搭口味，例如主菜一揀廣東菜唔辣，主菜二揀日本菜或東南亞菜辣。
        </p>

        <div className="dish-spec-list">
          {dishSpecs.map((spec) => (
            <div key={spec.slot} className="dish-spec-card" data-dish-slot={spec.slot}>
              <div className="dish-spec-top">
                <div>
                  <span className="dish-spec-label">{spec.slotLabel}</span>
                  <span className="dish-spec-hint">{spec.slotHint}</span>
                </div>

                {/* Spiciness Toggle (default: 唔辣) */}
                <div className="spice-segment" role="group" aria-label={`${spec.slotLabel} 辣度選擇`}>
                  <button
                    type="button"
                    data-testid={`spice-${spec.slot}-mild`}
                    className={`spice-btn ${!spec.spicy ? 'spice-btn--active' : ''}`}
                    aria-pressed={!spec.spicy}
                    onClick={() => onChangeDishSpec(spec.slot, { spicy: false })}
                  >
                    唔辣
                  </button>
                  <button
                    type="button"
                    data-testid={`spice-${spec.slot}-spicy`}
                    className={`spice-btn ${spec.spicy ? 'spice-btn--spicy-active' : ''}`}
                    aria-pressed={spec.spicy}
                    onClick={() => onChangeDishSpec(spec.slot, { spicy: true })}
                  >
                    <Flame size={12} style={{ verticalAlign: '-1px', marginRight: 3 }} />
                    辣
                  </button>
                </div>
              </div>

              <div className="cuisine-pills" role="group" aria-label={`${spec.slotLabel} 菜系選擇`}>
                {CUISINE_OPTIONS.map((cuisine: CuisineOption) => {
                  const selected = spec.cuisine === cuisine;
                  return (
                    <button
                      key={cuisine}
                      type="button"
                      data-testid={`cuisine-${spec.slot}-${cuisine}`}
                      className={`cuisine-pill ${selected ? 'cuisine-pill--selected' : ''}`}
                      aria-pressed={selected}
                      onClick={() => onChangeDishSpec(spec.slot, { cuisine })}
                    >
                      {cuisine}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Time Budget */}
      <section className="surface-card" aria-label="煮食時間預算三選一">
        <div className="section-header">
          <h2 className="section-title">
            <Clock size={19} style={{ color: 'var(--color-primary)' }} />
            煮食時間上限
          </h2>
          <span className="section-meta">新手全餐計</span>
        </div>
        <p className="helper-note" style={{ marginTop: 0, marginBottom: 12 }}>
          以一個新手由備料到全餐上枱嘅時間做上限，已計埋醃製同等候時間。
        </p>

        <div className="time-grid" role="radiogroup" aria-label="煮食時間預算">
          {TIME_OPTIONS.map((opt) => {
            const selected = timeBudget === opt.value;
            return (
              <button
                key={opt.value}
                id={`time-budget-${opt.value}`}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`time-card ${selected ? 'time-card--selected' : ''}`}
                onClick={() => onChangeTimeBudget(opt.value)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                  <span className="time-card-value">{opt.label}</span>
                  <span className={`badge ${selected ? 'badge--coral' : 'badge--neutral'}`}>
                    {opt.difficulty}
                  </span>
                </div>
                <span className="time-card-detail">{opt.detail}</span>
              </button>
            );
          })}
        </div>
      </section>

      {errorMessage && (
        <div className="error-alert" role="alert">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Sticky Bottom Action Bar */}
      <div className="sticky-footer">
        <div className="sticky-footer-inner">
          <button
            id="btn-back-step-1"
            type="button"
            className="btn btn-secondary"
            onClick={onBack}
            disabled={isGenerating}
          >
            <ArrowLeft size={16} />
            <span>上一步</span>
          </button>

          <button
            id="btn-generate-menu"
            type="button"
            className="btn btn-primary"
            onClick={onGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <span className="spinner" aria-hidden="true" />
                <span>正在編排今晚餐單…</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>生成今晚餐單同食譜</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
