import type { DishRecipe, MenuPlan, RecipeLanguage } from '../types';

export const RECIPE_UI_STRINGS: Record<
  RecipeLanguage,
  {
    ingredientsTitle: string;
    prepTitle: string;
    stepsTitle: string;
    heatLabel: string;
    timeLabel: string;
    donenessLabel: string;
    donenessCheckTitle: string;
    cookingOrderTitle: string;
    shoppingListTitle: string;
    alternativesTitle: string;
    sourceHome: string;
    sourcePantry: string;
    sourceBuy: string;
    spicyYes: string;
    spicyNo: string;
    totalTimePrefix: string;
    budgetPrefix: string;
    minuteUnit: string;
    meal31Label: string;
    meal20Label: string;
    colon: string;
    servingsPrefix: string;
    shareDishBtn: string;
    copyDishBtn: string;
    shareFullBtn: string;
    copyFullBtn: string;
    whatsappFooter: string;
  }
> = {
  'zh-HK': {
    ingredientsTitle: '材料及份量',
    prepTitle: '備料及切法',
    stepsTitle: '詳細步驟',
    heatLabel: '火候',
    timeLabel: '時間',
    donenessLabel: '點判斷煮熟',
    donenessCheckTitle: '整體熟度檢查',
    cookingOrderTitle: '全餐煮食次序（新手同步指南）',
    shoppingListTitle: '需要補買清單',
    alternativesTitle: '唔落街買？手頭材料替代方案',
    sourceHome: '屋企已有',
    sourcePantry: '常備品',
    sourceBuy: '需補買',
    spicyYes: '辣',
    spicyNo: '唔辣',
    totalTimePrefix: '預計全餐時間',
    budgetPrefix: '上限',
    minuteUnit: '分鐘',
    meal31Label: '三餸一湯（4 道）',
    meal20Label: '兩個餸（2 道）',
    colon: '：',
    servingsPrefix: '份量',
    shareDishBtn: 'WhatsApp 分享此菜',
    copyDishBtn: '複製此菜',
    shareFullBtn: 'WhatsApp 分享全餐',
    copyFullBtn: '複製全餐全文',
    whatsappFooter: '—— 由「今晚煮咩餸？」整理，收到即可照住煮',
  },
  en: {
    ingredientsTitle: 'Ingredients & Amounts',
    prepTitle: 'Prep & Cutting',
    stepsTitle: 'Step-by-Step Instructions',
    heatLabel: 'Heat',
    timeLabel: 'Time',
    donenessLabel: 'Doneness cue',
    donenessCheckTitle: 'How to tell it is cooked',
    cookingOrderTitle: 'Full-Meal Cooking Sequence (Parallel Guide)',
    shoppingListTitle: 'Shopping List (Missing Items)',
    alternativesTitle: 'No Shopping? On-Hand Alternatives',
    sourceHome: 'At home',
    sourcePantry: 'Pantry',
    sourceBuy: 'To buy',
    spicyYes: 'Spicy',
    spicyNo: 'Non-spicy',
    totalTimePrefix: 'Est. total time',
    budgetPrefix: 'limit',
    minuteUnit: 'min',
    meal31Label: '3 Dishes + Soup (4)',
    meal20Label: '2 Dishes (2)',
    colon: ': ',
    servingsPrefix: 'Servings',
    shareDishBtn: 'WhatsApp Dish',
    copyDishBtn: 'Copy Dish',
    shareFullBtn: 'Share Full Meal on WhatsApp',
    copyFullBtn: 'Copy Full Meal',
    whatsappFooter: '— Prepared with "What’s for Dinner Tonight?" Ready to cook!',
  },
  id: {
    ingredientsTitle: 'Bahan & Takaran',
    prepTitle: 'Persiapan & Cara Potong',
    stepsTitle: 'Langkah Memasak',
    heatLabel: 'Api',
    timeLabel: 'Waktu',
    donenessLabel: 'Tanda matang',
    donenessCheckTitle: 'Cara memastikan matang',
    cookingOrderTitle: 'Urutan Memasak Lengkap (Panduan Paralel)',
    shoppingListTitle: 'Daftar Belanja Tambahan',
    alternativesTitle: 'Tanpa Belanja? Alternatif Bahan di Rumah',
    sourceHome: 'Ada di rumah',
    sourcePantry: 'Bumbu dapur',
    sourceBuy: 'Perlu beli',
    spicyYes: 'Pedas',
    spicyNo: 'Tidak pedas',
    totalTimePrefix: 'Estimasi waktu',
    budgetPrefix: 'batas',
    minuteUnit: 'menit',
    meal31Label: '3 Lauk + 1 Sup',
    meal20Label: '2 Lauk',
    colon: ': ',
    servingsPrefix: 'Porsi',
    shareDishBtn: 'Kirim via WhatsApp',
    copyDishBtn: 'Salin Resep',
    shareFullBtn: 'Bagikan Semua Menu ke WhatsApp',
    copyFullBtn: 'Salin Semua Menu',
    whatsappFooter: '— Disusun dengan "今晚煮咩餸？", siap langsung dimasak!',
  },
  tl: {
    ingredientsTitle: 'Mga Sangkap at Sukat',
    prepTitle: 'Paghahanda at Paghiwa',
    stepsTitle: 'Mga Hakbang sa Pagluluto',
    heatLabel: 'Apoy',
    timeLabel: 'Oras',
    donenessLabel: 'Palatandaang luto na',
    donenessCheckTitle: 'Paano malalamang luto na',
    cookingOrderTitle: 'Pagkakasunod-sunod ng Pagluluto (Gabay sa Sabayang Luto)',
    shoppingListTitle: 'Kailangang Bilhin',
    alternativesTitle: 'Ayaw Mamili? Kapalit Gamit ang Nasa Bahay',
    sourceHome: 'Nasa bahay',
    sourcePantry: 'Pampalasa',
    sourceBuy: 'Bibilhin',
    spicyYes: 'Maanghang',
    spicyNo: 'Hindi maanghang',
    totalTimePrefix: 'Tinatayang oras',
    budgetPrefix: 'limit',
    minuteUnit: 'min',
    meal31Label: '3 Ulam + 1 Sabaw',
    meal20Label: '2 Ulam',
    colon: ': ',
    servingsPrefix: 'Damihan',
    shareDishBtn: 'I-share sa WhatsApp',
    copyDishBtn: 'Kopyahin ang Ulam',
    shareFullBtn: 'I-share ang Buong Menu sa WhatsApp',
    copyFullBtn: 'Kopyahin ang Buong Menu',
    whatsappFooter: '— Ginawa gamit ang "今晚煮咩餸？", puwedeng sundan agad sa kusina!',
  },
};

function sourceTag(source: 'home' | 'pantry' | 'buy', lang: RecipeLanguage): string {
  const s = RECIPE_UI_STRINGS[lang];
  if (source === 'buy') return `[${s.sourceBuy}]`;
  if (source === 'pantry') return `[${s.sourcePantry}]`;
  return `[${s.sourceHome}]`;
}

export function formatDishText(dish: DishRecipe, lang: RecipeLanguage): string {
  const ui = RECIPE_UI_STRINGS[lang];
  const spiceText = dish.spicy ? ui.spicyYes : ui.spicyNo;

  const lines: string[] = [
    `🍽️ *${dish.slotLabel}：${dish.name}*`,
    `${dish.cuisine} · ${spiceText} · ${dish.servingsLabel} · ~${dish.totalMinutes} min`,
    '',
    `📋 *${ui.ingredientsTitle}*`,
    ...dish.ingredients.map((i) => `• ${i.name} — ${i.amount} ${sourceTag(i.source, lang)}`),
    '',
    `🔪 *${ui.prepTitle}*`,
    ...dish.prep.map((p) => `• ${p}`),
    '',
    `🍳 *${ui.stepsTitle}*`,
    ...dish.steps.map(
      (st) =>
        `${st.stepNumber}. ${st.instruction}\n   🔥 ${ui.heatLabel}: ${st.heat} | ⏱ ${ui.timeLabel}: ${st.duration}\n   ✅ ${ui.donenessLabel}: ${st.donenessCue}`
    ),
    '',
    `✨ *${ui.donenessCheckTitle}*: ${dish.donenessSummary}`,
    '',
    ui.whatsappFooter,
  ];

  return lines.join('\n');
}

export function formatFullMenuText(menu: MenuPlan): string {
  const lang = menu.language;
  const ui = RECIPE_UI_STRINGS[lang];

  const lines: string[] = [
    `🍲 *${menu.menuTitle}*`,
    `${ui.totalTimePrefix}: ~${menu.estimatedTotalMinutes} min (${ui.budgetPrefix}: ${menu.timeBudget} min) · ${menu.dishes[0]?.servingsLabel || `${menu.servings} servings`}`,
    menu.summary,
    '',
  ];

  if (menu.shoppingList.length > 0) {
    lines.push(`🛒 *${ui.shoppingListTitle}*`);
    for (const s of menu.shoppingList) {
      lines.push(`• ${s.item} (${s.amount}) — ${s.reason}`);
    }
    lines.push('');
  }

  if (menu.alternatives.length > 0) {
    lines.push(`💡 *${ui.alternativesTitle}*`);
    for (const alt of menu.alternatives) {
      lines.push(`• ${alt.title}: ${alt.description}`);
    }
    lines.push('');
  }

  lines.push(`⏱️ *${ui.cookingOrderTitle}*`);
  for (const stage of menu.cookingOrder) {
    lines.push(`• [${stage.timeRange}] ${stage.title}: ${stage.detail}`);
  }
  lines.push('');
  lines.push('━━━━━━━━━━━━━━━━━━');
  lines.push('');

  menu.dishes.forEach((dish, idx) => {
    const spiceText = dish.spicy ? ui.spicyYes : ui.spicyNo;
    lines.push(`*${idx + 1}. ${dish.slotLabel}：${dish.name}*`);
    lines.push(`${dish.cuisine} · ${spiceText} · ${dish.servingsLabel} · ~${dish.totalMinutes} min`);
    lines.push('');
    lines.push(`📋 ${ui.ingredientsTitle}:`);
    for (const ing of dish.ingredients) {
      lines.push(`  • ${ing.name} — ${ing.amount} ${sourceTag(ing.source, lang)}`);
    }
    lines.push('');
    lines.push(`🔪 ${ui.prepTitle}:`);
    for (const p of dish.prep) {
      lines.push(`  • ${p}`);
    }
    lines.push('');
    lines.push(`🍳 ${ui.stepsTitle}:`);
    for (const st of dish.steps) {
      lines.push(`${st.stepNumber}) ${st.instruction}`);
      lines.push(`   🔥 ${ui.heatLabel}: ${st.heat} | ⏱ ${ui.timeLabel}: ${st.duration} | ✅ ${ui.donenessLabel}: ${st.donenessCue}`);
    }
    lines.push('');
  });

  lines.push(ui.whatsappFooter);

  return lines.join('\n');
}

export function buildWhatsAppUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
