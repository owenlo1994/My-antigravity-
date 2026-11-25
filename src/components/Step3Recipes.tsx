import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  Flame,
  Globe,
  Lightbulb,
  ListOrdered,
  MessageCircle,
  RefreshCw,
  Shuffle,
  ShoppingBag,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  RECIPE_LANGUAGES,
  type DishRecipe,
  type MenuPlan,
  type RecipeLanguage,
} from '../types';
import {
  buildWhatsAppUrl,
  copyToClipboard,
  formatDishText,
  formatFullMenuText,
  RECIPE_UI_STRINGS,
} from '../utils/whatsapp';
import { Cooking3DStage } from './Cooking3DStage';

interface Step3RecipesProps {
  menu: MenuPlan;
  language: RecipeLanguage;
  isTranslating: boolean;
  fallbackReason?: string;
  onChangeLanguage: (lang: RecipeLanguage) => void;
  onBackToStep2: () => void;
  onBackToStep1: () => void;
  onRegenerate: () => void;
  onSwapDish: (dish: DishRecipe) => void;
  onOpenLibrary: () => void;
  isRegenerating: boolean;
  onToast: (message: string) => void;
}

export function Step3Recipes({
  menu,
  language,
  isTranslating,
  fallbackReason,
  onChangeLanguage,
  onBackToStep2,
  onBackToStep1,
  onRegenerate,
  onSwapDish,
  onOpenLibrary,
  isRegenerating,
  onToast,
}: Step3RecipesProps) {
  const [waPreview, setWaPreview] = useState<{ title: string; text: string; url: string } | null>(
    null
  );
  const [activeSteps, setActiveSteps] = useState<Record<string, number>>({});
  const ui = RECIPE_UI_STRINGS[language];
  const fullText = formatFullMenuText(menu);
  const fullWhatsAppUrl = buildWhatsAppUrl(fullText);

  const handleCopyFull = async () => {
    const ok = await copyToClipboard(fullText);
    onToast(ok ? '已複製全餐食譜全文！可直接貼上發送。' : '未能自動複製，請手動選取文字。');
  };

  const handleCopyDish = async (dish: DishRecipe) => {
    const text = formatDishText(dish, language);
    const ok = await copyToClipboard(text);
    onToast(ok ? `已複製「${dish.name}」食譜！` : '未能自動複製，請手動選取文字。');
  };

  const renderSourceDot = (source: 'home' | 'pantry' | 'buy') => {
    if (source === 'buy') {
      return <span className="badge badge--amber badge--xs">{ui.sourceBuy}</span>;
    }
    if (source === 'pantry') {
      return <span className="badge badge--neutral badge--xs">{ui.sourcePantry}</span>;
    }
    return <span className="badge badge--success badge--xs">{ui.sourceHome}</span>;
  };

  return (
    <div>
      <section className="page-hero page-hero--compact">
        <p className="page-eyebrow">第三頁・精簡圖解食譜</p>
        <h1 className="page-title">{menu.menuTitle}</h1>
        <p className="page-desc">
          每道菜附實拍相片＋3D 點線步驟動畫，點選步驟即時睇動作；隨時一按換菜或切換四語。
        </p>
      </section>

      {/* 4-Language Instant Switcher */}
      <section aria-label="食譜語言切換" style={{ marginBottom: 14 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 6,
            fontSize: 13,
            color: 'var(--color-muted)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 500 }}>
            <Globe size={14} />
            四語即時切換（繁中／EN／Indo／Filipino）
          </span>
          {isTranslating && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--color-primary)' }}>
              <span className="spinner" style={{ width: 13, height: 13 }} />
              翻譯中…
            </span>
          )}
        </div>
        <div className="lang-switcher" role="tablist" aria-label="食譜語言">
          {RECIPE_LANGUAGES.map((lang) => {
            const active = language === lang.code;
            return (
              <button
                key={lang.code}
                id={`lang-btn-${lang.code}`}
                type="button"
                role="tab"
                aria-selected={active}
                disabled={isTranslating}
                className={`lang-btn ${active ? 'lang-btn--active' : ''}`}
                onClick={() => onChangeLanguage(lang.code)}
              >
                {lang.label}
              </button>
            );
          })}
        </div>
      </section>

      {fallbackReason && (
        <div className="vision-banner vision-banner--demo" role="status">
          {fallbackReason}
        </div>
      )}

      {/* Menu Overview + Quick Jump + Full Meal Share */}
      <section className="menu-overview-card" aria-label="餐單總覽與全餐分享">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
          <span className={`badge ${menu.mode === 'live' ? 'badge--teal' : 'badge--amber'}`}>
            {menu.mode === 'live' ? `即時 AI (${menu.provider})` : '精選 6 菜系食譜庫'}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onOpenLibrary}
            >
              <BookOpen size={14} />
              食譜庫
            </button>
            <button
              id="btn-regenerate-menu"
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onRegenerate}
              disabled={isRegenerating}
            >
              <RefreshCw size={14} />
              換一組
            </button>
          </div>
        </div>

        <p className="menu-overview-summary">{menu.summary}</p>

        <div className="menu-stat-row">
          <span className="badge badge--coral-soft badge--wrap" data-testid="estimated-total-time">
            <Clock size={13} style={{ flexShrink: 0 }} />
            <span>
              {language === 'zh-HK'
                ? `${ui.totalTimePrefix}：約 ${menu.estimatedTotalMinutes} ${ui.minuteUnit}（${ui.budgetPrefix} ${menu.timeBudget} ${ui.minuteUnit}）`
                : `${ui.totalTimePrefix}: ~${menu.estimatedTotalMinutes} ${ui.minuteUnit} (${ui.budgetPrefix} ${menu.timeBudget} ${ui.minuteUnit})`}
            </span>
          </span>
          <span className="badge badge--neutral" data-testid="menu-servings-badge">
            <Users size={13} />
            {menu.servingsLabel || menu.dishes[0]?.servingsLabel || `${menu.servings} 人份`}
          </span>
          <span className="badge badge--neutral">
            {menu.mealType === '3_1' ? ui.meal31Label : ui.meal20Label}
          </span>
        </div>

        {/* Dish quick-jump strip */}
        <div className="dish-jump-strip" aria-label="快速跳至各道菜">
          {menu.dishes.map((d) => (
            <a key={d.slot} href={`#dish-card-${d.slot}`} className="dish-jump-pill">
              <span className="dish-jump-slot">{d.slotLabel}</span>
              <span className="dish-jump-name">{d.name}</span>
            </a>
          ))}
        </div>

        <div className="share-action-row">
          <a
            id="btn-whatsapp-full-top"
            href={fullWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp"
          >
            <MessageCircle size={17} />
            <span>{ui.shareFullBtn}</span>
          </a>
          <button
            id="btn-copy-full"
            type="button"
            className="btn btn-secondary"
            onClick={handleCopyFull}
          >
            <Copy size={16} />
            <span>{ui.copyFullBtn}</span>
          </button>
        </div>

        <button
          id="btn-preview-wa-full"
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ width: '100%', marginTop: 8, border: '1px solid var(--color-hairline)' }}
          onClick={() =>
            setWaPreview({
              title: 'WhatsApp 全餐分享訊息預覽',
              text: fullText,
              url: fullWhatsAppUrl,
            })
          }
        >
          <Eye size={14} />
          <span>預覽 WhatsApp 完整訊息</span>
        </button>
      </section>

      {/* Shortage Alert: Shopping List + Zero-Shopping Alternatives */}
      {(menu.shortageDetected || menu.shoppingList.length > 0 || menu.alternatives.length > 0) && (
        <section id="shortage-section" className="shortage-card" aria-label="補買清單與替代方案">
          <h2 className="shortage-title">
            <ShoppingBag size={19} />
            {ui.shoppingListTitle}
          </h2>

          {menu.shoppingList.length > 0 && (
            <ul className="shortage-list">
              {menu.shoppingList.map((s, idx) => (
                <li key={`${s.item}-${idx}`} className="shortage-item">
                  <div className="shortage-item-head">
                    <span>{s.item}</span>
                    <span className="badge badge--amber">{s.amount}</span>
                  </div>
                  <div className="shortage-item-reason">{s.reason}</div>
                </li>
              ))}
            </ul>
          )}

          {menu.alternatives.length > 0 && (
            <div className="alternatives-box">
              <h3 className="alternatives-heading">
                <Lightbulb size={15} />
                {ui.alternativesTitle}
              </h3>
              {menu.alternatives.map((alt, idx) => (
                <div key={`${alt.title}-${idx}`} className="alternative-item">
                  <p className="alternative-title">{alt.title}</p>
                  <p className="alternative-desc">{alt.description}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Compact Parallel Full-Meal Cooking Order */}
      <section id="cooking-order-section" className="timeline-card" aria-label="全餐煮食次序">
        <div className="section-header" style={{ marginBottom: 4 }}>
          <h2 className="section-title">
            <ListOrdered size={19} style={{ color: 'var(--color-primary)' }} />
            {ui.cookingOrderTitle}
          </h2>
        </div>

        <div className="timeline-list">
          {menu.cookingOrder.map((stage, idx) => (
            <div key={`${stage.timeRange}-${idx}`} className="timeline-item">
              <span className="timeline-time">{stage.timeRange}</span>
              <div>
                <p className="timeline-title">{stage.title}</p>
                <p className="timeline-detail">{stage.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Individual Dish Recipe Cards — Real Photo + Interactive 3D Dots & Lines Stage */}
      <section aria-label="各道菜精簡食譜">
        {menu.dishes.map((dish, idx) => {
          const dishText = formatDishText(dish, language);
          const dishWaUrl = buildWhatsAppUrl(dishText);
          const activeIdx = Math.min(
            activeSteps[dish.slot] ?? 0,
            Math.max(0, dish.steps.length - 1)
          );
          const currentStep = dish.steps[activeIdx] || dish.steps[0];

          return (
            <article
              key={`${dish.slot}-${dish.id || idx}`}
              id={`dish-card-${dish.slot}`}
              className="dish-recipe-card"
              data-recipe-slot={dish.slot}
            >
              {/* Header: Badges + Title + Action Bar */}
              <header className="dish-recipe-head">
                <div className="dish-head-top">
                  <div className="dish-badge-row">
                    <span className="badge badge--coral">{dish.slotLabel}</span>
                    <span className="badge badge--neutral">{dish.cuisine}</span>
                    <span className={`badge ${dish.spicy ? 'badge--error' : 'badge--teal'}`}>
                      {dish.spicy ? (
                        <>
                          <Flame size={11} /> {ui.spicyYes}
                        </>
                      ) : (
                        ui.spicyNo
                      )}
                    </span>
                    <span className="badge badge--neutral">{dish.servingsLabel}</span>
                    <span className="badge badge--neutral">~{dish.totalMinutes}m</span>
                  </div>

                  <button
                    type="button"
                    data-testid={`swap-dish-${dish.slot}`}
                    className="btn btn-secondary btn-sm swap-dish-btn"
                    onClick={() => {
                      setActiveSteps((prev) => ({ ...prev, [dish.slot]: 0 }));
                      onSwapDish(dish);
                    }}
                  >
                    <Shuffle size={13} />
                    <span>換一道菜</span>
                  </button>
                </div>

                <h2 className="dish-name">{dish.name}</h2>
                <p className="dish-summary">{dish.summary}</p>
              </header>

              {/* Visual Media Row: Real Food Photography + Animated 3D Dots & Lines Model */}
              <div className="dual-visual-grid">
                <div className="dish-photo-frame">
                  {dish.photoUrl && (
                    <img
                      src={dish.photoUrl}
                      alt={dish.name}
                      className="dish-photo-img"
                    />
                  )}
                  <span className="photo-pill photo-pill--bl">成品實拍</span>
                </div>

                <Cooking3DStage
                  anim={currentStep?.anim || 'stirfry'}
                  heat={currentStep?.heat}
                  duration={currentStep?.duration}
                  cue={currentStep?.donenessCue}
                  lang={language}
                />
              </div>

              {/* Scannable Compact Ingredients Grid */}
              <div className="recipe-subblock">
                <h3 className="recipe-subhead">{ui.ingredientsTitle}</h3>
                <ul className="ing-compact-grid">
                  {dish.ingredients.map((ing, i) => (
                    <li key={`${ing.name}-${i}`} className="ing-compact-chip">
                      <span className="ing-compact-left">
                        <span className="ing-compact-name">{ing.name}</span>
                        {renderSourceDot(ing.source)}
                      </span>
                      <span className="ing-compact-amt">{ing.amount}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Interactive Concise Steps (tap step to drive 3D dots & lines animation) */}
              <div className="recipe-subblock">
                <div className="steps-header-row">
                  <h3 className="recipe-subhead" style={{ margin: 0 }}>
                    <Sparkles size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                    {ui.stepsTitle}
                  </h3>
                  <span className="steps-hint">
                    {language === 'zh-HK' ? '點選步驟切換 3D 模型' : 'Tap step for 3D guide'}
                  </span>
                </div>

                <ol className="step-list step-list--compact">
                  {dish.steps.map((step, sIdx) => {
                    const isSelected = sIdx === activeIdx;
                    return (
                      <li
                        key={step.stepNumber}
                        data-step-btn={`${dish.slot}-${step.stepNumber}`}
                        className={`step-card step-card--interactive ${
                          isSelected ? 'step-card--active' : ''
                        }`}
                        onClick={() =>
                          setActiveSteps((prev) => ({ ...prev, [dish.slot]: sIdx }))
                        }
                      >
                        <div className="step-card-top">
                          <span className="step-badge-num">{step.stepNumber}</span>
                          <p className="step-instruction">{step.instruction}</p>
                        </div>
                        <div className="step-inline-meta">
                          <span className="meta-dot-pill meta-dot-pill--coral">
                            <Flame size={11} /> {step.heat}
                          </span>
                          <span className="meta-dot-pill">
                            <Clock size={11} /> {step.duration}
                          </span>
                          <span className="meta-dot-pill meta-dot-pill--teal">
                            <CheckCircle2 size={11} /> {step.donenessCue}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Dish Share Row */}
              <div className="dish-share-row" style={{ marginTop: 12 }}>
                <a
                  data-testid={`whatsapp-dish-${dish.slot}`}
                  href={dishWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp btn-sm"
                >
                  <MessageCircle size={15} />
                  <span>{ui.shareDishBtn}</span>
                </a>
                <button
                  type="button"
                  data-testid={`copy-dish-${dish.slot}`}
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleCopyDish(dish)}
                >
                  <Copy size={14} />
                  <span>{ui.copyDishBtn}</span>
                </button>
                <button
                  type="button"
                  data-testid={`preview-wa-dish-${dish.slot}`}
                  className="btn btn-ghost btn-sm"
                  style={{ border: '1px solid var(--color-hairline)' }}
                  onClick={() =>
                    setWaPreview({
                      title: `WhatsApp 單道菜預覽｜${dish.name}`,
                      text: dishText,
                      url: dishWaUrl,
                    })
                  }
                >
                  <Eye size={14} />
                  <span>預覽</span>
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Modify Shortcut Card */}
      <section className="surface-soft-card" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 13.5, color: 'var(--color-muted)' }}>
          想轉菜系、調份量，或者喺食譜庫慢慢揀？
        </span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            id="btn-modify-step-1"
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onBackToStep1}
          >
            改食材
          </button>
          <button
            id="btn-modify-step-2"
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onBackToStep2}
          >
            改菜系／份量
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onOpenLibrary}
          >
            <BookOpen size={14} />
            瀏覽食譜庫
          </button>
        </div>
      </section>

      {/* Sticky Bottom Action Bar */}
      <div className="sticky-footer">
        <div className="sticky-footer-inner">
          <button
            id="btn-back-step-2"
            type="button"
            className="btn btn-secondary"
            onClick={onBackToStep2}
          >
            <ArrowLeft size={16} />
            <span>返回修改</span>
          </button>

          <a
            id="btn-whatsapp-full-sticky"
            href={fullWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp"
          >
            <MessageCircle size={17} />
            <span>{ui.shareFullBtn}</span>
          </a>
        </div>
      </div>

      {menu.mode === 'demo' && (
        <p className="helper-note" style={{ textAlign: 'center', marginTop: 8 }}>
          <AlertTriangle size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
          內置 6 大菜系精簡食譜庫即時生成；亦可於伺服器設定 GEMINI_API_KEY 或 OPENAI_API_KEY 啟用 AI 影像辨識。
        </p>
      )}

      {waPreview && (
        <div
          id="whatsapp-preview-modal"
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-preview-title"
          onClick={() => setWaPreview(null)}
        >
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="section-header" style={{ marginBottom: 8 }}>
              <h2 id="wa-preview-title" className="modal-title" style={{ margin: 0, fontSize: 20 }}>
                {waPreview.title}
              </h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setWaPreview(null)}
                aria-label="關閉預覽"
              >
                <X size={16} />
              </button>
            </div>
            <p className="helper-note" style={{ marginTop: 0 }}>
              精簡版 WhatsApp 訊息，收件人一睇即煮：
            </p>
            <div className="whatsapp-preview-box">{waPreview.text}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <a
                href={waPreview.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
                style={{ flex: 1 }}
              >
                <MessageCircle size={16} />
                <span>開啟 WhatsApp 傳送</span>
              </a>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={async () => {
                  const ok = await copyToClipboard(waPreview.text);
                  onToast(ok ? '已複製 WhatsApp 訊息全文！' : '請手動選取複製');
                }}
              >
                <Copy size={15} />
                <span>複製全文</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
