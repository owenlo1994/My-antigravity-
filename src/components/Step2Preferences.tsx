import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Clock,
  Flame,
  HeartHandshake,
  Sparkles,
  Users,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import {
  CUISINE_OPTIONS,
  DIETARY_OPTIONS,
  SERVINGS_OPTIONS,
  TIME_OPTIONS,
  type CuisineOption,
  type DietaryOption,
  type DishSlot,
  type DishSpec,
  type IngredientItem,
  type MealType,
  type PantryItem,
  type ServingsOption,
  type TimeBudget,
} from '../types';

export type QuickPresetId = 'weeknight_quick' | 'hk_classic' | 'weekend_global';

interface Step2PreferencesProps {
  ingredients: IngredientItem[];
  pantry: PantryItem[];
  mealType: MealType;
  onChangeMealType: (next: MealType) => void;
  servings: ServingsOption;
  onChangeServings: (next: ServingsOption) => void;
  dietary: DietaryOption[];
  onToggleDietary: (opt: DietaryOption) => void;
  onApplyPreset: (preset: QuickPresetId) => void;
  dishSpecs: DishSpec[];
  onChangeDishSpec: (slot: DishSlot, patch: Partial<Pick<DishSpec, 'cuisine' | 'spicy'>>) => void;
  timeBudget: TimeBudget;
  onChangeTimeBudget: (next: TimeBudget) => void;
  isGenerating: boolean;
  errorMessage: string;
  onBack: () => void;
  onGenerate: () => void;
}

const QUICK_PRESETS: { id: QuickPresetId; label: string; sub: string }[] = [
  { id: 'weeknight_quick', label: '放工 30 分鐘快煮', sub: '兩餸・2人・唔辣' },
  { id: 'hk_classic', label: '經典三餸一湯', sub: '港式住家・30分鐘' },
  { id: 'weekend_global', label: '異國週末大餐', sub: '日＋意＋東南亞・1小時' },
];

export function Step2Preferences({
  ingredients,
  pantry,
  mealType,
  onChangeMealType,
  servings,
  onChangeServings,
  dietary,
  onToggleDietary,
  onApplyPreset,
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
      <section className="page-hero page-hero--compact">
        <p className="page-eyebrow">第二頁・揀口味</p>
        <h1 className="page-title">今餐想點食？</h1>
        <p className="page-desc">
          一按快捷組合，或自訂份量、飲食要求、每道菜菜系同時間上限。
        </p>
      </section>

      {/* Compact Context Bar from Step 1 */}
      <div className="context-strip">
        <div className="context-strip-text">
          <strong>食材（{ingredients.length}）：</strong>
          {ingredients.length > 0
            ? ingredients.map((i) => (i.quantity ? `${i.name}(${i.quantity})` : i.name)).join('、')
            : '未輸入（系統自動附補買清單）'}
          {outOfStockPantry.length > 0 && (
            <div style={{ marginTop: 3, color: 'var(--color-amber-ink)' }}>
              已用完：{outOfStockPantry.map((p) => p.name).join('、')}
            </div>
          )}
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onBack}
          style={{ flexShrink: 0 }}
        >
          改食材
        </button>
      </div>

      {/* 0. One-Tap Quick Presets */}
      <section className="surface-soft-card" aria-label="一按快捷組合" style={{ padding: 14 }}>
        <div className="section-header" style={{ marginBottom: 8 }}>
          <h2 className="section-title" style={{ fontSize: 16 }}>
            <Zap size={16} style={{ color: 'var(--color-primary)' }} />
            一按懶人組合
          </h2>
          <span className="section-meta">隨時微調</span>
        </div>
        <div className="preset-grid">
          {QUICK_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              data-testid={`preset-${p.id}`}
              className="preset-btn"
              onClick={() => onApplyPreset(p.id)}
            >
              <span className="preset-btn-title">{p.label}</span>
              <span className="preset-btn-sub">{p.sub}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 1. Meal Format */}
      <section className="surface-card" aria-label="餐單規格二選一">
        <div className="section-header">
          <h2 className="section-title">
            <UtensilsCrossed size={19} style={{ color: 'var(--color-primary)' }} />
            餐單規格
          </h2>
          <span className="section-meta">{activeServingOpt.label}</span>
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
              兩道不同主菜 ＋ 一碟菜 ＋ 一款湯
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
              一道主菜 ＋ 一碟菜，快手輕盈
            </p>
          </button>
        </div>
      </section>

      {/* 1b. Servings Selector */}
      <section className="surface-soft-card" aria-label="用餐人數與份量">
        <div className="section-header" style={{ marginBottom: 10 }}>
          <h2 className="section-title">
            <Users size={19} style={{ color: 'var(--color-primary)' }} />
            食譜份量
          </h2>
          <span className="section-meta">自動換算用料</span>
        </div>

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

      {/* 1c. Dietary & Household Preferences (Multi-Select, Optional) */}
      <section className="surface-soft-card" aria-label="飲食偏好篩選">
        <div className="section-header" style={{ marginBottom: 10 }}>
          <h2 className="section-title">
            <HeartHandshake size={19} style={{ color: 'var(--color-primary)' }} />
            飲食要求（可複選）
          </h2>
          <span className="section-meta">{dietary.length ? `已選 ${dietary.length} 項` : '選填'}</span>
        </div>

        <div className="dietary-pill-row" role="group" aria-label="飲食要求">
          {DIETARY_OPTIONS.map((opt) => {
            const active = dietary.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                data-testid={`dietary-${opt.value}`}
                aria-pressed={active}
                className={`dietary-chip ${active ? 'dietary-chip--active' : ''}`}
                onClick={() => onToggleDietary(opt.value)}
              >
                {active && <Check size={12} />}
                <span>{opt.label}</span>
                <small>{opt.hint}</small>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Per-Dish Cuisine & Spiciness */}
      <section className="surface-soft-card" aria-label="每道餸菜系同辣度設定">
        <div className="section-header" style={{ marginBottom: 10 }}>
          <h2 className="section-title">每道菜菜系同辣度</h2>
          <span className="section-meta">共 {dishSpecs.length} 道</span>
        </div>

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
                      className={`spec-cuisine-pill ${selected ? 'spec-cuisine-pill--selected' : ''}`}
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

      {/* 3. Total Beginner Cooking Time Budget */}
      <section className="surface-card" aria-label="新手總煮食時間預算">
        <div className="section-header" style={{ marginBottom: 10 }}>
          <h2 className="section-title">
            <Clock size={19} style={{ color: 'var(--color-primary)' }} />
            全餐時間上限
          </h2>
          <span className="section-meta">連醃製同滾湯</span>
        </div>

        <div className="time-grid" role="radiogroup" aria-label="時間預算三選一">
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span className="time-card-label">{opt.label}</span>
                  <span className={`badge ${selected ? 'badge--coral' : 'badge--neutral'}`}>
                    {opt.difficulty}
                  </span>
                </div>
                <p className="time-card-detail">{opt.detail}</p>
              </button>
            );
          })}
        </div>
      </section>

      {errorMessage && (
        <div className="vision-banner vision-banner--error" role="alert">
          <AlertTriangle size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />
          {errorMessage}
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
                <span className="spinner" style={{ borderTopColor: '#fff', borderColor: 'rgba(255,255,255,0.35)' }} />
                <span>生成中…</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>生成餐單（{activeServingOpt.label}）</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
