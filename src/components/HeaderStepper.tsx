import { BookOpen, Check, Info, X } from 'lucide-react';
import { useState } from 'react';
import type { AiStatus, StepId } from '../types';

interface HeaderStepperProps {
  currentStep: StepId;
  hasGeneratedMenu: boolean;
  showLibrary: boolean;
  onToggleLibrary: () => void;
  onNavigateStep: (step: StepId) => void;
  aiStatus: AiStatus | null;
}

const STEPS: Array<{ id: StepId; label: string }> = [
  { id: 1, label: '揀食材' },
  { id: 2, label: '揀口味' },
  { id: 3, label: '開飯食譜' },
];

export function HeaderStepper({
  currentStep,
  hasGeneratedMenu,
  showLibrary,
  onToggleLibrary,
  onNavigateStep,
  aiStatus,
}: HeaderStepperProps) {
  const [showModeModal, setShowModeModal] = useState(false);

  const isLive = Boolean(aiStatus?.aiConfigured);

  return (
    <>
      <header className="top-header">
        <div className="top-header-inner">
          <div className="brand-row">
            <button
              type="button"
              className="brand-lockup"
              onClick={() => onNavigateStep(1)}
              aria-label="返回第一頁：今晚煮咩餸？"
            >
              <span className="brand-emblem" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 64 64" fill="none">
                  <path
                    d="M14 35h36c0 10-7.5 16-18 16S14 45 14 35Z"
                    fill="#cc785c"
                    fillOpacity="0.18"
                    stroke="#141413"
                    strokeWidth="3.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M10 35h44"
                    stroke="#141413"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M23 26c0-3.5 2.5-4.5 2.5-8M32 24c0-3.5 2.5-4.5 2.5-8M41 26c0-3.5 2.5-4.5 2.5-8"
                    stroke="#cc785c"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span>
                <span className="brand-title">今晚煮咩餸？</span>
                <span className="brand-sub">圖解・3D 步驟・6 菜系</span>
              </span>
            </button>

            <div className="header-actions-right">
              <button
                id="btn-open-library"
                type="button"
                className={`mode-pill ${showLibrary ? 'mode-pill--coral' : ''}`}
                onClick={onToggleLibrary}
              >
                <BookOpen size={13} aria-hidden="true" />
                <span>食譜庫</span>
              </button>

              <button
                id="btn-mode-status"
                type="button"
                className={`mode-pill ${isLive ? 'mode-pill--live' : 'mode-pill--demo'}`}
                onClick={() => setShowModeModal(true)}
                aria-label={isLive ? `AI 模式 (${aiStatus?.provider})` : '示範模式說明'}
              >
                <span className="mode-dot" aria-hidden="true" />
                <span className="mode-pill-text">{isLive ? 'AI' : '示範'}</span>
                <Info size={12} aria-hidden="true" />
              </button>
            </div>
          </div>

          <nav className="stepper" aria-label="步驟導覽">
            {STEPS.map((step) => {
              const isActive = !showLibrary && currentStep === step.id;
              const isCompleted =
                step.id < currentStep || (step.id === 3 && hasGeneratedMenu && currentStep !== 3);
              const isDisabled = step.id === 3 && !hasGeneratedMenu;

              return (
                <button
                  key={step.id}
                  id={`step-nav-${step.id}`}
                  type="button"
                  disabled={isDisabled}
                  className={`step-tab ${isActive ? 'step-tab--active' : ''} ${
                    isCompleted ? 'step-tab--completed' : ''
                  }`}
                  onClick={() => onNavigateStep(step.id)}
                  aria-current={isActive ? 'step' : undefined}
                >
                  <span className="step-num" aria-hidden="true">
                    {isCompleted && !isActive ? <Check size={12} strokeWidth={2.5} /> : step.id}
                  </span>
                  <span>{step.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {showModeModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mode-modal-title"
          onClick={() => setShowModeModal(false)}
        >
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="section-header" style={{ marginBottom: 8 }}>
              <h2 id="mode-modal-title" className="modal-title" style={{ margin: 0 }}>
                {isLive ? '已接通即時 AI 服務' : '目前為示範模式（未設定 AI 金鑰）'}
              </h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setShowModeModal(false)}
                aria-label="關閉視窗"
              >
                <X size={16} />
              </button>
            </div>

            {isLive ? (
              <p className="helper-note" style={{ fontSize: 14, color: 'var(--color-body)' }}>
                伺服器已安全載入 <strong>{aiStatus?.provider}</strong>（模型：
                <code>{aiStatus?.model}</code>），支援真實相片食材辨識、AI 度身訂造食譜及四語即時翻譯。
              </p>
            ) : (
              <>
                <p className="helper-note" style={{ fontSize: 14, color: 'var(--color-body)' }}>
                  伺服器尚未偵測到 <code>GEMINI_API_KEY</code> 或 <code>OPENAI_API_KEY</code>
                  ，系統現正以<strong>示範模式</strong>運行：
                </p>
                <ul className="prep-list" style={{ marginTop: 10, marginBottom: 12 }}>
                  <li>手動輸入、常備品記存、餐單規格、多菜系辣度、時間上限、四語切換同 WhatsApp 分享均可完整使用。</li>
                  <li>相片功能會回傳示範候選食材（含「未能確定」標示），方便測試改名、刪除及補加流程。</li>
                  <li>如要啟用真實影像辨識同即時 AI 生成，請於專案根目錄新增 <code>.env</code> 並重啟伺服器：</li>
                </ul>
                <pre className="code-snippet">
{`# 複製 .env.example 為 .env，二選一填入伺服器金鑰：
GEMINI_API_KEY=你的_Gemini_API_金鑰
# 或
OPENAI_API_KEY=你的_OpenAI_API_金鑰`}
                </pre>
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowModeModal(false)}
              >
                明白
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
