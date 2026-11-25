import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  Globe,
  MessageCircle,
  PlusCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchRecipeCatalogApi } from '../api/client';
import {
  RECIPE_LANGUAGES,
  type DishRecipe,
  type RecipeCatalogResponse,
  type RecipeLanguage,
  type ServingsOption,
} from '../types';
import {
  buildWhatsAppUrl,
  copyToClipboard,
  formatDishText,
  RECIPE_UI_STRINGS,
} from '../utils/whatsapp';
import { Cooking3DStage } from './Cooking3DStage';

interface RecipeLibraryProps {
  servings: ServingsOption;
  language: RecipeLanguage;
  onChangeLanguage: (lang: RecipeLanguage) => void;
  hasActiveMenu: boolean;
  onUseDishInMenu: (dish: DishRecipe) => void;
  onClose: () => void;
  onToast: (msg: string) => void;
}

const SLOT_FILTERS: { key: string; label: string }[] = [
  { key: 'all', label: '全部類別' },
  { key: 'main', label: '主菜' },
  { key: 'veg', label: '蔬菜' },
  { key: 'soup', label: '湯水' },
];

export function RecipeLibrary({
  servings,
  language,
  onChangeLanguage,
  hasActiveMenu,
  onUseDishInMenu,
  onClose,
  onToast,
}: RecipeLibraryProps) {
  const [cuisine, setCuisine] = useState<string>('all');
  const [slot, setSlot] = useState<string>('all');
  const [spicy, setSpicy] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [catalog, setCatalog] = useState<RecipeCatalogResponse | null>(null);
  const [selectedDish, setSelectedDish] = useState<DishRecipe | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  useEffect(() => {
    let active = true;
    fetchRecipeCatalogApi({ cuisine, slot, spicy, q: query, lang: language, servings }).then(
      (res) => {
        if (active) {
          setCatalog(res);
          setSelectedDish((prev) =>
            prev ? res.recipes.find((r) => r.id === prev.id) || prev : null
          );
        }
      }
    );
    return () => {
      active = false;
    };
  }, [cuisine, slot, spicy, query, language, servings]);

  const ui = RECIPE_UI_STRINGS[language];

  const openDish = (dish: DishRecipe) => {
    setSelectedDish(dish);
    setActiveStepIdx(0);
  };

  const handleCopyDish = async (dish: DishRecipe) => {
    const ok = await copyToClipboard(formatDishText(dish, language));
    onToast(ok ? `已複製「${dish.name}」精簡食譜！` : '未能自動複製，請手動選取。');
  };

  const activeStep = selectedDish?.steps[activeStepIdx] || selectedDish?.steps[0];

  return (
    <div id="recipe-library-view">
      <div className="library-top-bar">
        <button
          id="btn-close-library"
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onClose}
        >
          <ArrowLeft size={15} />
          <span>返回規劃</span>
        </button>

        <div className="library-lang-pills" role="tablist" aria-label="食譜庫語言">
          <Globe size={14} style={{ color: 'var(--color-muted)', marginRight: 2 }} />
          {RECIPE_LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              role="tab"
              aria-selected={language === l.code}
              className={`chip-btn ${language === l.code ? 'chip-btn--active' : ''}`}
              onClick={() => onChangeLanguage(l.code)}
            >
              {l.shortLabel}
            </button>
          ))}
        </div>
      </div>

      <section className="page-hero" style={{ marginBottom: 14 }}>
        <p className="page-eyebrow">
          <BookOpen size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
          六大菜系精選食譜庫・每步配 3D 模型
        </p>
        <h1 className="page-title">精簡家常食譜庫（{catalog?.total ?? 64} 款）</h1>
        <p className="page-desc">
          每款菜系均收錄多道地道家常食譜，精簡字句、配實拍食物相片及 3D 點線步驟動畫。
        </p>
      </section>

      {/* Search + Cuisine Tabs */}
      <section className="surface-card" style={{ padding: 14, marginBottom: 16 }}>
        <div className="library-search-row">
          <Search size={16} className="library-search-icon" aria-hidden="true" />
          <input
            id="input-library-search"
            type="text"
            className="text-input library-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋菜名或食材（例：雞翼、魚、番茄、咖喱）"
          />
          {query && (
            <button
              type="button"
              className="btn-icon"
              onClick={() => setQuery('')}
              aria-label="清除搜尋"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="cuisine-tab-strip" role="tablist" aria-label="菜系篩選">
          <button
            type="button"
            role="tab"
            data-cuisine-tab="all"
            aria-selected={cuisine === 'all'}
            className={`cuisine-pill ${cuisine === 'all' ? 'cuisine-pill--active' : ''}`}
            onClick={() => setCuisine('all')}
          >
            全部 <span>{catalog?.total ?? 64}</span>
          </button>
          {(catalog?.cuisines || []).map((c) => (
            <button
              key={c.key}
              type="button"
              role="tab"
              data-cuisine-tab={c.key}
              aria-selected={cuisine === c.key}
              className={`cuisine-pill ${cuisine === c.key ? 'cuisine-pill--active' : ''}`}
              onClick={() => setCuisine(c.key)}
            >
              {c.key} <span>{c.count}</span>
            </button>
          ))}
        </div>

        <div className="library-subfilters">
          <div className="subfilter-group">
            {SLOT_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`chip-btn ${slot === f.key ? 'chip-btn--active' : ''}`}
                onClick={() => setSlot(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="subfilter-group">
            {[
              { key: 'all', label: '辣／唔辣' },
              { key: 'mild', label: '唔辣' },
              { key: 'spicy', label: '辣' },
            ].map((s) => (
              <button
                key={s.key}
                type="button"
                className={`chip-btn ${spicy === s.key ? 'chip-btn--active' : ''}`}
                onClick={() => setSpicy(s.key)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Photo Grid */}
      <section className="library-grid" aria-label="食譜列表">
        {(catalog?.recipes || []).map((dish) => (
          <article
            key={dish.id}
            className="library-card"
            data-library-recipe={dish.id}
            onClick={() => openDish(dish)}
          >
            <div className="library-card-media">
              {dish.photoUrl && (
                <img src={dish.photoUrl} alt={dish.name} loading="lazy" className="dish-photo-img" />
              )}
              <span className="photo-pill photo-pill--tl">{dish.cuisine}</span>
              <span className="photo-pill photo-pill--tr">
                <Clock size={11} /> {dish.totalMinutes}m
              </span>
            </div>
            <div className="library-card-body">
              <div className="dish-badge-row" style={{ marginBottom: 4 }}>
                <span className="badge badge--coral">{dish.slotLabel}</span>
                {dish.spicy && (
                  <span className="badge badge--error">
                    <Flame size={10} /> {ui.spicyYes}
                  </span>
                )}
              </div>
              <h3 className="library-card-title">{dish.name}</h3>
              <p className="library-card-tag">{dish.summary}</p>
            </div>
          </article>
        ))}

        {catalog && catalog.recipes.length === 0 && (
          <div className="surface-soft-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 28 }}>
            找不到符合條件嘅食譜，試下清除搜尋字眼或切換菜系。
          </div>
        )}
      </section>

      {/* Dish Detail Modal with Photo + 3D Dots & Lines Model */}
      {selectedDish && (
        <div
          id="library-dish-modal"
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="library-dish-title"
          onClick={() => setSelectedDish(null)}
        >
          <div className="modal-sheet modal-sheet--wide" onClick={(e) => e.stopPropagation()}>
            <div className="section-header" style={{ marginBottom: 10 }}>
              <div>
                <div className="dish-badge-row" style={{ marginBottom: 4 }}>
                  <span className="badge badge--coral">{selectedDish.slotLabel}</span>
                  <span className="badge badge--neutral">{selectedDish.cuisine}</span>
                  <span className="badge badge--neutral">~{selectedDish.totalMinutes} min</span>
                  <span className="badge badge--neutral">{selectedDish.servingsLabel}</span>
                </div>
                <h2 id="library-dish-title" className="modal-title" style={{ margin: 0 }}>
                  {selectedDish.name}
                </h2>
                <p className="dish-summary" style={{ marginTop: 2 }}>
                  {selectedDish.summary}
                </p>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setSelectedDish(null)}
                aria-label="關閉食譜"
              >
                <X size={16} />
              </button>
            </div>

            {/* Dual Visual Panel: Real Photo + Animated 3D Dots & Lines Stage */}
            <div className="dual-visual-grid">
              <div className="dish-photo-frame">
                {selectedDish.photoUrl && (
                  <img src={selectedDish.photoUrl} alt={selectedDish.name} className="dish-photo-img" />
                )}
                <span className="photo-pill photo-pill--bl">實拍參考</span>
              </div>
              <Cooking3DStage
                anim={activeStep?.anim || 'stirfry'}
                heat={activeStep?.heat}
                duration={activeStep?.duration}
                cue={activeStep?.donenessCue}
                lang={language}
                compact
              />
            </div>

            {/* Compact Ingredients */}
            <div className="recipe-subblock" style={{ marginTop: 12 }}>
              <h3 className="recipe-subhead">{ui.ingredientsTitle}</h3>
              <div className="ing-compact-grid">
                {selectedDish.ingredients.map((ing, i) => (
                  <div key={`${ing.name}-${i}`} className="ing-compact-chip">
                    <span className="ing-compact-name">{ing.name}</span>
                    <span className="ing-compact-amt">{ing.amount}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Steps synced to 3D Stage */}
            <div className="recipe-subblock" style={{ marginTop: 12 }}>
              <h3 className="recipe-subhead">
                <Sparkles size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                {ui.stepsTitle}（點選步驟睇 3D 動作）
              </h3>
              <ol className="step-list step-list--compact">
                {selectedDish.steps.map((st, idx) => {
                  const isCurrent = idx === activeStepIdx;
                  return (
                    <li
                      key={st.stepNumber}
                      className={`step-card step-card--interactive ${isCurrent ? 'step-card--active' : ''}`}
                      onClick={() => setActiveStepIdx(idx)}
                    >
                      <div className="step-card-top">
                        <span className="step-badge-num">{st.stepNumber}</span>
                        <p className="step-instruction">{st.instruction}</p>
                      </div>
                      <div className="step-inline-meta">
                        <span className="meta-dot-pill meta-dot-pill--coral">{st.heat}</span>
                        <span className="meta-dot-pill">{st.duration}</span>
                        <span className="meta-dot-pill meta-dot-pill--teal">
                          <CheckCircle2 size={11} /> {st.donenessCue}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="dish-share-row" style={{ marginTop: 14 }}>
              <button
                id="btn-use-library-dish"
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  onUseDishInMenu(selectedDish);
                  setSelectedDish(null);
                }}
              >
                <PlusCircle size={15} />
                <span>{hasActiveMenu ? '換入今晚餐單' : '用呢道菜起餐單'}</span>
              </button>
              <a
                href={buildWhatsAppUrl(formatDishText(selectedDish, language))}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-sm"
              >
                <MessageCircle size={14} />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleCopyDish(selectedDish)}
              >
                <Copy size={14} />
                <span>{ui.copyDishBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
