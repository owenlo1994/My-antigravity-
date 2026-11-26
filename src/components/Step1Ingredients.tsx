import {
  AlertTriangle,
  ArrowRight,
  Camera,
  Check,
  ImagePlus,
  PackageCheck,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, useRef, useState } from 'react';
import { recognizeIngredientsApi } from '../api/client';
import {
  INGREDIENT_SUGGESTION_GROUPS,
  QUICK_PANTRY_SUGGESTIONS,
  type AiStatus,
  type IngredientItem,
  type PantryItem,
  type VisionCandidate,
  type VisionResponse,
} from '../types';
import { generateBuiltInSamplePhoto, readAndCompressImage } from '../utils/image';
import { parseIngredientsText } from '../utils/storage';

interface Step1IngredientsProps {
  ingredients: IngredientItem[];
  onChangeIngredients: (next: IngredientItem[]) => void;
  pantry: PantryItem[];
  onChangePantry: (next: PantryItem[]) => void;
  aiStatus: AiStatus | null;
  onNext: () => void;
  onToast: (message: string) => void;
}

interface PendingVisionReview {
  previewUrl: string;
  response: VisionResponse;
  candidates: VisionCandidate[];
}

export function Step1Ingredients({
  ingredients,
  onChangeIngredients,
  pantry,
  onChangePantry,
  aiStatus,
  onNext,
  onToast,
}: Step1IngredientsProps) {
  const [textInput, setTextInput] = useState('');
  const [pantryInput, setPantryInput] = useState('');
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [visionError, setVisionError] = useState('');
  const [pendingVision, setPendingVision] = useState<PendingVisionReview | null>(null);
  const [visionAddName, setVisionAddName] = useState('');
  const [visionAddQty, setVisionAddQty] = useState('');

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const addParsedIngredients = (rawText: string, fromPhoto = false) => {
    const parsed = parseIngredientsText(rawText);
    if (parsed.length === 0) return;

    const existingMap = new Map(ingredients.map((item) => [item.name.trim().toLowerCase(), item]));
    const updated = [...ingredients];
    let addedCount = 0;

    for (const entry of parsed) {
      const key = entry.name.toLowerCase();
      if (existingMap.has(key)) {
        // Update quantity if newly specified
        if (entry.quantity) {
          const idx = updated.findIndex((x) => x.name.trim().toLowerCase() === key);
          if (idx >= 0 && !updated[idx].quantity) {
            updated[idx] = { ...updated[idx], quantity: entry.quantity };
          }
        }
        continue;
      }

      const newItem: IngredientItem = {
        id: `ing-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: entry.name,
        quantity: entry.quantity,
        fromPhoto,
      };
      updated.push(newItem);
      existingMap.set(key, newItem);
      addedCount += 1;
    }

    onChangeIngredients(updated);
    if (addedCount > 0) {
      onToast(`已加入 ${addedCount} 樣食材`);
    } else {
      onToast('所輸入食材已在清單內');
    }
  };

  const handleTextSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    addParsedIngredients(textInput);
    setTextInput('');
  };

  const handlePhotoFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input value so selecting the same file again still triggers onChange
    e.target.value = '';
    if (!file) return;

    setVisionError('');
    setIsRecognizing(true);

    try {
      const { dataUrl, base64, mimeType } = await readAndCompressImage(file);
      const response = await recognizeIngredientsApi({
        imageBase64: base64,
        mimeType,
        fileName: file.name,
      });

      setPendingVision({
        previewUrl: dataUrl,
        response,
        candidates: response.candidates,
      });
    } catch (err) {
      setVisionError(err instanceof Error ? err.message : '相片辨識失敗，請重試或改為打字輸入。');
    } finally {
      setIsRecognizing(false);
    }
  };

  const handleBuiltInSamplePhoto = async () => {
    setVisionError('');
    setIsRecognizing(true);
    try {
      const sample = generateBuiltInSamplePhoto();
      const response = await recognizeIngredientsApi({
        imageBase64: sample.base64,
        mimeType: sample.mimeType,
        fileName: sample.fileName,
      });
      setPendingVision({
        previewUrl: sample.dataUrl,
        response,
        candidates: response.candidates,
      });
    } catch (err) {
      setVisionError(err instanceof Error ? err.message : '示範相片辨識失敗，請重試。');
    } finally {
      setIsRecognizing(false);
    }
  };

  const updateCandidate = (id: string, patch: Partial<VisionCandidate>) => {
    setPendingVision((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        candidates: prev.candidates.map((c) => {
          if (c.id !== id) return c;
          const next = { ...c, ...patch };
          // Once user actively edits an uncertain name into a clear custom name, keep badge optional or clear warning when confirmed
          if (patch.name !== undefined && c.uncertain && !patch.name.includes('未能確定') && patch.name.trim().length > 0) {
            next.uncertain = false;
            next.confidence = 'high';
            next.note = '已由你手動核對改名';
          }
          return next;
        }),
      };
    });
  };

  const removeCandidate = (id: string) => {
    setPendingVision((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        candidates: prev.candidates.filter((c) => c.id !== id),
      };
    });
  };

  const handleAddCandidateInReview = () => {
    const trimmed = visionAddName.trim();
    if (!trimmed) return;
    setPendingVision((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        candidates: [
          ...prev.candidates,
          {
            id: `manual-cand-${Date.now()}`,
            name: trimmed,
            quantity: visionAddQty.trim(),
            confidence: 'high',
            uncertain: false,
            note: '手動補加',
          },
        ],
      };
    });
    setVisionAddName('');
    setVisionAddQty('');
  };

  const handleConfirmVisionCandidates = () => {
    if (!pendingVision) return;
    const valid = pendingVision.candidates.filter((c) => c.name.trim());
    if (valid.length === 0) {
      setPendingVision(null);
      return;
    }

    const existingMap = new Map(ingredients.map((item) => [item.name.trim().toLowerCase(), item]));
    const nextList = [...ingredients];
    let added = 0;

    for (const c of valid) {
      const cleanName = c.name.trim();
      const key = cleanName.toLowerCase();
      if (existingMap.has(key)) {
        const idx = nextList.findIndex((x) => x.name.trim().toLowerCase() === key);
        if (idx >= 0 && c.quantity.trim()) {
          nextList[idx] = { ...nextList[idx], quantity: c.quantity.trim() };
        }
        continue;
      }
      const item: IngredientItem = {
        id: `ing-photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        quantity: c.quantity.trim(),
        fromPhoto: true,
      };
      nextList.push(item);
      existingMap.set(key, item);
      added += 1;
    }

    onChangeIngredients(nextList);
    setPendingVision(null);
    onToast(`已確認並加入 ${added} 樣相片食材`);
  };

  const updateIngredient = (id: string, patch: Partial<IngredientItem>) => {
    onChangeIngredients(ingredients.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const removeIngredient = (id: string) => {
    onChangeIngredients(ingredients.filter((item) => item.id !== id));
  };

  const togglePantryStock = (id: string) => {
    const target = pantry.find((p) => p.id === id);
    const next = pantry.map((p) => (p.id === id ? { ...p, inStock: !p.inStock } : p));
    onChangePantry(next);
    if (target) {
      onToast(target.inStock ? `已標記「${target.name}」用完` : `已標記「${target.name}」有貨`);
    }
  };

  const addPantryItem = (rawName: string) => {
    const name = rawName.trim();
    if (!name) return;
    const existing = pantry.find((p) => p.name.trim().toLowerCase() === name.toLowerCase());
    if (existing) {
      if (!existing.inStock) {
        onChangePantry(pantry.map((p) => (p.id === existing.id ? { ...p, inStock: true } : p)));
        onToast(`已將「${existing.name}」轉為有貨`);
      } else {
        onToast(`「${existing.name}」已在常備品清單中`);
      }
      return;
    }
    onChangePantry([
      ...pantry,
      {
        id: `pantry-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        inStock: true,
      },
    ]);
    onToast(`已加入常備品「${name}」`);
  };

  const handlePantrySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!pantryInput.trim()) return;
    const items = pantryInput
      .split(/[、,，;；\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const item of items) {
      addPantryItem(item);
    }
    setPantryInput('');
  };

  const removePantryItem = (id: string) => {
    onChangePantry(pantry.filter((p) => p.id !== id));
  };

  const unusedQuickPantry = QUICK_PANTRY_SUGGESTIONS.filter(
    (name) => !pantry.some((p) => p.name.trim() === name)
  );

  const uncertainCount = pendingVision?.candidates.filter((c) => c.uncertain).length ?? 0;

  return (
    <div>
      <section className="page-hero page-hero--compact">
        <p className="page-eyebrow">第一頁・揀食材</p>
        <h1 className="page-title">屋企有咩餸？</h1>
        <p className="page-desc">
          一按揀常見食材、影相辨識或打字輸入，30 秒幫你配好今晚餐單。
        </p>
      </section>

      {/* Photo & Text Input Card */}
      <section className="surface-card" aria-label="輸入食材方式">
        <div className="section-header">
          <h2 className="section-title">影相或打字輸入</h2>
          <span className="section-meta">
            {aiStatus?.aiConfigured ? '支援即時影像辨識' : '示範影像辨識模式'}
          </span>
        </div>

        {/* Hidden file inputs: mobile rear camera + gallery upload */}
        <input
          ref={cameraInputRef}
          id="input-camera-photo"
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: 'none' }}
          onChange={handlePhotoFile}
        />
        <input
          ref={galleryInputRef}
          id="input-upload-photo"
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handlePhotoFile}
        />

        <div className="photo-actions-grid">
          <button
            id="btn-camera-capture"
            type="button"
            className="photo-action-tile"
            disabled={isRecognizing}
            onClick={() => cameraInputRef.current?.click()}
          >
            <span className="photo-action-icon" aria-hidden="true">
              <Camera size={20} />
            </span>
            <span>手機即場影相</span>
            <span className="photo-action-sub">對準雪櫃或食材影低</span>
          </button>

          <button
            id="btn-upload-photo"
            type="button"
            className="photo-action-tile"
            disabled={isRecognizing}
            onClick={() => galleryInputRef.current?.click()}
          >
            <span className="photo-action-icon" aria-hidden="true">
              <ImagePlus size={20} />
            </span>
            <span>上傳相片辨識</span>
            <span className="photo-action-sub">從相簿揀選食材相片</span>
          </button>
        </div>

        <div style={{ marginBottom: 14 }}>
          <button
            id="btn-sample-vision-photo"
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ width: '100%' }}
            disabled={isRecognizing}
            onClick={handleBuiltInSamplePhoto}
          >
            <Sparkles size={14} style={{ color: 'var(--color-primary)' }} />
            <span>雲端一鍵試玩：用內置示範食材相片測試辨識（免上傳檔案）</span>
          </button>
        </div>

        {isRecognizing && (
          <div className="vision-banner vision-banner--live" role="status" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="spinner" aria-hidden="true" />
            <span>正在分析相片入面嘅食材，請稍候…</span>
          </div>
        )}

        {visionError && (
          <div className="error-alert" role="alert">
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{visionError}</span>
          </div>
        )}

        <form onSubmit={handleTextSubmit}>
          <label
            htmlFor="input-ingredients-text"
            style={{ display: 'block', fontSize: 13.5, fontWeight: 500, color: 'var(--color-ink)', marginBottom: 6 }}
          >
            直接打字輸入（用頓號、逗號或斜線隔開，一次過入多樣）
          </label>
          <div className="input-row">
            <input
              id="input-ingredients-text"
              type="text"
              className="text-input"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="例如：雞髀肉、魚柳、牛肉、雞蛋、洋蔥"
            />
            <button id="btn-add-ingredients" type="submit" className="btn btn-primary" disabled={!textInput.trim()}>
              <Plus size={16} />
              <span>加入</span>
            </button>
          </div>
        </form>

        <div className="suggestion-box" aria-label="常見食材一按即選">
          <div className="suggestion-heading">
            <span>常見食材建議（一按即加，再按移除）</span>
            <button
              id="btn-sample-full"
              type="button"
              className="quick-chip quick-chip--accent"
              onClick={() => addParsedIngredients('雞髀肉、魚柳、雞蛋、洋蔥、菜心、番茄')}
            >
              + 一鍵試用 6 樣組合
            </button>
          </div>

          {INGREDIENT_SUGGESTION_GROUPS.map((group) => (
            <div key={group.id} className="suggestion-group">
              <span className="suggestion-group-label">{group.label}</span>
              <div className="quick-example-row" style={{ marginTop: 0 }}>
                {group.items.map((itemName) => {
                  const existing = ingredients.find(
                    (i) => i.name.trim().toLowerCase() === itemName.toLowerCase()
                  );
                  return (
                    <button
                      key={itemName}
                      type="button"
                      data-testid={`suggest-ing-${itemName}`}
                      aria-pressed={Boolean(existing)}
                      className={`quick-chip ${existing ? 'quick-chip--selected' : ''}`}
                      onClick={() => {
                        if (existing) {
                          removeIngredient(existing.id);
                          onToast(`已移除「${itemName}」`);
                        } else {
                          onChangeIngredients([
                            ...ingredients,
                            {
                              id: `ing-sug-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                              name: itemName,
                              quantity: '',
                            },
                          ]);
                          onToast(`已加入「${itemName}」`);
                        }
                      }}
                    >
                      {existing ? <Check size={13} /> : <Plus size={13} />}
                      <span>{itemName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="quick-example-row" style={{ marginTop: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--color-muted)' }}>其他快速測試：</span>
            <button
              id="btn-sample-shortage"
              type="button"
              className="quick-chip"
              onClick={() => {
                onChangeIngredients([
                  { id: `ing-ex-${Date.now()}-1`, name: '雞髀肉', quantity: '2 塊' },
                  { id: `ing-ex-${Date.now()}-2`, name: '洋蔥', quantity: '1 個' },
                ]);
                onToast('已填入少量食材（方便測試食材不足提示）');
              }}
            >
              少量測試（雞髀肉、洋蔥）
            </button>
          </div>
        </div>
      </section>

      {/* Photo Recognition Candidate Review Panel */}
      {pendingVision && (
        <section id="vision-review-panel" className="vision-review-panel" aria-label="相片辨識候選食材核對">
          <div className="vision-review-top">
            <img
              src={pendingVision.previewUrl}
              alt="已上傳嘅食材相片縮圖"
              className="vision-thumb"
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <h2 className="section-title" style={{ fontSize: 19 }}>
                  相片辨識候選食材
                </h2>
                <button
                  type="button"
                  className="btn-icon"
                  aria-label="取消相片辨識結果"
                  onClick={() => setPendingVision(null)}
                >
                  <X size={15} />
                </button>
              </div>
              <p className="helper-note" style={{ marginTop: 4 }}>
                請核對以下候選項目：可以直接<strong>改名</strong>、<strong>填寫份量（選填）</strong>、
                <strong>刪除</strong>或<strong>補加</strong>，確認無誤先加入清單。
              </p>
            </div>
          </div>

          <div
            className={`vision-banner ${
              pendingVision.response.mode === 'live' ? 'vision-banner--live' : 'vision-banner--demo'
            }`}
          >
            {pendingVision.response.fallbackReason || pendingVision.response.summary}
          </div>

          {uncertainCount > 0 && (
            <p className="helper-note" style={{ color: 'var(--color-amber-ink)', marginBottom: 10, fontWeight: 500 }}>
              <AlertTriangle size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              有 {uncertainCount} 項食材未能完全分辨（已用琥珀色框標示），建議先改名或刪除。
            </p>
          )}

          <div className="candidate-list">
            {pendingVision.candidates.map((cand, index) => (
              <div
                key={cand.id}
                data-candidate-index={index}
                data-uncertain={cand.uncertain ? 'true' : 'false'}
                className={`candidate-row ${cand.uncertain ? 'candidate-row--uncertain' : ''}`}
              >
                <div className="candidate-row-head">
                  {cand.uncertain ? (
                    <span className="badge badge--amber">
                      <AlertTriangle size={12} />
                      未能確定・請改名或刪除
                    </span>
                  ) : cand.confidence === 'high' ? (
                    <span className="badge badge--success">
                      <Check size={12} />
                      辨識清晰
                    </span>
                  ) : (
                    <span className="badge badge--neutral">建議核對</span>
                  )}
                  <span style={{ fontSize: 12, color: 'var(--color-muted)' }}>候選 #{index + 1}</span>
                </div>

                <div className="candidate-inputs">
                  <input
                    type="text"
                    className="text-input text-input--compact"
                    aria-label={`候選食材 ${index + 1} 名稱`}
                    value={cand.name}
                    onChange={(e) => updateCandidate(cand.id, { name: e.target.value })}
                    placeholder="食材名稱"
                  />
                  <input
                    type="text"
                    className="text-input text-input--compact"
                    aria-label={`候選食材 ${index + 1} 份量（選填）`}
                    value={cand.quantity}
                    onChange={(e) => updateCandidate(cand.id, { quantity: e.target.value })}
                    placeholder="份量（選填）"
                  />
                  <button
                    type="button"
                    className="btn-icon btn-icon--danger"
                    aria-label={`刪除候選食材 ${cand.name}`}
                    onClick={() => removeCandidate(cand.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                {cand.note && <p className="candidate-note">{cand.note}</p>}
              </div>
            ))}
          </div>

          {/* Add missed ingredient inside photo review */}
          <div
            style={{
              backgroundColor: 'var(--color-surface-soft)',
              borderRadius: 'var(--radius-md)',
              padding: 10,
              marginBottom: 12,
            }}
          >
            <p style={{ margin: '0 0 6px', fontSize: 12.5, fontWeight: 500, color: 'var(--color-body-strong)' }}>
              相片漏咗辨識？直接喺呢度補加：
            </p>
            <div className="candidate-inputs">
              <input
                id="input-vision-add-name"
                type="text"
                className="text-input text-input--compact"
                value={visionAddName}
                onChange={(e) => setVisionAddName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCandidateInReview();
                  }
                }}
                placeholder="補加食材名（如：雞蛋）"
              />
              <input
                id="input-vision-add-qty"
                type="text"
                className="text-input text-input--compact"
                value={visionAddQty}
                onChange={(e) => setVisionAddQty(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCandidateInReview();
                  }
                }}
                placeholder="份量（選填）"
              />
              <button
                id="btn-vision-add-candidate"
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleAddCandidateInReview}
                disabled={!visionAddName.trim()}
              >
                <Plus size={14} />
                補加
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setPendingVision(null)}
            >
              取消
            </button>
            <button
              id="btn-confirm-vision"
              type="button"
              className="btn btn-primary"
              style={{ flex: 1 }}
              onClick={handleConfirmVisionCandidates}
            >
              <Check size={16} />
              <span>確認加入屋企食材清單（{pendingVision.candidates.filter((c) => c.name.trim()).length} 項）</span>
            </button>
          </div>
        </section>
      )}

      {/* Confirmed Ingredients List */}
      <section id="confirmed-ingredients-section" className="surface-soft-card" aria-label="已確認嘅屋企食材">
        <div className="section-header">
          <h2 className="section-title">
            屋企已有食材
            <span className="badge badge--coral-soft">{ingredients.length} 樣</span>
          </h2>
          {ingredients.length > 0 && (
            <button
              id="btn-clear-ingredients"
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                onChangeIngredients([]);
                onToast('已清空食材清單');
              }}
            >
              <RotateCcw size={13} />
              清空
            </button>
          )}
        </div>

        {ingredients.length === 0 ? (
          <div className="empty-state">
            仲未加入任何食材。你可以影相、打字輸入，或者點上面嘅快速範例開始。
          </div>
        ) : (
          <div className="ingredient-list">
            {ingredients.map((item) => (
              <div key={item.id} className="ingredient-row" data-ingredient-name={item.name}>
                <input
                  type="text"
                  className="text-input text-input--compact"
                  aria-label={`食材名稱 ${item.name}`}
                  value={item.name}
                  onChange={(e) => updateIngredient(item.id, { name: e.target.value })}
                  placeholder="食材名稱"
                />
                <input
                  type="text"
                  className="text-input text-input--compact"
                  aria-label={`${item.name} 份量（選填）`}
                  value={item.quantity}
                  onChange={(e) => updateIngredient(item.id, { quantity: e.target.value })}
                  placeholder="份量（選填）"
                />
                <button
                  type="button"
                  className="btn-icon btn-icon--danger"
                  aria-label={`刪除食材 ${item.name}`}
                  onClick={() => removeIngredient(item.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Kitchen Pantry Staples */}
      <section id="pantry-section" className="surface-card" aria-label="廚房常備品">
        <div className="section-header">
          <h2 className="section-title">
            <PackageCheck size={19} style={{ color: 'var(--color-primary)' }} />
            廚房常備品
          </h2>
          <span className="section-meta">
            有貨 {pantry.filter((p) => p.inStock).length} / {pantry.length}
          </span>
        </div>
        <p className="helper-note" style={{ marginTop: 0, marginBottom: 12 }}>
          預設有貨：<strong>米、油、鹽、糖、豉油、薑、蒜、黑胡椒</strong>。用完只需一按切換成「已用完」，食譜會自動提醒補買或提供替代做法。
        </p>

        <div className="pantry-grid pantry-grid--two-col">
          {pantry.map((item) => (
            <div
              key={item.id}
              data-pantry-name={item.name}
              data-pantry-instock={item.inStock ? 'true' : 'false'}
              className={`pantry-row ${item.inStock ? '' : 'pantry-row--out'}`}
            >
              <div className="pantry-name">
                <span className="pantry-name-text">{item.name}</span>
              </div>

              <div className="pantry-controls">
                <button
                  type="button"
                  data-testid={`pantry-toggle-${item.name}`}
                  className={`stock-toggle ${item.inStock ? 'stock-toggle--in' : 'stock-toggle--out'}`}
                  onClick={() => togglePantryStock(item.id)}
                  aria-pressed={item.inStock}
                >
                  {item.inStock ? (
                    <>
                      <Check size={13} />
                      <span>有貨</span>
                    </>
                  ) : (
                    <>
                      <X size={13} />
                      <span>用完</span>
                    </>
                  )}
                </button>

                {!item.isDefault && (
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ width: 30, height: 30, minHeight: 30 }}
                    aria-label={`移除常備品 ${item.name}`}
                    onClick={() => removePantryItem(item.id)}
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handlePantrySubmit} className="input-row">
          <input
            id="input-pantry-add"
            type="text"
            className="text-input text-input--compact"
            value={pantryInput}
            onChange={(e) => setPantryInput(e.target.value)}
            placeholder="加入其他常備品（如：生粉、蠔油、麻油、米酒）"
          />
          <button
            id="btn-add-pantry"
            type="submit"
            className="btn btn-secondary btn-sm"
            disabled={!pantryInput.trim()}
          >
            <Plus size={15} />
            加入
          </button>
        </form>

        {unusedQuickPantry.length > 0 && (
          <div className="quick-example-row">
            <span style={{ fontSize: 12, color: 'var(--color-muted)' }}>一按補加常備品：</span>
            {unusedQuickPantry.slice(0, 8).map((name) => (
              <button
                key={name}
                type="button"
                data-testid={`suggest-pantry-${name}`}
                className="quick-chip"
                onClick={() => addPantryItem(name)}
              >
                + {name}
              </button>
            ))}
          </div>
        )}

        <p className="helper-note" style={{ marginTop: 12 }}>
          系統會自動儲低你嘅食材同常備品狀態，下次再開頁都會記得。
        </p>
      </section>

      {/* Sticky Bottom Navigation */}
      <div className="sticky-footer">
        <div className="sticky-footer-inner">
          <button
            id="btn-go-step-2"
            type="button"
            className="btn btn-primary"
            onClick={onNext}
          >
            <span>
              下一步：揀今餐想點食
              {ingredients.length > 0 ? `（已有 ${ingredients.length} 樣食材）` : ''}
            </span>
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}
