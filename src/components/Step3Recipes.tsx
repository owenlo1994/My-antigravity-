import {
  AlertTriangle,
  ArrowLeft,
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
  ShoppingBag,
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

interface Step3RecipesProps {
  menu: MenuPlan;
  language: RecipeLanguage;
  isTranslating: boolean;
  fallbackReason?: string;
  onChangeLanguage: (lang: RecipeLanguage) => void;
  onBackToStep2: () => void;
  onBackToStep1: () => void;
  onRegenerate: () => void;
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
  isRegenerating,
  onToast,
}: Step3RecipesProps) {
  const [waPreview, setWaPreview] = useState<{ title: string; text: string; url: string } | null>(
    null
  );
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

  const renderSourceBadge = (source: 'home' | 'pantry' | 'buy') => {
    if (source === 'buy') {
      return <span className="badge badge--amber">{ui.sourceBuy}</span>;
    }
    if (source === 'pantry') {
      return <span className="badge badge--neutral">{ui.sourcePantry}</span>;
    }
    return <span className="badge badge--success">{ui.sourceHome}</span>;
  };

  return (
    <div>
      <section className="page-hero">
        <p className="page-eyebrow">第三頁・今晚餐單同食譜</p>
        <h1 className="page-title">{menu.menuTitle}</h1>
        <p className="page-desc">
          可隨時切換四種語言畀家人或家傭睇，一鍵 WhatsApp 分享單道菜或全餐，亦支援複製全文。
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
            切換食譜及分享語言（菜名、材料同步驟同步翻譯）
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

      {/* Menu Overview + Full Meal Share Actions */}
      <section className="menu-overview-card" aria-label="餐單總覽與全餐分享">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
          <span className={`badge ${menu.mode === 'live' ? 'badge--teal' : 'badge--amber'}`}>
            {menu.mode === 'live' ? `即時 AI 生成 (${menu.provider})` : '示範模式・香港家常食譜引擎'}
          </span>
          <button
            id="btn-regenerate-menu"
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onRegenerate}
            disabled={isRegenerating}
          >
            <RefreshCw size={14} />
            重新生成
          </button>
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
          <span>預覽 WhatsApp 完整訊息內容（方便雲端檢查）</span>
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

      {/* Full-Meal Cooking Order Timeline */}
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

      {/* Individual Dish Recipe Cards */}
      <section aria-label="各道菜詳細食譜">
        {menu.dishes.map((dish, idx) => {
          const dishText = formatDishText(dish, language);
          const dishWaUrl = buildWhatsAppUrl(dishText);

          return (
            <article
              key={dish.id || `${dish.slot}-${idx}`}
              className="dish-recipe-card"
              data-recipe-slot={dish.slot}
            >
              <header className="dish-recipe-head">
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
                  <span className="badge badge--neutral">~{dish.totalMinutes} min</span>
                </div>

                <h2 className="dish-name">{dish.name}</h2>
                <p className="dish-summary">{dish.summary}</p>

                <div className="dish-share-row">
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
                    <span>預覽訊息</span>
                  </button>
                </div>
              </header>

              {/* Ingredients */}
              <div className="recipe-subblock">
                <h3 className="recipe-subhead">{ui.ingredientsTitle}</h3>
                <ul className="recipe-ing-list">
                  {dish.ingredients.map((ing, i) => (
                    <li key={`${ing.name}-${i}`} className="recipe-ing-item">
                      <span className="recipe-ing-name">
                        <span>{ing.name}</span>
                        {renderSourceBadge(ing.source)}
                      </span>
                      <span className="recipe-ing-amount">{ing.amount}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Prep & Cutting */}
              <div className="recipe-subblock">
                <h3 className="recipe-subhead">{ui.prepTitle}</h3>
                <ul className="prep-list">
                  {dish.prep.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>

              {/* Numbered Cooking Steps */}
              <div className="recipe-subblock">
                <h3 className="recipe-subhead">{ui.stepsTitle}</h3>
                <ol className="step-list">
                  {dish.steps.map((step) => (
                    <li key={step.stepNumber} className="step-card">
                      <div className="step-card-top">
                        <span className="step-badge-num">{step.stepNumber}</span>
                        <p className="step-instruction">{step.instruction}</p>
                      </div>
                      <div className="step-meta-pills">
                        <span className="badge badge--coral-soft">
                          <Flame size={12} />
                          {ui.heatLabel}
                          {ui.colon}
                          {step.heat}
                        </span>
                        <span className="badge badge--neutral">
                          <Clock size={12} />
                          {ui.timeLabel}
                          {ui.colon}
                          {step.duration}
                        </span>
                      </div>
                      <p className="step-doneness">
                        <CheckCircle2 size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                        <strong>
                          {ui.donenessLabel}
                          {ui.colon}
                        </strong>
                        {step.donenessCue}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Overall Doneness Summary */}
              <div className="doneness-summary-box">
                <strong>
                  {ui.donenessCheckTitle}
                  {ui.colon}
                </strong>
                {dish.donenessSummary}
              </div>
            </article>
          );
        })}
      </section>

      {/* Modify Shortcut Card */}
      <section className="surface-soft-card" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 13.5, color: 'var(--color-muted)' }}>
          想換其他菜系、轉時間預算，或者加減屋企食材？
        </span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            id="btn-modify-step-1"
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onBackToStep1}
          >
            返回改食材
          </button>
          <button
            id="btn-modify-step-2"
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onBackToStep2}
          >
            調整菜系／時間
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

      {/* Hidden accessible note if demo mode */}
      {menu.mode === 'demo' && (
        <p className="helper-note" style={{ textAlign: 'center', marginTop: 8 }}>
          <AlertTriangle size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
          示範模式食譜由內置香港家常食譜引擎生成；於伺服器設定 GEMINI_API_KEY 或 OPENAI_API_KEY 即可啟用即時 AI 創意食譜與影像辨識。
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
              以下係將會直接傳送去 WhatsApp 嘅完整內容（收件人收到即可照住煮）：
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
