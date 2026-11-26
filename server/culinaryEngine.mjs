/**
 * Hong Kong Home-Cooking Culinary Engine (Demo Mode & Fallback)
 * Generates authentic, beginner-friendly menus with strict time budgets,
 * pantry stock awareness, shortage & on-hand alternative guidance, parallel cooking order,
 * real food photos, 3D dot-line step animations, and complete 4-language output (zh-HK, en, id, tl).
 */
import {
  ALL_CURATED_RECIPES,
  CUISINE_COUNTS,
  localizeCuratedRecipe,
  queryRecipeCatalog,
} from './recipes/index.mjs';
import {
  buildCompactCookingOrder,
  buildUserKeySets,
  getSwapRecipeForSlot,
  inferStepAnim,
  pickBestCuratedRecipe,
  resolveDishPhotoUrl,
} from './recipes/matcher.mjs';

export {
  ALL_CURATED_RECIPES,
  CUISINE_COUNTS,
  getSwapRecipeForSlot,
  inferStepAnim,
  localizeCuratedRecipe,
  queryRecipeCatalog,
  resolveDishPhotoUrl,
};

export const SUPPORTED_LANGS = ['zh-HK', 'en', 'id', 'tl'];

export const CUISINES = [
  '廣東菜',
  '日本菜',
  '東南亞菜',
  '意大利菜',
  '美國菜',
  '其他西餐',
  '由食材決定',
];

const CUISINE_NAMES = {
  廣東菜: { 'zh-HK': '廣東菜', en: 'Cantonese', id: 'Masakan Kanton', tl: 'Cantonese' },
  日本菜: { 'zh-HK': '日本菜', en: 'Japanese', id: 'Masakan Jepang', tl: 'Japanese' },
  東南亞菜: { 'zh-HK': '東南亞菜', en: 'Southeast Asian', id: 'Asia Tenggara', tl: 'Southeast Asian' },
  意大利菜: { 'zh-HK': '意大利菜', en: 'Italian', id: 'Masakan Italia', tl: 'Italian' },
  美國菜: { 'zh-HK': '美國菜', en: 'American', id: 'Masakan Amerika', tl: 'American' },
  其他西餐: { 'zh-HK': '其他西餐', en: 'Western', id: 'Masakan Barat', tl: 'Western' },
  由食材決定: { 'zh-HK': '由食材決定', en: 'Chef Pick', id: 'Pilihan Bahan', tl: 'Ayon sa Sangkap' },
};

const SLOT_LABELS = {
  main1: { 'zh-HK': '主菜一', en: 'Main Dish 1', id: 'Lauk Utama 1', tl: 'Pangunahing Ulam 1' },
  main2: { 'zh-HK': '主菜二', en: 'Main Dish 2', id: 'Lauk Utama 2', tl: 'Pangunahing Ulam 2' },
  main: { 'zh-HK': '主菜', en: 'Main Dish', id: 'Lauk Utama', tl: 'Pangunahing Ulam' },
  veg: { 'zh-HK': '蔬菜', en: 'Vegetable Dish', id: 'Sayuran', tl: 'Gulay' },
  soup: { 'zh-HK': '湯水', en: 'Soup', id: 'Sup', tl: 'Sabaw' },
};

const SERVINGS_META = {
  '1': {
    scale: 0.55,
    labels: { 'zh-HK': '1 人份', en: '1 serving', id: '1 porsi', tl: 'Para sa 1 tao' },
  },
  '2': {
    scale: 1,
    labels: { 'zh-HK': '2 人份', en: '2 servings', id: '2 porsi', tl: 'Para sa 2 tao' },
  },
  '3-4': {
    scale: 1.75,
    labels: { 'zh-HK': '3–4 人份', en: '3–4 servings', id: '3–4 porsi', tl: 'Para sa 3–4 tao' },
  },
  '5-7': {
    scale: 2.75,
    labels: { 'zh-HK': '5–7 人份', en: '5–7 servings', id: '5–7 porsi', tl: 'Para sa 5–7 tao' },
  },
};

function getServingsMeta(servings) {
  return SERVINGS_META[String(servings)] || SERVINGS_META['2'];
}

function formatScaledNum(val, unitHint) {
  const u = (unitHint || '').toLowerCase();
  // Grams & ml: round to clean kitchen increments (10g / 50ml)
  if (u.includes('克') || u === 'g') {
    return String(Math.max(50, Math.round(val / 10) * 10));
  }
  if (u.includes('毫升') || u === 'ml') {
    return String(Math.max(100, Math.round(val / 50) * 50));
  }
  // Spoons: round to nearest 0.5
  if (['湯匙', '茶匙', 'tbsp', 'tsp', 'sdm', 'sdt', 'kutsara', 'kutsarita'].some((k) => u.includes(k))) {
    const rounded = Math.max(0.5, Math.round(val * 2) / 2);
    return Number.isInteger(rounded) ? String(rounded) : String(rounded);
  }
  // Discrete items (eggs, tomatoes, fillets, thighs, pieces)
  return String(Math.max(1, Math.round(val)));
}

function scaleAmountString(rawText, scale) {
  if (!rawText || scale === 1) return rawText;
  let text = String(rawText);

  // Handle "半個 / 半斤 / 半茶匙 / 1/2 / 1/4" fractions cleanly
  if (scale !== 1) {
    text = text.replace(/\b1\/2\b/g, () => {
      const scaled = 0.5 * scale;
      if (scaled < 0.4) return '1/4';
      if (scaled < 0.75) return '1/2';
      const r = Math.round(scaled * 2) / 2;
      return Number.isInteger(r) ? String(r) : String(r);
    });
    text = text.replace(/\b1\/4\b/g, () => (scale >= 2.2 ? '1/2' : scale >= 1.5 ? '1/2' : '1/4'));
    if (scale >= 1.5) {
      text = text
        .replace(/約?半斤/g, scale >= 2.5 ? '約 1 斤半' : '約 1 斤')
        .replace(/半個/g, scale >= 2.5 ? '1.5 個' : '1 個')
        .replace(/半茶匙/g, scale >= 2.5 ? '1.5 茶匙' : '1 茶匙');
    } else if (scale < 0.8) {
      text = text.replace(/約?半斤/g, '約 1/3 斤');
    }
  }

  // Scale numeric values followed by known units (preserving Indonesian comma decimals)
  return text.replace(
    /(\d+(?:[.,]\d+)?)\s*(克|毫升|湯匙|茶匙|塊|條|隻|個|扎|瓣|片|盒|g|ml|tbsp|tsp|sdm|sdt|kutsara|kutsarita|eggs|fillets|thighs|medium|prawns|cloves|slices|bunch|head|pack|potong|fillet|butir|buah|ikat|siung|piraso|tali|butil|kubo)/gi,
    (_full, numStr, unit) => {
      const hasComma = numStr.includes(',');
      const base = parseFloat(numStr.replace(',', '.'));
      if (Number.isNaN(base)) return _full;
      const out = formatScaledNum(base * scale, unit);
      const formatted = hasComma ? out.replace('.', ',') : out;
      const sep = /^[a-z]/i.test(unit) && (unit === 'g' || unit === 'ml') ? '' : ' ';
      return `${formatted}${sep}${unit}`;
    }
  );
}

const HEAT_LABELS = {
  high: { 'zh-HK': '大火', en: 'High heat', id: 'Api besar', tl: 'Malakas na apoy' },
  medHigh: { 'zh-HK': '中大火', en: 'Medium-high heat', id: 'Api sedang-besar', tl: 'Katamtaman-malakas na apoy' },
  med: { 'zh-HK': '中火', en: 'Medium heat', id: 'Api sedang', tl: 'Katamtamang apoy' },
  medLow: { 'zh-HK': '中細火', en: 'Medium-low heat', id: 'Api sedang-kecil', tl: 'Katamtaman-mahinang apoy' },
  low: { 'zh-HK': '細火', en: 'Low heat', id: 'Api kecil', tl: 'Mahinang apoy' },
  off: { 'zh-HK': '熄火餘溫', en: 'Heat off (residual heat)', id: 'Matikan api (panas sisa)', tl: 'Patayin ang apoy (natitirang init)' },
};

/**
 * Rich ingredient catalog with Hong Kong Cantonese aliases, beginner cutting prep,
 * and reliable doneness cues in all 4 languages.
 */
const INGREDIENT_CATALOG = [
  {
    key: 'chicken_thigh',
    category: 'protein',
    proteinGroup: 'chicken',
    aliases: ['雞髀肉', '雞腿肉', '雞扒', '雞脾肉', '雞髀', '雞肉', '雞胸', '雞胸肉', '雞翼', '雞件', '雞', 'chicken', 'chicken thigh'],
    defaultAmount: { 'zh-HK': '250 克（約 2 塊）', en: '250g (about 2 thighs)', id: '250g (sekitar 2 potong)', tl: '250g (mga 2 piraso)' },
    names: { 'zh-HK': '雞髀肉', en: 'Chicken thigh', id: 'Paha ayam tanpa tulang', tl: 'Hita ng manok (boneless)' },
    cutPrep: {
      'zh-HK': '洗淨用廚房紙印乾水分，修去多餘厚油，切成約 3 厘米均勻一口件（厚度一致最易同時熟）',
      en: 'Rinse and pat dry thoroughly with paper towels; trim excess fat and cut into even 3 cm bite-sized pieces',
      id: 'Cuci bersih dan keringkan dengan tisu dapur; buang lemak berlebih lalu potong dadu ukuran 3 cm agar matang merata',
      tl: 'Hugasan at punasan nang tuyo gamit ang paper towel; alisin ang sobrang taba at hiwain nang pantay-pantay sa 3 cm na piraso',
    },
    doneness: {
      'zh-HK': '用筷子篤入最厚一塊雞肉，流出清澈肉汁、切開中間完全無粉紅血絲即熟',
      en: 'Pierce the thickest piece with a chopstick or fork — juices should run clear with zero pink inside',
      id: 'Tusuk potongan paling tebal dengan sumpit atau garpu — cairan yang keluar harus bening dan bagian dalam tidak merah muda',
      tl: 'Tusukin ng chopstick o tinidor ang pinakamakapal na piraso — dapat malinaw ang katas at walang bahid ng rosas o dugo sa loob',
    },
  },
  {
    key: 'fish_fillet',
    category: 'protein',
    proteinGroup: 'fish',
    aliases: ['魚柳', '龍脷柳', '龍利柳', '三文魚', '三文魚柳', '鱈魚', '鯇魚', '魚片', '白魚柳', '石斑', '倉魚', '魚', 'fish', 'fish fillet', 'salmon'],
    defaultAmount: { 'zh-HK': '240 克（約 2 條）', en: '240g (about 2 fillets)', id: '240g (sekitar 2 fillet)', tl: '240g (mga 2 piraso)' },
    names: { 'zh-HK': '魚柳', en: 'Fish fillet', id: 'Fillet ikan', tl: 'Fish fillet (laman ng isda)' },
    cutPrep: {
      'zh-HK': '完全解凍後用廚房紙徹底印乾兩面水分（防煎時彈油黏鑊），斜切成約 4 厘米闊厚片',
      en: 'Ensure fully thawed, pat both sides completely dry with paper towels (prevents sticking/splattering), and slice into 4 cm wide pieces',
      id: 'Pastikan cair sempurna, keringkan kedua sisi dengan tisu dapur agar tidak lengket, lalu potong serong lebar sekitar 4 cm',
      tl: 'Siguraduhing lusaw na nang tuluyan, punasang mabuti ang magkabilang panig ng paper towel para hindi dumikit, at hiwain nang pahalang sa 4 cm lapad',
    },
    doneness: {
      'zh-HK': '魚肉由半透明轉為全不透明雪白色，用筷子輕撥呈完整瓣狀輕鬆分離即熟',
      en: 'Flesh turns completely opaque white throughout and flakes apart easily when gently nudged with chopsticks or a fork',
      id: 'Daging ikan berubah putih pekat seluruhnya dan mudah terpisah saat ditekan ringan dengan sumpit',
      tl: 'Magiging ganap na puti (hindi na malinaw) ang laman at madaling mahimay kapag marahang tinusok ng chopstick o tinidor',
    },
  },
  {
    key: 'beef',
    category: 'protein',
    proteinGroup: 'beef',
    aliases: ['牛肉', '肥牛', '牛柳', '牛肉片', '牛扒', '牛腩', '牛', 'beef'],
    defaultAmount: { 'zh-HK': '220 克', en: '220g', id: '220g', tl: '220g' },
    names: { 'zh-HK': '牛肉片', en: 'Sliced beef', id: 'Irisan daging sapi', tl: 'Hiwang karne ng baka' },
    cutPrep: {
      'zh-HK': '逆住肉紋切成約 3 毫米薄片，用廚房紙印乾血水後醃味會更嫩滑',
      en: 'Slice thinly (3 mm) against the grain and blot dry with paper towels for tender results',
      id: 'Iris tipis sekitar 3 mm melawan serat daging, lalu keringkan ringan dengan tisu dapur agar empuk',
      tl: 'Hiwain nang manipis (3 mm) salungat sa hibla ng karne at punasan ng paper towel para malambot',
    },
    doneness: {
      'zh-HK': '牛肉表面完全轉成褐色、剛剛好無生血色即可熄火（避免炒太耐變韌）',
      en: 'Beef turns completely browned on the outside with no raw red remaining — remove promptly to stay tender',
      id: 'Daging sapi berubah kecokelatan merata tanpa bagian merah mentah — segera angkat agar tetap empuk',
      tl: 'Kapag tuluyan nang nagkulay kayumanggi ang karne at wala nang hilaw na pula — hanguin agad para hindi tumigas',
    },
  },
  {
    key: 'pork',
    category: 'protein',
    proteinGroup: 'pork',
    aliases: ['豬肉', '豬扒', '梅頭', '五花腩', '排骨', '肉碎', '免治豬肉', '瘦肉', '豬柳', '豬頸肉', '豬', 'pork'],
    defaultAmount: { 'zh-HK': '240 克', en: '240g', id: '240g', tl: '240g' },
    names: { 'zh-HK': '梅頭豬肉片', en: 'Pork collar slices', id: 'Irisan daging babi', tl: 'Hiwang karne ng baboy' },
    cutPrep: {
      'zh-HK': '洗淨印乾，切成約 4 毫米薄片或 2.5 厘米小件，方便快熟入味',
      en: 'Rinse, pat dry, and slice into 4 mm slices or 2.5 cm pieces for quick, even cooking',
      id: 'Cuci bersih, keringkan, lalu iris setebal 4 mm atau potong 2,5 cm agar cepat matang dan meresap',
      tl: 'Hugasan, punasan nang tuyo, at hiwain sa 4 mm manipis o 2.5 cm na piraso para mabilis maluto',
    },
    doneness: {
      'zh-HK': '豬肉完全轉灰白色、切開中心無任何粉紅色及血水即熟',
      en: 'Pork turns completely opaque pale grey-white with zero pink at the center',
      id: 'Daging babi berubah putih keabu-abuan pekat dan tidak ada warna merah muda di bagian tengah',
      tl: 'Ganap nang maputi ang gitna ng karne at wala nang kulay rosas o dugo',
    },
  },
  {
    key: 'shrimp',
    category: 'protein',
    proteinGroup: 'seafood',
    aliases: ['蝦', '蝦仁', '中蝦', '大蝦', '海蝦', '魷魚', '帶子', 'shrimp', 'prawn'],
    defaultAmount: { 'zh-HK': '220 克（約 12 隻）', en: '220g (about 12 prawns)', id: '220g (sekitar 12 ekor)', tl: '220g (mga 12 piraso)' },
    names: { 'zh-HK': '蝦仁', en: 'Prawns', id: 'Udang kupas', tl: 'Hipon' },
    cutPrep: {
      'zh-HK': '去殼挑去蝦背腸泥，洗淨用廚房紙印乾水分，在蝦背輕劃一刀更易捲曲入味',
      en: 'Peel, devein, pat dry, and make a shallow slit along the back so they curl and season evenly',
      id: 'Kupas kulit dan buang kotoran punggung udang, keringkan, lalu belah tipis punggungnya',
      tl: 'Balatan, tanggalin ang bituka sa likod, punasan nang tuyo, at hiwaan nang mababaw ang likod',
    },
    doneness: {
      'zh-HK': '蝦身捲成「C」字形並全部轉為橘紅色不透明即熟（捲成「O」形代表過火）',
      en: 'Prawns curl into a loose C-shape and turn completely opaque pink-orange (avoid tight O-shape)',
      id: 'Udang melengkung membentuk huruf C dan seluruhnya berubah oranye kemerahan pekat',
      tl: 'Kumulot nang parang letrang C at naging ganap na kulay kahel-rosas ang buong katawan',
    },
  },
  {
    key: 'egg',
    category: 'egg_tofu',
    aliases: ['雞蛋', '蛋', '蛋液', '鴨蛋', 'egg', 'eggs'],
    defaultAmount: { 'zh-HK': '2 隻', en: '2 eggs', id: '2 butir', tl: '2 piraso' },
    names: { 'zh-HK': '雞蛋', en: 'Eggs', id: 'Telur ayam', tl: 'Itlog' },
    cutPrep: {
      'zh-HK': '打入碗中加少許清水（約 1 茶匙），用筷子充分打散至蛋白蛋黃完全融合',
      en: 'Crack into a bowl with 1 tsp water and beat well with chopsticks until yolk and white are fully blended',
      id: 'Pecahkan ke mangkuk, tambah 1 sdt air, kocok lepas hingga kuning dan putih telur tercampur rata',
      tl: 'Basagin sa mangkok na may 1 kutsaritang tubig at batihin nang mabuti hanggang maghalo ang pula at puti',
    },
    doneness: {
      'zh-HK': '蛋花完全凝固呈嫩黃色絲狀或塊狀，無透明生蛋白即熟',
      en: 'Egg sets into soft golden ribbons/curds with no translucent raw white remaining',
      id: 'Telur matang membentuk serabut kuning lembut tanpa bagian putih bening mentah',
      tl: 'Buo na ang itlog at ginintuang dilaw na, wala nang malinaw na hilaw na puti',
    },
  },
  {
    key: 'tofu',
    category: 'egg_tofu',
    aliases: ['豆腐', '滑豆腐', '硬豆腐', '布包豆腐', '玉子豆腐', 'tofu'],
    defaultAmount: { 'zh-HK': '1 盒（約 300 克）', en: '1 pack (300g)', id: '1 kotak (300g)', tl: '1 pakete (300g)' },
    names: { 'zh-HK': '豆腐', en: 'Tofu', id: 'Tahu', tl: 'Tokwa / Tofu' },
    cutPrep: {
      'zh-HK': '輕輕沖洗後瀝水印乾，切成約 2.5 厘米方塊，動作輕手防碎',
      en: 'Rinse gently, drain well, and cut carefully into 2.5 cm cubes',
      id: 'Bilas perlahan, tiriskan, lalu potong dadu 2,5 cm dengan hati-hati agar tidak hancur',
      tl: 'Banlawan nang marahan, patuluin, at hiwain nang maingat sa 2.5 cm na kubo',
    },
    doneness: {
      'zh-HK': '豆腐表面微金黃、中心熱透冒煙即熟',
      en: 'Lightly golden on the outside and piping hot through the center',
      id: 'Bagian luar sedikit keemasan dan panas merata sampai ke dalam',
      tl: 'Bahagyang ginintuan ang labas at mainit na mainit hanggang sa gitna',
    },
  },
  {
    key: 'choy_sum',
    category: 'vegetable',
    aliases: ['菜心', '菜芯', '油菜', 'choy sum', 'choi sum'],
    defaultAmount: { 'zh-HK': '300 克（約半斤）', en: '300g (1 bunch)', id: '300g (1 ikat)', tl: '300g (1 tali)' },
    names: { 'zh-HK': '菜心', en: 'Choy sum', id: 'Sawi manis (Choy Sum)', tl: 'Choy sum (Petsay Tsino)' },
    cutPrep: {
      'zh-HK': '切去底部約 1.5 厘米較老菜頭，用清水浸洗乾淨瀝水，將粗菜梗同菜葉分開切約 5 厘米段',
      en: 'Trim 1.5 cm from the tough base, rinse thoroughly, drain, and cut into 5 cm lengths separating thick stems from leaves',
      id: 'Potong 1,5 cm pangkal batang yang keras, cuci bersih, tiriskan, lalu potong 5 cm sambil memisahkan batang tebal dan daun',
      tl: 'Putulin ang 1.5 cm matigas na puno, hugasan nang mabuti, patuluin, at hiwain sa 5 cm habang nakahiwalay ang tangkay sa dahon',
    },
    doneness: {
      'zh-HK': '菜梗轉成鮮翠綠色、微透亮、用筷子夾起微彎但仍保持爽脆即熟',
      en: 'Stems turn bright emerald green, slightly glossy, and crisp-tender when bent or tasted',
      id: 'Batang berubah hijau cerah mengilap dan renyah-empuk saat dicicipi',
      tl: 'Matingkad na berde na ang tangkay, makintab, at malutong-lambot kapag kinagat',
    },
  },
  {
    key: 'broccoli',
    category: 'vegetable',
    aliases: ['西蘭花', '花椰菜', '椰菜花', 'broccoli'],
    defaultAmount: { 'zh-HK': '1 個（約 300 克）', en: '1 head (300g)', id: '1 bonggol (300g)', tl: '1 ulo (300g)' },
    names: { 'zh-HK': '西蘭花', en: 'Broccoli', id: 'Brokoli', tl: 'Broccoli' },
    cutPrep: {
      'zh-HK': '切開成一口大小花蕾（約 3 厘米），菜梗刨去外層硬皮再切薄片，用淡鹽水浸 3 分鐘後沖淨',
      en: 'Cut into 3 cm bite-sized florets, peel and slice the stem thinly, soak briefly in salted water and rinse clean',
      id: 'Potong kuntum ukuran 3 cm, kupas kulit keras batangnya lalu iris tipis, bilas bersih',
      tl: 'Hiwain sa 3 cm na piraso, balatan at hiwain nang manipis ang tangkay, banlawan nang mabuti',
    },
    doneness: {
      'zh-HK': '花蕾轉深翠綠色、用筷子可以輕鬆篤入花梗微脆即熟',
      en: 'Florets turn vivid green and stalks are easily pierced with a fork while still crisp-tender',
      id: 'Kuntum hijau cerah dan batang mudah ditusuk garpu namun tetap renyah',
      tl: 'Matingkad na berde at madaling matusok ng tinidor ang tangkay ngunit malutong pa rin',
    },
  },
  {
    key: 'leafy_green',
    category: 'vegetable',
    aliases: ['芥蘭', '白菜', '小白菜', '娃娃菜', '生菜', '唐生菜', '通菜', '菠菜', '油麥菜', '豆苗', '椰菜', '西洋菜', '青菜', '蔬菜', 'lettuce', 'cabbage', 'spinach', 'bok choy', 'gai lan'],
    defaultAmount: { 'zh-HK': '300 克（約半斤）', en: '300g (1 bunch)', id: '300g (1 ikat)', tl: '300g (1 tali)' },
    names: { 'zh-HK': '時令青菜', en: 'Fresh leafy greens', id: 'Sayuran hijau segar', tl: 'Sariwang madahong gulay' },
    cutPrep: {
      'zh-HK': '切去菜頭並逐片洗淨泥沙，瀝乾水分後切成約 5 厘米段（粗梗與嫩葉分開）',
      en: 'Trim root ends, wash leaves thoroughly, drain well, and cut into 5 cm pieces keeping stems separate from leaves',
      id: 'Buang pangkalnya, cuci bersih daun satu per satu, tiriskan, lalu potong 5 cm (pisahkan batang dan daun)',
      tl: 'Putulin ang puno, hugasan nang mabuti ang dahon, patuluin, at hiwain sa 5 cm (ihiwalay ang tangkay sa dahon)',
    },
    doneness: {
      'zh-HK': '菜葉軟身轉鮮綠、菜梗爽脆無生草味即熟',
      en: 'Leaves are freshly wilted and bright green, stems crisp-tender with no raw bite',
      id: 'Daun layu segar berwarna hijau cerah dan batang matang renyah',
      tl: 'Malambot at matingkad na berde ang dahon, malutong-lambot ang tangkay',
    },
  },
  {
    key: 'onion',
    category: 'aromatic',
    aliases: ['洋蔥', '洋葱', '紫洋蔥', '乾蔥', 'onion', 'onions'],
    defaultAmount: { 'zh-HK': '1 個（約 150 克）', en: '1 medium onion (150g)', id: '1 buah bawang bombay (150g)', tl: '1 katamtamang sibuyas (150g)' },
    names: { 'zh-HK': '洋蔥', en: 'Onion', id: 'Bawang bombay', tl: 'Sibuyas' },
    cutPrep: {
      'zh-HK': '去頭尾剝皮，對半切開後順紋切成約 1 厘米寬條（保留口感唔會炒爛）',
      en: 'Peel, halve, and slice lengthwise into 1 cm strips so they stay sweet and crisp-tender',
      id: 'Kupas, belah dua, lalu iris memanjang selebar 1 cm agar tetap manis dan tidak hancur',
      tl: 'Balatan, hatiin sa gitna, at hiwain nang pahaba sa 1 cm lapad para matamis at hindi madurog',
    },
    doneness: {
      'zh-HK': '洋蔥邊緣微焦香、整體轉半透明帶甜味即熟',
      en: 'Edges turn lightly caramelized and slices become translucent and sweet',
      id: 'Tepi bawang sedikit kecokelatan dan irisannya menjadi bening serta harum manis',
      tl: 'Bahagyang ginintuan ang gilid at naging malinaw at matamis ang sibuyas',
    },
  },
  {
    key: 'tomato',
    category: 'soup_veg',
    aliases: ['番茄', '蕃茄', '西紅柿', '車厘茄', 'tomato', 'tomatoes'],
    defaultAmount: { 'zh-HK': '2 個（約 250 克）', en: '2 medium tomatoes (250g)', id: '2 buah tomat sedang (250g)', tl: '2 katamtamang kamatis (250g)' },
    names: { 'zh-HK': '番茄', en: 'Tomatoes', id: 'Tomat segar', tl: 'Kamatis' },
    cutPrep: {
      'zh-HK': '洗淨去綠色蒂頭，先切半再切成 6 至 8 件楔形厚角（厚切滾湯更出味不易散爛）',
      en: 'Wash, remove cores, and cut each tomato into 6–8 thick wedges so they release sweet juice without turning mushy',
      id: 'Cuci bersih, buang pangkalnya, lalu potong masing-masing menjadi 6–8 bagian tebal agar sari manisnya keluar',
      tl: 'Hugasan, alisin ang tangkay, at hiwain ang bawat isa sa 6–8 makakapal na piraso para lumabas ang tamis',
    },
    doneness: {
      'zh-HK': '番茄皮微捲起、果肉變軟並釋出自然橘紅色甜汁即煮出味',
      en: 'Tomato skins curl slightly and flesh softens, releasing a rich reddish-orange sweet broth',
      id: 'Kulit tomat sedikit mengelupas, daging melunak, dan kuah berubah kemerahan harum',
      tl: 'Bahagyang kumulot ang balat ng kamatis, lumambot ang laman, at pumula-kahel ang sabaw',
    },
  },
  {
    key: 'potato',
    category: 'soup_veg',
    aliases: ['薯仔', '馬鈴薯', '土豆', '紅蘿蔔', '蘿蔔', '冬瓜', '節瓜', '粟米', '白蘿蔔', 'potato', 'carrot'],
    defaultAmount: { 'zh-HK': '200 克', en: '200g', id: '200g', tl: '200g' },
    names: { 'zh-HK': '根莖／瓜類食材', en: 'Root vegetable / gourd', id: 'Umbi / labu', tl: 'Gulay na ugat / upo' },
    cutPrep: {
      'zh-HK': '刨皮洗淨，滾刀切成約 2.5 厘米小塊（細塊更快煮腍）',
      en: 'Peel, rinse, and cut into even 2.5 cm chunks so they cook tender faster',
      id: 'Kupas, cuci bersih, lalu potong ukuran 2,5 cm agar lebih cepat empuk',
      tl: 'Balatan, hugasan, at hiwain sa 2.5 cm na piraso para mas mabilis lumambot',
    },
    doneness: {
      'zh-HK': '用筷子可以輕鬆穿透塊心即代表煮腍',
      en: 'Easily pierced right through the center with a chopstick or fork',
      id: 'Mudah ditusuk sampai ke tengah dengan sumpit atau garpu',
      tl: 'Madaling matusok hanggang gitna gamit ang chopstick o tinidor',
    },
  },
  {
    key: 'mushroom',
    category: 'vegetable',
    aliases: ['冬菇', '蘑菇', '鮮冬菇', '本菇', '金針菇', '秀珍菇', '菇', '杏鮑菇', 'mushroom', 'mushrooms'],
    defaultAmount: { 'zh-HK': '150 克', en: '150g', id: '150g', tl: '150g' },
    names: { 'zh-HK': '鮮菇', en: 'Fresh mushrooms', id: 'Jamur segar', tl: 'Sariwang kabute' },
    cutPrep: {
      'zh-HK': '用濕廚紙抹淨或快手沖洗瀝乾，去硬蒂後切成約 5 毫米厚片',
      en: 'Wipe clean or rinse quickly, trim tough stems, and slice into 5 mm slices',
      id: 'Bersihkan, buang pangkal kerasnya, lalu iris setebal 5 mm',
      tl: 'Linisin, putulin ang matigas na puno, at hiwain sa 5 mm manipis',
    },
    doneness: {
      'zh-HK': '菇片略微收水軟身、邊緣煎至金黃散發菇香即熟',
      en: 'Mushrooms soften slightly with golden-brown edges and rich aroma',
      id: 'Jamur menyusut sedikit, tepi kecokelatan, dan harum',
      tl: 'Bahagyang lumambot, ginintuan ang gilid, at mabango na',
    },
  },
];

function matchCatalogItem(rawName) {
  const normalized = String(rawName || '').trim().toLowerCase();
  if (!normalized) return null;

  const formatMatch = (item) => ({
    ...item,
    displayNameZh: String(rawName).trim(),
    // Preserve exact user Chinese name if it's more specific (e.g., 芥蘭 instead of generic 時令青菜)
    names: {
      ...item.names,
      'zh-HK':
        item.key === 'leafy_green' || item.key === 'potato'
          ? String(rawName).trim()
          : item.names['zh-HK'],
    },
  });

  // Pass 1: exact alias match across all items (prevents "雞蛋" from matching 1-char "雞")
  for (const item of INGREDIENT_CATALOG) {
    for (const alias of item.aliases) {
      if (normalized === alias.toLowerCase()) {
        return formatMatch(item);
      }
    }
  }

  // Pass 2: longest contained alias match (e.g. "去骨雞髀肉" -> "雞髀肉" over "雞")
  let bestItem = null;
  let bestLen = 0;
  for (const item of INGREDIENT_CATALOG) {
    for (const alias of item.aliases) {
      const a = alias.toLowerCase();
      if (normalized.includes(a) && a.length > bestLen) {
        bestItem = item;
        bestLen = a.length;
      }
    }
  }
  if (bestItem) {
    return formatMatch(bestItem);
  }

  // Fallback heuristic for arbitrary Hong Kong ingredients not in catalog
  const meatHints = ['肉', '牛', '豬', '雞', '鴨', '鵝', '羊', '魚', '蝦', '蟹', '蜆', '魷', '帶子', '墨魚', '腸', '扒', '腩', '排骨', '柳'];
  const vegHints = ['菜', '瓜', '豆', '菇', '荀', '筍', '蘭', '茄', '椒', '芹', '苗', '菠', '芥', '生菜', '西蘭花', '椰菜'];
  const soupHints = ['瓜', '蘿蔔', '粟米', '番茄', '薯', '紫菜', '蛋', '豆腐'];

  const isProtein = meatHints.some((k) => normalized.includes(k));
  const isVeg = !isProtein && vegHints.some((k) => normalized.includes(k));
  const isSoupVeg = !isProtein && soupHints.some((k) => normalized.includes(k));

  const trimmed = String(rawName).trim();
  return {
    key: `custom_${trimmed}`,
    category: isProtein ? 'protein' : isVeg ? 'vegetable' : isSoupVeg ? 'soup_veg' : 'aromatic',
    proteinGroup: isProtein ? `custom_${trimmed}` : undefined,
    defaultAmount: { 'zh-HK': '220 克', en: '220g', id: '220g', tl: '220g' },
    names: { 'zh-HK': trimmed, en: trimmed, id: trimmed, tl: trimmed },
    cutPrep: {
      'zh-HK': `洗淨${trimmed}並瀝乾水分，切成大小均勻嘅一口件／段，方便受熱均勻`,
      en: `Wash and drain ${trimmed}, then cut into even bite-sized pieces for uniform cooking`,
      id: `Cuci bersih dan tiriskan ${trimmed}, lalu potong ukuran seragam agar matang merata`,
      tl: `Hugasan at patuluin ang ${trimmed}, pagkatapos ay hiwain nang pantay-pantay`,
    },
    doneness: {
      'zh-HK': `${trimmed}完全轉色熱透、試食一細件確認中心熟透即成`,
      en: `${trimmed} is heated through, changed color completely, and tender when tested`,
      id: `${trimmed} matang merata, berubah warna, dan empuk saat dicicipi`,
      tl: `Ganap nang luto, nagbago na ng kulay, at malambot kapag tinikman ang ${trimmed}`,
    },
  };
}

function getPantryStatus(pantry, aliases) {
  const list = Array.isArray(pantry) ? pantry : [];
  for (const p of list) {
    const pName = String(p.name || '').trim().toLowerCase();
    if (aliases.some((a) => pName.includes(a.toLowerCase()) || a.toLowerCase().includes(pName))) {
      return { found: true, inStock: Boolean(p.inStock), itemName: p.name };
    }
  }
  return { found: false, inStock: false, itemName: aliases[0] };
}

function makeMultilingualIngredient(names, amounts, source) {
  return { names, amounts, source };
}

function resolveCuisine(requested, preferredDefault) {
  if (!requested || requested === '由食材決定') {
    return preferredDefault;
  }
  return requested;
}

/**
 * Cuisine sauce & flavor builders for Main Dishes (meat/fish)
 */
function buildMainDish({
  slot,
  protein,
  userQuantity,
  proteinSource,
  pairOnion,
  pairTomato,
  requestedCuisine,
  spicy,
  timeBudget,
  soyStatus,
  sugarStatus,
  garlicStatus,
  gingerStatus,
}) {
  const defaultCuisine = protein.proteinGroup === 'fish' ? '廣東菜' : '廣東菜';
  const cuisine = resolveCuisine(requestedCuisine, defaultCuisine);

  // Determine whether soy sauce & sugar are used in this cuisine
  const usesSoy = ['廣東菜', '日本菜', '東南亞菜'].includes(cuisine);
  const soyIngredientSource = soyStatus.found ? (soyStatus.inStock ? 'pantry' : 'buy') : 'buy';
  const sugarIngredientSource = sugarStatus.found ? (sugarStatus.inStock ? 'pantry' : 'buy') : 'pantry';

  const isQuick = timeBudget <= 30;
  const isSlow = timeBudget >= 120;
  const marinateMin = isQuick ? 5 : isSlow ? 18 : 12;
  const isFish = protein.proteinGroup === 'fish' || protein.proteinGroup === 'seafood';

  // Build ingredients list
  const ingredients = [
    makeMultilingualIngredient(
      protein.names,
      userQuantity
        ? { 'zh-HK': userQuantity, en: userQuantity, id: userQuantity, tl: userQuantity }
        : protein.defaultAmount,
      proteinSource
    ),
  ];

  if (pairOnion) {
    ingredients.push(
      makeMultilingualIngredient(
        pairOnion.names,
        pairOnion.quantity
          ? { 'zh-HK': pairOnion.quantity, en: pairOnion.quantity, id: pairOnion.quantity, tl: pairOnion.quantity }
          : { 'zh-HK': '半個（切條）', en: '1/2 onion (sliced)', id: '1/2 buah bawang bombay (iris)', tl: '1/2 sibuyas (hiniwa)' },
        'home'
      )
    );
  } else if (pairTomato && (cuisine === '意大利菜' || cuisine === '其他西餐')) {
    ingredients.push(
      makeMultilingualIngredient(
        pairTomato.names,
        { 'zh-HK': '1 個（切丁）', en: '1 tomato (diced)', id: '1 buah tomat (potong dadu)', tl: '1 kamatis (hiniwa nang maliliit)' },
        'home'
      )
    );
  }

  // Cuisine-specific seasonings
  if (cuisine === '廣東菜') {
    ingredients.push(
      makeMultilingualIngredient(
        { 'zh-HK': '豉油（生抽）', en: 'Light soy sauce', id: 'Kecap asin', tl: 'Toyo (light soy sauce)' },
        { 'zh-HK': '1.5 湯匙', en: '1.5 tbsp', id: '1,5 sdm', tl: '1.5 kutsara' },
        soyIngredientSource
      ),
      makeMultilingualIngredient(
        { 'zh-HK': '糖', en: 'Sugar', id: 'Gula pasir', tl: 'Asukal' },
        { 'zh-HK': '1 茶匙', en: '1 tsp', id: '1 sdt', tl: '1 kutsarita' },
        sugarIngredientSource
      ),
      makeMultilingualIngredient(
        { 'zh-HK': '食油', en: 'Cooking oil', id: 'Minyak goreng', tl: 'Mantika' },
        { 'zh-HK': '1 湯匙', en: '1 tbsp', id: '1 sdm', tl: '1 kutsara' },
        'pantry'
      )
    );
    if (gingerStatus.inStock || garlicStatus.inStock) {
      ingredients.push(
        makeMultilingualIngredient(
          { 'zh-HK': '薑片／蒜片（廚房常備）', en: 'Sliced ginger / garlic', id: 'Irisan jahe / bawang putih', tl: 'Hiwang luya / bawang' },
          { 'zh-HK': '少許（約 3 片）', en: '3 slices', id: '3 iris', tl: '3 piraso' },
          'pantry'
        )
      );
    }
  } else if (cuisine === '日本菜') {
    ingredients.push(
      makeMultilingualIngredient(
        { 'zh-HK': '豉油（日式照燒底汁）', en: 'Soy sauce (for quick teriyaki glaze)', id: 'Kecap asin (untuk saus teriyaki)', tl: 'Toyo (para sa teriyaki sauce)' },
        { 'zh-HK': '1.5 湯匙', en: '1.5 tbsp', id: '1,5 sdm', tl: '1.5 kutsara' },
        soyIngredientSource
      ),
      makeMultilingualIngredient(
        { 'zh-HK': '糖', en: 'Sugar', id: 'Gula pasir', tl: 'Asukal' },
        { 'zh-HK': '1.5 茶匙', en: '1.5 tsp', id: '1,5 sdt', tl: '1.5 kutsarita' },
        sugarIngredientSource
      ),
      makeMultilingualIngredient(
        { 'zh-HK': '清水（調開照燒汁）', en: 'Water (to balance glaze)', id: 'Air putih', tl: 'Tubig' },
        { 'zh-HK': '2 湯匙', en: '2 tbsp', id: '2 sdm', tl: '2 kutsara' },
        'pantry'
      ),
      makeMultilingualIngredient(
        { 'zh-HK': '食油', en: 'Cooking oil', id: 'Minyak goreng', tl: 'Mantika' },
        { 'zh-HK': '1 湯匙', en: '1 tbsp', id: '1 sdm', tl: '1 kutsara' },
        'pantry'
      )
    );
  } else if (cuisine === '東南亞菜') {
    ingredients.push(
      makeMultilingualIngredient(
        { 'zh-HK': '豉油（或魚露）', en: 'Soy sauce (or fish sauce)', id: 'Kecap asin (atau saus ikan)', tl: 'Toyo (o patis)' },
        { 'zh-HK': '1.5 湯匙', en: '1.5 tbsp', id: '1,5 sdm', tl: '1.5 kutsara' },
        soyIngredientSource
      ),
      makeMultilingualIngredient(
        { 'zh-HK': '糖', en: 'Sugar', id: 'Gula pasir', tl: 'Asukal' },
        { 'zh-HK': '1.5 茶匙', en: '1.5 tsp', id: '1,5 sdt', tl: '1.5 kutsarita' },
        sugarIngredientSource
      ),
      makeMultilingualIngredient(
        { 'zh-HK': '青檸汁或白醋（提酸香）', en: 'Lime juice or vinegar', id: 'Air jeruk nipis / cuka', tl: 'Katas ng kalamansi o suka' },
        { 'zh-HK': '1 茶匙（可選）', en: '1 tsp (optional)', id: '1 sdt (opsional)', tl: '1 kutsarita (opsyonal)' },
        'pantry'
      ),
      makeMultilingualIngredient(
        { 'zh-HK': '食油', en: 'Cooking oil', id: 'Minyak goreng', tl: 'Mantika' },
        { 'zh-HK': '1 湯匙', en: '1 tbsp', id: '1 sdm', tl: '1 kutsara' },
        'pantry'
      )
    );
  } else if (cuisine === '意大利菜') {
    ingredients.push(
      makeMultilingualIngredient(
        { 'zh-HK': '橄欖油（或一般食油）', en: 'Olive oil (or cooking oil)', id: 'Minyak zaitun / minyak goreng', tl: 'Olive oil (o mantika)' },
        { 'zh-HK': '1.5 湯匙', en: '1.5 tbsp', id: '1,5 sdm', tl: '1.5 kutsara' },
        'pantry'
      ),
      makeMultilingualIngredient(
        { 'zh-HK': '鹽及黑胡椒', en: 'Salt & black pepper', id: 'Garam & lada hitam', tl: 'Asin at paminta' },
        { 'zh-HK': '各半茶匙', en: '1/2 tsp each', id: 'Masing-masing 1/2 sdt', tl: '1/2 kutsarita bawat isa' },
        'pantry'
      ),
      makeMultilingualIngredient(
        { 'zh-HK': '糖（平衡茄香）', en: 'Pinch of sugar', id: 'Sejumput gula', tl: 'Kaunting asukal' },
        { 'zh-HK': '半茶匙', en: '1/2 tsp', id: '1/2 sdt', tl: '1/2 kutsarita' },
        sugarIngredientSource
      )
    );
  } else if (cuisine === '美國菜') {
    ingredients.push(
      makeMultilingualIngredient(
        { 'zh-HK': '糖（焦糖微甜風味）', en: 'Sugar (for caramelized crust)', id: 'Gula (untuk glasir karamel)', tl: 'Asukal (para sa malasang balat)' },
        { 'zh-HK': '1 茶匙', en: '1 tsp', id: '1 sdt', tl: '1 kutsarita' },
        sugarIngredientSource
      ),
      makeMultilingualIngredient(
        { 'zh-HK': '鹽及粗黑椒', en: 'Salt & cracked black pepper', id: 'Garam & lada hitam kasar', tl: 'Asin at dinurog na paminta' },
        { 'zh-HK': '各半茶匙', en: '1/2 tsp each', id: 'Masing-masing 1/2 sdt', tl: '1/2 kutsarita bawat isa' },
        'pantry'
      ),
      makeMultilingualIngredient(
        { 'zh-HK': '牛油或食油', en: 'Butter or cooking oil', id: 'Mentega atau minyak goreng', tl: 'Mantikilya o mantika' },
        { 'zh-HK': '1.5 湯匙', en: '1.5 tbsp', id: '1,5 sdm', tl: '1.5 kutsara' },
        'pantry'
      )
    );
  } else {
    // 其他西餐
    ingredients.push(
      makeMultilingualIngredient(
        { 'zh-HK': '鹽及黑胡椒', en: 'Salt & black pepper', id: 'Garam & lada hitam', tl: 'Asin at paminta' },
        { 'zh-HK': '各半茶匙', en: '1/2 tsp each', id: 'Masing-masing 1/2 sdt', tl: '1/2 kutsarita bawat isa' },
        'pantry'
      ),
      makeMultilingualIngredient(
        { 'zh-HK': '食油或牛油', en: 'Cooking oil or butter', id: 'Minyak goreng atau mentega', tl: 'Mantika o mantikilya' },
        { 'zh-HK': '1.5 湯匙', en: '1.5 tbsp', id: '1,5 sdm', tl: '1.5 kutsara' },
        'pantry'
      ),
      makeMultilingualIngredient(
        { 'zh-HK': '糖（少許提鮮）', en: 'Sugar (pinch)', id: 'Gula (sedikit)', tl: 'Asukal (kaunti)' },
        { 'zh-HK': '半茶匙', en: '1/2 tsp', id: '1/2 sdt', tl: '1/2 kutsarita' },
        sugarIngredientSource
      )
    );
  }

  if (spicy) {
    const chiliMeta =
      cuisine === '日本菜'
        ? { 'zh-HK': '七味粉或切絲辣椒乾', en: 'Shichimi chili flakes / dried chili', id: 'Bubuk cabai shichimi / cabai kering', tl: 'Shichimi chili powder / tuyong sili' }
        : cuisine === '東南亞菜'
        ? { 'zh-HK': '指天椒（切圈）或辣椒醬', en: 'Bird’s eye chili (sliced) or chili paste', id: 'Cabai rawit iris atau sambal', tl: 'Siling labuyo (hiniwa) o chili paste' }
        : { 'zh-HK': '紅辣椒粒／辣椒油', en: 'Chopped chili / chili oil', id: 'Cabai merah cincang / minyak cabai', tl: 'Tinadtad na sili / chili oil' };

    ingredients.push(
      makeMultilingualIngredient(
        chiliMeta,
        { 'zh-HK': '半至 1 茶匙（按辣度加減）', en: '1/2–1 tsp (to taste)', id: '1/2–1 sdt (sesuai selera)', tl: '1/2–1 kutsarita (ayon sa anghang)' },
        'pantry'
      )
    );
  }

  // Compose dish names in all 4 languages
  const pZh = protein.names['zh-HK'];
  const pEn = protein.names.en;
  const pId = protein.names.id;
  const pTl = protein.names.tl;

  const spicyPrefix = spicy
    ? { 'zh-HK': '香辣', en: 'Spicy ', id: 'Pedas ', tl: 'Maanghang na ' }
    : { 'zh-HK': '', en: '', id: '', tl: '' };

  const styleNames = {
    廣東菜: isSlow && !isFish
      ? {
          'zh-HK': `${spicyPrefix['zh-HK']}${pairOnion ? '洋蔥' : ''}豉油慢燜${pZh}`,
          en: `${spicyPrefix.en}Cantonese Slow-Braised Soy ${pEn}${pairOnion ? ' with Onion' : ''}`,
          id: `${pId} Semur Kecap Kanton ${spicy ? 'Pedas ' : ''}${pairOnion ? '& Bawang Bombay' : ''}`.trim(),
          tl: `${spicyPrefix.tl}Cantonese Braised ${pTl} sa Toyo${pairOnion ? ' at Sibuyas' : ''}`,
        }
      : {
          'zh-HK': `${spicyPrefix['zh-HK']}${pairOnion ? '洋蔥' : ''}豉油香煎${pZh}`,
          en: `${spicyPrefix.en}Cantonese Soy Pan-Seared ${pEn}${pairOnion ? ' with Onion' : ''}`,
          id: `${pId} Goreng Kecap Kanton ${spicy ? 'Pedas ' : ''}${pairOnion ? '& Bawang Bombay' : ''}`.trim(),
          tl: `${spicyPrefix.tl}Pritong ${pTl} sa Toyo (Estilo Cantonese)${pairOnion ? ' na may Sibuyas' : ''}`,
        },
    日本菜: {
      'zh-HK': `${spicyPrefix['zh-HK']}日式照燒蜜汁煎${pZh}`,
      en: `${spicyPrefix.en}Japanese Teriyaki Pan-Seared ${pEn}`,
      id: `${pId} Teriyaki ${spicy ? 'Pedas ' : ''}ala Jepang`,
      tl: `${spicyPrefix.tl}Japanese Teriyaki Pan-Seared ${pTl}`,
    },
    東南亞菜: {
      'zh-HK': `${spicyPrefix['zh-HK']}南洋焦香惹味煎${pZh}`,
      en: `${spicyPrefix.en}Southeast Asian Savory Glazed ${pEn}`,
      id: `${pId} Tumis Gurih ${spicy ? 'Pedas ' : ''}Asia Tenggara`,
      tl: `${spicyPrefix.tl}Southeast Asian Savory Glazed ${pTl}`,
    },
    意大利菜: {
      'zh-HK': `${spicyPrefix['zh-HK']}意式香煎${pairTomato ? '番茄' : ''}${pZh}`,
      en: `${spicyPrefix.en}Italian Pan-Seared ${pEn}${pairTomato ? ' with Tomato' : ''}`,
      id: `${pId} Panggang Teplon ${spicy ? 'Pedas ' : ''}${pairTomato ? 'Saus Tomat ' : ''}ala Italia`,
      tl: `${spicyPrefix.tl}Italian Pan-Seared ${pTl}${pairTomato ? ' na may Kamatis' : ''}`,
    },
    美國菜: {
      'zh-HK': `${spicyPrefix['zh-HK']}美式焦香黑椒煎${pZh}`,
      en: `${spicyPrefix.en}American Black Pepper Skillet ${pEn}`,
      id: `${pId} Lada Hitam ${spicy ? 'Pedas ' : ''}ala Amerika`,
      tl: `${spicyPrefix.tl}American Black Pepper Pan-Seared ${pTl}`,
    },
    其他西餐: {
      'zh-HK': `${spicyPrefix['zh-HK']}西式香煎嫩滑${pZh}`,
      en: `${spicyPrefix.en}Western Herb & Pepper Seared ${pEn}`,
      id: `${pId} Pan-Sear Lada ${spicy ? 'Pedas ' : ''}ala Barat`,
      tl: `${spicyPrefix.tl}Western Pan-Seared ${pTl}`,
    },
  };

  const name = styleNames[cuisine] || styleNames['廣東菜'];

  const cookMins = isFish
    ? isQuick ? 7 : 10
    : isSlow ? 35 : isQuick ? 9 : 16;
  const totalMinutes = marinateMin + cookMins;

  const prep = {
    'zh-HK': [
      protein.cutPrep['zh-HK'],
      ...(pairOnion ? [`洋蔥：${pairOnion.cutPrep['zh-HK']}`] : []),
      ...(pairTomato && (cuisine === '意大利菜' || cuisine === '其他西餐')
        ? [`番茄：洗淨切 1.5 厘米小丁，方便煮成濃郁茄汁`]
        : []),
      isFish
        ? `魚柳印乾水分後，喺表面薄薄抹少許鹽或半茶匙豉油（唔好浸太多汁，以免煎時出水）靜置 ${marinateMin} 分鐘；其餘醬汁先喺小碗拌勻備用`
        : `將${pZh}放入碗中，加入一半調味料撈勻醃 ${marinateMin} 分鐘（趁呢段時間處理蔬菜同開湯煲，唔會浪費時間）`,
    ],
    en: [
      protein.cutPrep.en,
      ...(pairOnion ? [`Onion: ${pairOnion.cutPrep.en}`] : []),
      ...(pairTomato && (cuisine === '意大利菜' || cuisine === '其他西餐')
        ? ['Tomato: Rinse and dice into 1.5 cm cubes to melt quickly into a savory pan sauce']
        : []),
      isFish
        ? `After patting the ${pEn.toLowerCase()} completely dry, season lightly and rest ${marinateMin} mins; pre-mix the glazing sauce in a small bowl`
        : `Toss ${pEn.toLowerCase()} with half the seasoning and marinate for ${marinateMin} mins (prep vegetables or start soup while waiting)`,
    ],
    id: [
      protein.cutPrep.id,
      ...(pairOnion ? [`Bawang bombay: ${pairOnion.cutPrep.id}`] : []),
      ...(pairTomato && (cuisine === '意大利菜' || cuisine === '其他西餐')
        ? ['Tomat: Cuci lalu potong dadu kecil 1,5 cm agar cepat lumer menjadi saus']
        : []),
      isFish
        ? `Setelah ${pId.toLowerCase()} kering, bumbui tipis selama ${marinateMin} menit; campur sisa saus dalam mangkuk kecil terlebih dahulu`
        : `Aduk ${pId.toLowerCase()} dengan separuh bumbu lalu marinasi ${marinateMin} menit (sambil menunggu, siapkan sayur atau sup)`,
    ],
    tl: [
      protein.cutPrep.tl,
      ...(pairOnion ? [`Sibuyas: ${pairOnion.cutPrep.tl}`] : []),
      ...(pairTomato && (cuisine === '意大利菜' || cuisine === '其他西餐')
        ? ['Kamatis: Hugasan at hiwain nang 1.5 cm maliliit para madaling maging sarsa']
        : []),
      isFish
        ? `Pagkatapos punasan nang tuyo ang ${pTl.toLowerCase()}, timplahan nang bahagya sa loob ng ${marinateMin} minuto; haluin na sa maliit na mangkok ang sarsa`
        : `Haluin ang ${pTl.toLowerCase()} sa kalahati ng pampalasa at ibabad nang ${marinateMin} minuto (habang naghihintay, ihanda ang gulay o sabaw)`,
    ],
  };

  const searFirstSide = isFish ? 3 : 3.5;
  const searSecondSide = isFish ? 2.5 : 3;
  const finishMins = isSlow && !isFish ? 25 : isQuick ? 2 : 6;

  const steps = {
    'zh-HK': [
      {
        stepNumber: 1,
        instruction: `平底鑊下 1 湯匙油，開中火燒至微熱有油紋。${isFish ? '輕手平鋪魚柳（唔好重疊），先煎穩底面唔好急住反轉' : `將醃好嘅${pZh}平鋪落鑊（有雞皮嘅話皮向下），煎至底面金黃微焦`}`,
        heat: HEAT_LABELS.med['zh-HK'],
        duration: `約 ${searFirstSide} 分鐘`,
        donenessCue: '邊緣開始轉白色、底部輕鬆離鑊唔黏底即可反轉',
      },
      {
        stepNumber: 2,
        instruction: `反轉另一面繼續煎熟。${pairOnion ? '同時撥出少許空位放入洋蔥條一齊兜炒至洋蔥微軟出甜香' : pairTomato && (cuisine === '意大利菜' || cuisine === '其他西餐') ? '撥出空位落番茄丁壓出茄汁一齊炒香' : '煎至兩面均勻金黃'}`,
        heat: HEAT_LABELS.med['zh-HK'],
        duration: `約 ${searSecondSide} 分鐘`,
        donenessCue: protein.doneness['zh-HK'],
      },
      {
        stepNumber: 3,
        instruction:
          isSlow && !isFish
            ? `倒入已調勻嘅醬汁加 120 毫升清水，${spicy ? '加入辣椒拌勻，' : ''}滾起後轉細火加蓋慢燜至肉質軟腍入味，最後開中大火略收濃汁即可上碟`
            : cuisine === '日本菜'
            ? `轉中細火，沿鑊邊倒入拌勻嘅日式照燒汁（豉油＋糖＋2 湯匙水）${spicy ? '同七味粉／辣椒' : ''}，輕輕搖鑊或用匙羹將醬汁淋喺${pZh}面，煮至醬汁起泡微濃掛身即熄火上碟`
            : `轉中細火，沿鑊邊灒入剩餘醬汁（及 1–2 湯匙水防焦）${spicy ? '，加入辣椒快兜' : ''}，加蓋焗 1 分鐘再兜勻令每一件均勻掛汁即上碟`,
        heat: isSlow && !isFish ? HEAT_LABELS.low['zh-HK'] : HEAT_LABELS.medLow['zh-HK'],
        duration: `約 ${finishMins} 分鐘`,
        donenessCue: `${protein.doneness['zh-HK']}，醬汁濃稠帶光澤無焦燶味即可上枱`,
      },
    ],
    en: [
      {
        stepNumber: 1,
        instruction: `Heat 1 tbsp oil in a frying pan over medium heat until shimmering. ${isFish ? 'Lay fish fillets in a single layer without crowding and sear undisturbed until golden underneath' : `Arrange marinated ${pEn.toLowerCase()} in a single layer (skin-side down if applicable) and sear until golden brown`}.`,
        heat: HEAT_LABELS.med.en,
        duration: `About ${searFirstSide} mins`,
        donenessCue: 'Edges turn opaque and the bottom releases easily without sticking before flipping',
      },
      {
        stepNumber: 2,
        instruction: `Flip gently to cook the other side. ${pairOnion ? 'Push aside slightly and add onion slices to stir-fry until fragrant and translucent.' : pairTomato && (cuisine === '意大利菜' || cuisine === '其他西餐') ? 'Add diced tomato to the side and crush gently to release sweet juices.' : 'Sear until evenly golden on both sides.'}`,
        heat: HEAT_LABELS.med.en,
        duration: `About ${searSecondSide} mins`,
        donenessCue: protein.doneness.en,
      },
      {
        stepNumber: 3,
        instruction:
          isSlow && !isFish
            ? `Pour in mixed sauce with 120 ml water${spicy ? ' and chili' : ''}, bring to a simmer, cover, and braise on low heat until tender. Uncover and reduce sauce slightly before plating.`
            : cuisine === '日本菜'
            ? `Lower to medium-low heat, pour the pre-mixed teriyaki glaze (soy sauce + sugar + 2 tbsp water)${spicy ? ' and chili flakes' : ''} around the pan edge, and spoon the bubbling glossy glaze over the ${pEn.toLowerCase()} until lightly thickened.`
            : `Lower to medium-low heat, pour remaining seasoning (plus 1–2 tbsp water to prevent burning)${spicy ? ' and chili' : ''}, cover for 1 min, toss to coat evenly, and plate hot.`,
        heat: isSlow && !isFish ? HEAT_LABELS.low.en : HEAT_LABELS.medLow.en,
        duration: `About ${finishMins} mins`,
        donenessCue: `${protein.doneness.en}. Sauce looks glossy and coats the pieces lightly.`,
      },
    ],
    id: [
      {
        stepNumber: 1,
        instruction: `Panaskan 1 sdm minyak di wajan dengan api sedang. ${isFish ? 'Tata fillet ikan satu lapis tanpa menumpuk, goreng tenang hingga sisi bawah kuning keemasan' : `Tata ${pId.toLowerCase()} yang sudah dimarinasi satu lapis dan panggang hingga sisi bawah keemasan`}.`,
        heat: HEAT_LABELS.med.id,
        duration: `Sekitar ${searFirstSide} menit`,
        donenessCue: 'Bagian tepi berubah matang dan sisi bawah mudah dibalik tanpa lengket',
      },
      {
        stepNumber: 2,
        instruction: `Balik perlahan untuk mematangkan sisi lainnya. ${pairOnion ? 'Geser sedikit lalu masukkan irisan bawang bombay, tumis bersama hingga layu dan harum manis.' : pairTomato && (cuisine === '意大利菜' || cuisine === '其他西餐') ? 'Masukkan potongan tomat di sisi wajan dan tekan ringan agar sarinya keluar.' : 'Masak hingga kedua sisi kecokelatan merata.'}`,
        heat: HEAT_LABELS.med.id,
        duration: `Sekitar ${searSecondSide} menit`,
        donenessCue: protein.doneness.id,
      },
      {
        stepNumber: 3,
        instruction:
          isSlow && !isFish
            ? `Tuang campuran saus dan 120 ml air${spicy ? ' serta cabai' : ''}, kecilkan api lalu tutup wajan dan ungkep hingga daging sangat empuk. Buka tutup dan kentalkan saus sebelum diangkat.`
            : cuisine === '日本菜'
            ? `Kecilkan ke api sedang-kecil, tuang saus teriyaki (kecap asin + gula + 2 sdm air)${spicy ? ' dan bubuk cabai' : ''} di tepi wajan, siram-siramkan saus ke atas ${pId.toLowerCase()} hingga mengilap agak kental lalu sajikan.`
            : `Turunkan ke api sedang-kecil, tuang sisa bumbu (tambah 1–2 sdm air agar tidak gosong)${spicy ? ' dan cabai' : ''}, tutup 1 menit lalu aduk rata hingga bumbu meresap dan sajikan hangat.`,
        heat: isSlow && !isFish ? HEAT_LABELS.low.id : HEAT_LABELS.medLow.id,
        duration: `Sekitar ${finishMins} menit`,
        donenessCue: `${protein.doneness.id}. Saus tampak mengilap dan membalut merata.`,
      },
    ],
    tl: [
      {
        stepNumber: 1,
        instruction: `Magpainit ng 1 kutsarang mantika sa kawali sa katamtamang apoy. ${isFish ? 'Ilatag nang maayos ang fish fillet (huwag magkapatong) at iprito nang hindi muna ginagalaw hanggang ginintuan ang ilalim' : `Ilatag nang pantay ang binabad na ${pTl.toLowerCase()} at iprito hanggang magkulay ginintuan ang ilalim`}.`,
        heat: HEAT_LABELS.med.tl,
        duration: `Mga ${searFirstSide} minuto`,
        donenessCue: 'Puti na ang gilid at madaling baligtarin nang hindi dumidikit sa kawali',
      },
      {
        stepNumber: 2,
        instruction: `Dahan-dahang baligtarin para lutuin ang kabilang bahagi. ${pairOnion ? 'Iusog nang kaunti at isama ang hiniwang sibuyas, igisa hanggang lumambot at bumango.' : pairTomato && (cuisine === '意大利菜' || cuisine === '其他西餐') ? 'Idagdag ang hiniwang kamatis at pisain nang bahagya para lumabas ang katas.' : 'Lutuin hanggang pantay na ginintuan ang magkabilang panig.'}`,
        heat: HEAT_LABELS.med.tl,
        duration: `Mga ${searSecondSide} minuto`,
        donenessCue: protein.doneness.tl,
      },
      {
        stepNumber: 3,
        instruction:
          isSlow && !isFish
            ? `Ibuhos ang tinimplang sarsa at 120 ml tubig${spicy ? ' kasama ang sili' : ''}, hinaan ang apoy, takpan, at pakuluan nang dahan-dahan hanggang lumambot ang karne. Alisin ang takip para bahagyang lumapot ang sarsa bago ihain.`
            : cuisine === '日本菜'
            ? `Hinaan sa katamtaman-mahinang apoy, ibuhos ang teriyaki sauce (toyo + asukal + 2 kutsarang tubig)${spicy ? ' at chili powder' : ''} sa gilid ng kawali, at paliguan ng kumukulong makintab na sarsa ang ${pTl.toLowerCase()} hanggang bahagyang lumapot bago hanguin.`
            : `Hinaan sa katamtaman-mahinang apoy, ibuhos ang natitirang pampalasa (dagdagan ng 1–2 kutsarang tubig para hindi masunog)${spicy ? ' at sili' : ''}, takpan nang 1 minuto, haluin nang pantay, at ihain nang mainit.`,
        heat: isSlow && !isFish ? HEAT_LABELS.low.tl : HEAT_LABELS.medLow.tl,
        duration: `Mga ${finishMins} minuto`,
        donenessCue: `${protein.doneness.tl}. Makintab at nakabalot nang pantay ang sarsa.`,
      },
    ],
  };

  const summary = {
    'zh-HK': `${CUISINE_NAMES[cuisine]['zh-HK']}風味${spicy ? '微辣開胃' : '家常唔辣'}，${isQuick ? '快手醃煎唔超過 15 分鐘，新手零失敗' : '層次濃郁、肉質嫩滑送飯一流'}。`,
    en: `${CUISINE_NAMES[cuisine].en}-style ${spicy ? 'spicy & appetizing' : 'mild & savory'} home dish — ${isQuick ? 'quick marinate-and-sear, foolproof for beginners' : 'deeply flavorful and tender with steamed rice'}.`,
    id: `Hidangan rumahan gaya ${CUISINE_NAMES[cuisine].id} (${spicy ? 'pedas menggugah selera' : 'gurih tidak pedas'}) — ${isQuick ? 'cepat dimasak dan mudah untuk pemula' : 'empuk serta bumbu meresap sempurna'}.`,
    tl: `Lutong-bahay na estilo ${CUISINE_NAMES[cuisine].tl} (${spicy ? 'maanghang at malasa' : 'malinamnam at hindi maanghang'}) — ${isQuick ? 'mabilis lutuin at madaling sundan ng baguhan' : 'malambot at masarap ipares sa mainit na kanin'}.`,
  };

  return {
    id: slot,
    slot,
    resolvedCuisine: cuisine,
    spicy,
    usesSoy,
    soyMissing: usesSoy && soyIngredientSource === 'buy',
    totalMinutes,
    marinateOrWaitMinutes: marinateMin,
    name,
    summary,
    ingredients,
    prep,
    steps,
    donenessSummary: protein.doneness,
  };
}

/**
 * Vegetable dish builder across cuisines & spiciness
 */
function buildVegDish({ veg, userQuantity, vegSource, requestedCuisine, spicy, soyStatus, garlicStatus }) {
  const cuisine = resolveCuisine(requestedCuisine, '廣東菜');
  const vZh = veg.names['zh-HK'];
  const vEn = veg.names.en;
  const vId = veg.names.id;
  const vTl = veg.names.tl;

  const isBlanchStyle = cuisine === '廣東菜' && !spicy && veg.key === 'choy_sum';
  const usesSoyDrizzle = cuisine === '廣東菜' || cuisine === '日本菜' || cuisine === '東南亞菜';
  const soyIngredientSource = soyStatus.found ? (soyStatus.inStock ? 'pantry' : 'buy') : 'buy';

  const ingredients = [
    makeMultilingualIngredient(
      veg.names,
      userQuantity
        ? { 'zh-HK': userQuantity, en: userQuantity, id: userQuantity, tl: userQuantity }
        : veg.defaultAmount,
      vegSource
    ),
    makeMultilingualIngredient(
      { 'zh-HK': '食油', en: 'Cooking oil', id: 'Minyak goreng', tl: 'Mantika' },
      { 'zh-HK': '1 湯匙', en: '1 tbsp', id: '1 sdm', tl: '1 kutsara' },
      'pantry'
    ),
    makeMultilingualIngredient(
      { 'zh-HK': '鹽', en: 'Salt', id: 'Garam', tl: 'Asin' },
      { 'zh-HK': '半茶匙', en: '1/2 tsp', id: '1/2 sdt', tl: '1/2 kutsarita' },
      'pantry'
    ),
  ];

  if (usesSoyDrizzle) {
    ingredients.push(
      makeMultilingualIngredient(
        { 'zh-HK': '豉油（上碟提鮮）', en: 'Soy sauce (finishing drizzle)', id: 'Kecap asin (siram saat disajikan)', tl: 'Toyo (pang-ibabaw)' },
        { 'zh-HK': '1 茶匙（可選）', en: '1 tsp (optional)', id: '1 sdt (opsional)', tl: '1 kutsarita (opsyonal)' },
        soyIngredientSource
      )
    );
  }

  if (garlicStatus.inStock || ['東南亞菜', '意大利菜', '美國菜', '其他西餐'].includes(cuisine)) {
    ingredients.push(
      makeMultilingualIngredient(
        { 'zh-HK': '蒜蓉（廚房常備或可省略）', en: 'Minced garlic (if on hand)', id: 'Bawang putih cincang (jika ada)', tl: 'Tinadtad na bawang (kung mayroon)' },
        { 'zh-HK': '2 瓣', en: '2 cloves', id: '2 siung', tl: '2 butil' },
        garlicStatus.found && !garlicStatus.inStock ? 'buy' : 'pantry'
      )
    );
  }

  if (spicy) {
    ingredients.push(
      makeMultilingualIngredient(
        { 'zh-HK': '紅辣椒絲／辣椒碎', en: 'Sliced red chili / chili flakes', id: 'Irisan cabai merah', tl: 'Hiwang pulang sili / chili flakes' },
        { 'zh-HK': '半茶匙', en: '1/2 tsp', id: '1/2 sdt', tl: '1/2 kutsarita' },
        'pantry'
      )
    );
  }

  const nameByCuisine = {
    廣東菜: isBlanchStyle
      ? {
          'zh-HK': `油鹽白灼爽脆${vZh}`,
          en: `Cantonese Poached Crisp ${vEn}`,
          id: `${vId} Rebus Renyah ala Kanton`,
          tl: `Pinakuluang Malutong na ${vTl} (Estilo Cantonese)`,
        }
      : {
          'zh-HK': `${spicy ? '香辣' : '清甜'}快炒${vZh}`,
          en: `${spicy ? 'Spicy ' : ''}Cantonese Wok-Tossed ${vEn}`,
          id: `Tumis ${vId} ${spicy ? 'Pedas ' : ''}ala Kanton`,
          tl: `${spicy ? 'Maanghang na ' : ''}Ginisang ${vTl} (Estilo Cantonese)`,
        },
    日本菜: {
      'zh-HK': `${spicy ? '七味辣' : '和風'}豉油灼${vZh}`,
      en: `${spicy ? 'Spicy ' : ''}Japanese Ohitashi Blanched ${vEn}`,
      id: `${vId} Rebus Saus Jepang ${spicy ? 'Pedas' : ''}`.trim(),
      tl: `${spicy ? 'Maanghang na ' : ''}Japanese Blanched ${vTl}`,
    },
    東南亞菜: {
      'zh-HK': `${spicy ? '泰式辣炒' : '南洋蒜香炒'}${vZh}`,
      en: `${spicy ? 'Spicy ' : ''}Southeast Asian Stir-Fried ${vEn}`,
      id: `Tumis ${vId} ${spicy ? 'Cabai ' : ''}Asia Tenggara`,
      tl: `${spicy ? 'Maanghang na ' : ''}Ginisang ${vTl} (Southeast Asian)`,
    },
    意大利菜: {
      'zh-HK': `意式橄欖油${spicy ? '微辣' : '蒜香'}炒${vZh}`,
      en: `Italian Garlic ${spicy ? '& Chili ' : ''}Sautéed ${vEn}`,
      id: `Tumis ${vId} Minyak Zaitun ${spicy ? 'Pedas ' : ''}ala Italia`,
      tl: `Italian Garlic ${spicy ? '& Chili ' : ''}Sautéed ${vTl}`,
    },
    美國菜: {
      'zh-HK': `美式黑椒${spicy ? '辣炒' : '香炒'}${vZh}`,
      en: `American Black Pepper ${spicy ? 'Spicy ' : ''}Skillet ${vEn}`,
      id: `Tumis ${vId} Lada Hitam ${spicy ? 'Pedas ' : ''}ala Amerika`,
      tl: `American Black Pepper Sautéed ${vTl}`,
    },
    其他西餐: {
      'zh-HK': `西式清炒${spicy ? '香辣' : '蒜香'}${vZh}`,
      en: `Western Sautéed ${spicy ? 'Spicy ' : ''}${vEn}`,
      id: `Tumis ${vId} ${spicy ? 'Pedas ' : ''}ala Barat`,
      tl: `Western Sautéed ${spicy ? 'Spicy ' : ''}${vTl}`,
    },
  };

  const prep = {
    'zh-HK': [veg.cutPrep['zh-HK']],
    en: [veg.cutPrep.en],
    id: [veg.cutPrep.id],
    tl: [veg.cutPrep.tl],
  };

  const steps = isBlanchStyle
    ? {
        'zh-HK': [
          {
            stepNumber: 1,
            instruction: '小煲注入約 800 毫升清水，加入半茶匙鹽同半湯匙食油，大火煲至大滾（加油可令菜保持翠綠有光澤）',
            heat: HEAT_LABELS.high['zh-HK'],
            duration: '約 3 分鐘',
            donenessCue: '水面冒起大量連續大氣泡即可落菜',
          },
          {
            stepNumber: 2,
            instruction: `先放粗菜梗落滾水灼 45 秒，再放入菜葉一齊浸灼，用筷子輕輕壓入水中受熱均勻`,
            heat: HEAT_LABELS.high['zh-HK'],
            duration: '約 1.5 分鐘',
            donenessCue: veg.doneness['zh-HK'],
          },
          {
            stepNumber: 3,
            instruction: '撈起徹底瀝乾水分排好上碟，趁熱淋上餘下半湯匙熟油同 1 茶匙豉油（若豉油用完只落少許鹽拌勻一樣清甜）即成',
            heat: HEAT_LABELS.off['zh-HK'],
            duration: '約 30 秒',
            donenessCue: '菜色翠綠無多餘積水，趁熱食最爽口',
          },
        ],
        en: [
          {
            stepNumber: 1,
            instruction: 'Bring 800 ml water with 1/2 tsp salt and 1/2 tbsp oil to a rolling boil over high heat (oil keeps greens glossy and vibrant).',
            heat: HEAT_LABELS.high.en,
            duration: 'About 3 mins',
            donenessCue: 'Water reaches a full rolling boil with vigorous bubbles',
          },
          {
            stepNumber: 2,
            instruction: `Drop the thicker stems in first for 45 seconds, then submerge the leafy tops gently with chopsticks.`,
            heat: HEAT_LABELS.high.en,
            duration: 'About 1.5 mins',
            donenessCue: veg.doneness.en,
          },
          {
            stepNumber: 3,
            instruction: 'Lift out, drain thoroughly, arrange neatly on a plate, and drizzle with remaining 1/2 tbsp oil and 1 tsp soy sauce while hot.',
            heat: HEAT_LABELS.off.en,
            duration: '30 secs',
            donenessCue: 'Bright emerald green with crisp-tender stalks and no excess water on the plate',
          },
        ],
        id: [
          {
            stepNumber: 1,
            instruction: 'Didihkan 800 ml air dengan 1/2 sdt garam dan 1/2 sdm minyak goreng di api besar (minyak menjaga sayur tetap hijau mengilap).',
            heat: HEAT_LABELS.high.id,
            duration: 'Sekitar 3 menit',
            donenessCue: 'Air mendidih penuh dengan gelembung besar',
          },
          {
            stepNumber: 2,
            instruction: 'Masukkan batang tebal terlebih dahulu selama 45 detik, lalu masukkan bagian daun dan tekan perlahan agar terendam merata.',
            heat: HEAT_LABELS.high.id,
            duration: 'Sekitar 1,5 menit',
            donenessCue: veg.doneness.id,
          },
          {
            stepNumber: 3,
            instruction: 'Angkat dan tiriskan benar-benar kering, tata di piring lalu siram sisa minyak dan 1 sdt kecap asin selagi panas.',
            heat: HEAT_LABELS.off.id,
            duration: '30 detik',
            donenessCue: 'Sayur hijau cerah, renyah, dan tidak berair di piring',
          },
        ],
        tl: [
          {
            stepNumber: 1,
            instruction: 'Magpakulo ng 800 ml tubig na may 1/2 kutsaritang asin at 1/2 kutsarang mantika sa malakas na apoy (pinapanatili ng mantika ang matingkad na berde).',
            heat: HEAT_LABELS.high.tl,
            duration: 'Mga 3 minuto',
            donenessCue: 'Kumukulo nang malakas ang tubig',
          },
          {
            stepNumber: 2,
            instruction: 'Unahing ihulog ang matigas na tangkay nang 45 segundo, pagkatapos ay isama ang mga dahon at ilubog nang marahan.',
            heat: HEAT_LABELS.high.tl,
            duration: 'Mga 1.5 minuto',
            donenessCue: veg.doneness.tl,
          },
          {
            stepNumber: 3,
            instruction: 'Hanguin at patuluin nang mabuti, ayusin sa plato, at budburan ng natitirang 1/2 kutsarang mantika at 1 kutsaritang toyo habang mainit.',
            heat: HEAT_LABELS.off.tl,
            duration: '30 segundo',
            donenessCue: 'Matingkad na berde, malutong, at walang tubig na naiipon sa plato',
          },
        ],
      }
    : {
        'zh-HK': [
          {
            stepNumber: 1,
            instruction: `燒熱鑊落 1 湯匙油，中火略爆香蒜蓉${spicy ? '同辣椒' : ''}約 15 秒（見到微香即刻落菜，避免炒燶）`,
            heat: HEAT_LABELS.med['zh-HK'],
            duration: '約 30 秒',
            donenessCue: '聞到香氣但未變深褐色',
          },
          {
            stepNumber: 2,
            instruction: `轉大火先落粗菜梗快炒 1 分鐘，再落菜葉同 2 湯匙清水兜炒令蒸氣幫手快熟`,
            heat: HEAT_LABELS.high['zh-HK'],
            duration: '約 2.5 分鐘',
            donenessCue: veg.doneness['zh-HK'],
          },
          {
            stepNumber: 3,
            instruction: `落半茶匙鹽${usesSoyDrizzle ? '（或少許豉油）' : ''}快手兜勻 15 秒即熄火上碟，避免炒太耐出水變黃`,
            heat: HEAT_LABELS.high['zh-HK'],
            duration: '約 30 秒',
            donenessCue: veg.doneness['zh-HK'],
          },
        ],
        en: [
          {
            stepNumber: 1,
            instruction: `Heat 1 tbsp oil over medium heat and sauté garlic${spicy ? ' and chili' : ''} for 15–20 seconds until aromatic without browning.`,
            heat: HEAT_LABELS.med.en,
            duration: '30 secs',
            donenessCue: 'Fragrant without burning',
          },
          {
            stepNumber: 2,
            instruction: `Turn up to high heat, stir-fry thick stems for 1 min, then add leaves plus 2 tbsp water so steam cooks them evenly.`,
            heat: HEAT_LABELS.high.en,
            duration: 'About 2.5 mins',
            donenessCue: veg.doneness.en,
          },
          {
            stepNumber: 3,
            instruction: `Season with 1/2 tsp salt${usesSoyDrizzle ? ' (and optional 1 tsp soy sauce)' : ''}, toss briskly for 15 seconds, and plate immediately.`,
            heat: HEAT_LABELS.high.en,
            duration: '30 secs',
            donenessCue: veg.doneness.en,
          },
        ],
        id: [
          {
            stepNumber: 1,
            instruction: `Panaskan 1 sdm minyak di api sedang, tumis bawang putih${spicy ? ' dan cabai' : ''} selama 15–20 detik hingga harum (jangan sampai gosong).`,
            heat: HEAT_LABELS.med.id,
            duration: '30 detik',
            donenessCue: 'Harum dan belum berubah cokelat tua',
          },
          {
            stepNumber: 2,
            instruction: 'Besarkan ke api besar, tumis batang sayur dulu 1 menit, lalu masukkan daun dan 2 sdm air agar matang cepat dengan uap.',
            heat: HEAT_LABELS.high.id,
            duration: 'Sekitar 2,5 menit',
            donenessCue: veg.doneness.id,
          },
          {
            stepNumber: 3,
            instruction: `Beri 1/2 sdt garam${usesSoyDrizzle ? ' (dan 1 sdt kecap asin opsional)' : ''}, aduk cepat 15 detik lalu segera angkat agar tetap hijau renyah.`,
            heat: HEAT_LABELS.high.id,
            duration: '30 detik',
            donenessCue: veg.doneness.id,
          },
        ],
        tl: [
          {
            stepNumber: 1,
            instruction: `Magpainit ng 1 kutsarang mantika sa katamtamang apoy, igisa ang bawang${spicy ? ' at sili' : ''} nang 15–20 segundo hanggang bumango.`,
            heat: HEAT_LABELS.med.tl,
            duration: '30 segundo',
            donenessCue: 'Mabango na ngunit hindi sunog',
          },
          {
            stepNumber: 2,
            instruction: 'Lakasan ang apoy, unahing igisa ang tangkay nang 1 minuto, saka isama ang dahon at 2 kutsarang tubig para maluto agad sa singaw.',
            heat: HEAT_LABELS.high.tl,
            duration: 'Mga 2.5 minuto',
            donenessCue: veg.doneness.tl,
          },
          {
            stepNumber: 3,
            instruction: `Timplahan ng 1/2 kutsaritang asin${usesSoyDrizzle ? ' (at opsyonal na 1 kutsaritang toyo)' : ''}, haluin nang mabilis sa loob ng 15 segundo, at hanguin agad.`,
            heat: HEAT_LABELS.high.tl,
            duration: '30 segundo',
            donenessCue: veg.doneness.tl,
          },
        ],
      };

  return {
    id: 'veg',
    slot: 'veg',
    resolvedCuisine: cuisine,
    spicy,
    usesSoy: usesSoyDrizzle,
    soyMissing: false, // Soy drizzle on veg is optional; keep shopping list clean unless main needs it
    totalMinutes: 6,
    marinateOrWaitMinutes: 0,
    name: nameByCuisine[cuisine] || nameByCuisine['廣東菜'],
    summary: {
      'zh-HK': `5 分鐘快手完成，保持${vZh}翠綠爽脆，完美平衡兩道主菜嘅濃厚口感。`,
      en: `Ready in 5 minutes — keeps ${vEn.toLowerCase()} crisp, bright green, and refreshing alongside savory mains.`,
      id: `Siap dalam 5 menit — menjaga ${vId.toLowerCase()} tetap renyah hijau segar untuk menyeimbangkan lauk utama.`,
      tl: `Handa sa 5 minuto — pinapanatiling malutong at matingkad na berde ang ${vTl.toLowerCase()} na bagay sa malalasang ulam.`,
    },
    ingredients,
    prep,
    steps,
    donenessSummary: veg.doneness,
  };
}

/**
 * Soup dish builder (fast 滾湯 for 30 min, medium simmer for 60 min, slow broth for 120 min)
 */
function buildSoupDish({
  tomato,
  egg,
  onion,
  rootVeg,
  requestedCuisine,
  spicy,
  timeBudget,
  sugarStatus,
}) {
  const cuisine = resolveCuisine(requestedCuisine, '廣東菜');
  const isQuick = timeBudget <= 30;
  const isSlow = timeBudget >= 120;

  const hasTomato = Boolean(tomato);
  const hasEgg = Boolean(egg);
  const hasOnion = Boolean(onion);
  const hasRoot = Boolean(rootVeg);

  const tomatoSource = hasTomato ? 'home' : 'buy';
  const eggSource = hasEgg ? 'home' : 'buy';

  // Choose base soup profile matching available ingredients + time budget
  const useTomatoEgg = hasTomato || hasEgg || !hasRoot;
  const simmerMins = isQuick ? 8 : isSlow ? 65 : 25;
  const totalMinutes = simmerMins + 5;

  const ingredients = [];
  if (useTomatoEgg) {
    ingredients.push(
      makeMultilingualIngredient(
        { 'zh-HK': '番茄', en: 'Tomatoes', id: 'Tomat segar', tl: 'Kamatis' },
        tomato?.quantity
          ? { 'zh-HK': tomato.quantity, en: tomato.quantity, id: tomato.quantity, tl: tomato.quantity }
          : { 'zh-HK': '2 個（約 250 克）', en: '2 medium (250g)', id: '2 buah (250g)', tl: '2 piraso (250g)' },
        tomatoSource
      ),
      makeMultilingualIngredient(
        { 'zh-HK': '雞蛋', en: 'Eggs', id: 'Telur ayam', tl: 'Itlog' },
        egg?.quantity
          ? { 'zh-HK': egg.quantity, en: egg.quantity, id: egg.quantity, tl: egg.quantity }
          : { 'zh-HK': '2 隻', en: '2 eggs', id: '2 butir', tl: '2 piraso' },
        eggSource
      )
    );
    if (hasOnion) {
      ingredients.push(
        makeMultilingualIngredient(
          { 'zh-HK': '洋蔥（令湯更清甜）', en: 'Onion (for natural sweetness)', id: 'Bawang bombay (pemanis alami)', tl: 'Sibuyas (pampatamis ng sabaw)' },
          { 'zh-HK': '1/4 個（切絲）', en: '1/4 onion (sliced)', id: '1/4 buah (iris tipis)', tl: '1/4 piraso (hiniwang manipis)' },
          'home'
        )
      );
    }
  } else {
    ingredients.push(
      makeMultilingualIngredient(
        rootVeg.names,
        rootVeg.defaultAmount,
        'home'
      ),
      makeMultilingualIngredient(
        { 'zh-HK': '雞蛋', en: 'Eggs', id: 'Telur ayam', tl: 'Itlog' },
        { 'zh-HK': '2 隻', en: '2 eggs', id: '2 butir', tl: '2 piraso' },
        eggSource
      )
    );
  }

  ingredients.push(
    makeMultilingualIngredient(
      { 'zh-HK': '清水', en: 'Water', id: 'Air putih', tl: 'Tubig' },
      {
        'zh-HK': isSlow ? '1200 毫升' : '850 毫升',
        en: isSlow ? '1200 ml' : '850 ml',
        id: isSlow ? '1200 ml' : '850 ml',
        tl: isSlow ? '1200 ml' : '850 ml',
      },
      'pantry'
    ),
    makeMultilingualIngredient(
      { 'zh-HK': '鹽', en: 'Salt', id: 'Garam', tl: 'Asin' },
      { 'zh-HK': '半茶匙（試味加減）', en: '1/2 tsp (to taste)', id: '1/2 sdt (sesuai selera)', tl: '1/2 kutsarita (ayon sa panlasa)' },
      'pantry'
    ),
    makeMultilingualIngredient(
      { 'zh-HK': '糖（中和茄酸提鮮）', en: 'Sugar (balances tomato acidity)', id: 'Gula (penyeimbang rasa asam)', tl: 'Asukal (pambalanse ng asim)' },
      { 'zh-HK': '半茶匙', en: '1/2 tsp', id: '1/2 sdt', tl: '1/2 kutsarita' },
      sugarStatus.found ? (sugarStatus.inStock ? 'pantry' : 'buy') : 'pantry'
    )
  );

  if (spicy) {
    ingredients.push(
      makeMultilingualIngredient(
        { 'zh-HK': '辣椒碎或白胡椒粉（開胃微辣）', en: 'Chili flakes or white pepper', id: 'Cabai iris atau lada putih', tl: 'Sili o pamintang puti' },
        { 'zh-HK': '半茶匙', en: '1/2 tsp', id: '1/2 sdt', tl: '1/2 kutsarita' },
        'pantry'
      )
    );
  }

  const soupNameByCuisine = {
    廣東菜: {
      'zh-HK': `${spicy ? '酸辣' : '家常'}番茄${hasOnion ? '洋蔥' : ''}蛋花${isSlow ? '老火清甜湯' : '滾湯'}`,
      en: `${spicy ? 'Hot & Sour ' : 'Cantonese '}Tomato${hasOnion ? ' Onion' : ''} Egg Drop Soup`,
      id: `Sup Tomat${hasOnion ? ' Bawang' : ''} Telur ${spicy ? 'Pedas Asam ' : ''}ala Kanton`,
      tl: `${spicy ? 'Maanghang na ' : ''}Sabaw ng Kamatis${hasOnion ? ', Sibuyas' : ''} at Itlog`,
    },
    日本菜: {
      'zh-HK': `${spicy ? '微辣' : '和風'}番茄${hasOnion ? '洋蔥' : ''}滑蛋清湯`,
      en: `${spicy ? 'Spicy ' : ''}Japanese-Style Tomato & Silky Egg Clear Soup`,
      id: `Sup Bening Tomat Telur ${spicy ? 'Pedas ' : ''}ala Jepang`,
      tl: `${spicy ? 'Maanghang na ' : ''}Japanese Clear Tomato & Egg Soup`,
    },
    東南亞菜: {
      'zh-HK': `${spicy ? '泰式酸辣' : '南洋清甜'}番茄蛋花湯`,
      en: `${spicy ? 'Spicy Tangy ' : ''}Southeast Asian Tomato Egg Soup`,
      id: `Sup Tomat Telur ${spicy ? 'Pedas Segar ' : ''}Asia Tenggara`,
      tl: `${spicy ? 'Maanghang-Maasim na ' : ''}Southeast Asian Tomato Egg Soup`,
    },
    意大利菜: {
      'zh-HK': `${spicy ? '微辣' : ''}意式田園番茄${hasOnion ? '洋蔥' : ''}蛋花湯`,
      en: `${spicy ? 'Spicy ' : ''}Italian Homestyle Tomato${hasOnion ? ' & Onion' : ''} Egg Soup`,
      id: `Sup Tomat ${spicy ? 'Pedas ' : ''}Telur ala Italia`,
      tl: `${spicy ? 'Maanghang na ' : ''}Italian Tomato & Egg Soup`,
    },
    美國菜: {
      'zh-HK': `${spicy ? '香辣' : ''}美式家常番茄${hasOnion ? '洋蔥' : ''}暖湯`,
      en: `${spicy ? 'Spicy ' : ''}American Homestyle Tomato${hasOnion ? ' Onion' : ''} Soup`,
      id: `Sup Tomat Hangat ${spicy ? 'Pedas ' : ''}ala Amerika`,
      tl: `${spicy ? 'Maanghang na ' : ''}American Homestyle Tomato Soup`,
    },
    其他西餐: {
      'zh-HK': `${spicy ? '微辣' : ''}西式番茄${hasOnion ? '洋蔥' : ''}蛋花湯`,
      en: `${spicy ? 'Spicy ' : ''}Western Tomato${hasOnion ? ' Onion' : ''} Egg Soup`,
      id: `Sup Tomat ${spicy ? 'Pedas ' : ''}ala Barat`,
      tl: `${spicy ? 'Maanghang na ' : ''}Western Tomato & Egg Soup`,
    },
  };

  const prep = {
    'zh-HK': [
      '番茄洗淨去蒂，切 6 至 8 件楔形厚角（厚切滾起更香甜）',
      '雞蛋打入碗加 1 茶匙水充分打散，令蛋花更滑嫩',
      ...(hasOnion ? ['1/4 個洋蔥切幼絲，落湯同煮可增添自然鮮甜'] : []),
    ],
    en: [
      'Wash and core tomatoes, then cut each into 6–8 thick wedges so they release rich flavor.',
      'Beat eggs in a bowl with 1 tsp water for extra-silky egg ribbons.',
      ...(hasOnion ? ['Thinly slice 1/4 onion to give the broth natural sweetness.'] : []),
    ],
    id: [
      'Cuci tomat, buang pangkalnya, lalu potong masing-masing menjadi 6–8 bagian tebal.',
      'Kocok lepas telur dengan 1 sdt air agar serabut telur lebih lembut.',
      ...(hasOnion ? ['Iris tipis 1/4 bawang bombay agar kuah semakin manis alami.'] : []),
    ],
    tl: [
      'Hugasan ang kamatis, alisin ang tangkay, at hiwain ang bawat isa sa 6–8 makakapal na piraso.',
      'Batihin ang itlog na may 1 kutsaritang tubig para maging malambot at makinis ang egg drop.',
      ...(hasOnion ? ['Hiwain nang manipis ang 1/4 sibuyas para natural na matamis ang sabaw.'] : []),
    ],
  };

  const steps = {
    'zh-HK': [
      {
        stepNumber: 1,
        instruction: `湯煲落半茶匙油中火快炒番茄塊${hasOnion ? '同洋蔥絲' : ''}約 1.5 分鐘，輕壓出橘紅色茄汁（先炒過湯味濃郁一倍）`,
        heat: HEAT_LABELS.med['zh-HK'],
        duration: '約 1.5 分鐘',
        donenessCue: '番茄邊緣微軟、煲底出現紅潤茄汁香氣',
      },
      {
        stepNumber: 2,
        instruction: `倒入${isSlow ? ' 1200 ' : ' 850 '}毫升清水（如趕時間直接落熱水更快滾），大火煲滾後轉${isSlow ? '細火慢熬' : '中火加蓋滾'}至番茄出味`,
        heat: isSlow ? HEAT_LABELS.low['zh-HK'] : HEAT_LABELS.med['zh-HK'],
        duration: `約 ${simmerMins} 分鐘`,
        donenessCue: '番茄皮微捲、湯色轉淡淡橘紅並聞到清甜茄香',
      },
      {
        stepNumber: 3,
        instruction: `加半茶匙鹽、半茶匙糖${spicy ? '同辣椒／白胡椒粉' : ''}試味。轉細火，以畫圓圈方式慢慢淋入蛋液，靜待 15 秒先輕輕推散，即熄火加蓋保溫`,
        heat: HEAT_LABELS.low['zh-HK'],
        duration: '約 1.5 分鐘',
        donenessCue: '蛋花呈雲朵狀完全凝固、無生蛋白即熟，熱騰騰即可飲用',
      },
    ],
    en: [
      {
        stepNumber: 1,
        instruction: `Warm 1/2 tsp oil in a soup pot over medium heat and sauté tomato wedges${hasOnion ? ' and sliced onion' : ''} for 1.5 mins, pressing lightly to release sweet red juice.`,
        heat: HEAT_LABELS.med.en,
        duration: 'About 1.5 mins',
        donenessCue: 'Tomatoes soften slightly and release a fragrant reddish juice at the pot bottom',
      },
      {
        stepNumber: 2,
        instruction: `Pour in ${isSlow ? '1200' : '850'} ml water (use hot kettle water to save time), bring to a boil on high, then cover and simmer on ${isSlow ? 'low' : 'medium'} heat until flavorful.`,
        heat: isSlow ? HEAT_LABELS.low.en : HEAT_LABELS.med.en,
        duration: `About ${simmerMins} mins`,
        donenessCue: 'Tomato skins curl and broth turns a warm light orange-red with sweet aroma',
      },
      {
        stepNumber: 3,
        instruction: `Season with 1/2 tsp salt, 1/2 tsp sugar${spicy ? ', and chili/white pepper' : ''}. Turn to low heat, slowly drizzle beaten egg in a spiral, wait 15 seconds before gently stirring once, then turn off heat and cover to keep warm.`,
        heat: HEAT_LABELS.low.en,
        duration: 'About 1.5 mins',
        donenessCue: 'Egg ribbons set completely into soft golden clouds with no raw white remaining',
      },
    ],
    id: [
      {
        stepNumber: 1,
        instruction: `Panaskan 1/2 sdt minyak di panci dengan api sedang, tumis tomat${hasOnion ? ' dan bawang bombay' : ''} sekitar 1,5 menit sambil ditekan ringan agar sari tomat keluar.`,
        heat: HEAT_LABELS.med.id,
        duration: 'Sekitar 1,5 menit',
        donenessCue: 'Tomat mulai melunak dan mengeluarkan sari merah harum',
      },
      {
        stepNumber: 2,
        instruction: `Tuang ${isSlow ? '1200' : '850'} ml air (pakai air panas agar cepat mendidih), didihkan dengan api besar lalu tutup dan masak dengan api ${isSlow ? 'kecil' : 'sedang'} hingga kuah harum.`,
        heat: isSlow ? HEAT_LABELS.low.id : HEAT_LABELS.med.id,
        duration: `Sekitar ${simmerMins} menit`,
        donenessCue: 'Kulit tomat sedikit terkelupas dan kuah berubah kemerahan harum manis',
      },
      {
        stepNumber: 3,
        instruction: `Tambahkan 1/2 sdt garam, 1/2 sdt gula${spicy ? ', dan cabai/lada putih' : ''}. Kecilkan api, tuang telur kocok melingkar perlahan, diamkan 15 detik baru aduk pelan, lalu matikan api dan tutup agar tetap hangat.`,
        heat: HEAT_LABELS.low.id,
        duration: 'Sekitar 1,5 menit',
        donenessCue: 'Serabut telur matang sempurna berwarna kuning lembut tanpa bagian putih mentah',
      },
    ],
    tl: [
      {
        stepNumber: 1,
        instruction: `Magpainit ng 1/2 kutsaritang mantika sa kaldero sa katamtamang apoy, igisa ang kamatis${hasOnion ? ' at sibuyas' : ''} nang 1.5 minuto at pisain nang bahagya para lumabas ang matamis na katas.`,
        heat: HEAT_LABELS.med.tl,
        duration: 'Mga 1.5 minuto',
        donenessCue: 'Bahagyang malambot ang kamatis at may mapula-pulang mabangong katas sa ilalim',
      },
      {
        stepNumber: 2,
        instruction: `Ibuhos ang ${isSlow ? '1200' : '850'} ml tubig (gumamit ng mainit na tubig para mas mabilis), pakuluin sa malakas na apoy, saka takpan at pakuluan sa ${isSlow ? 'mahinang' : 'katamtamang'} apoy hanggang lumabas ang lasa.`,
        heat: isSlow ? HEAT_LABELS.low.tl : HEAT_LABELS.med.tl,
        duration: `Mga ${simmerMins} minuto`,
        donenessCue: 'Kumulot nang bahagya ang balat ng kamatis at namula-kahel na ang sabaw',
      },
      {
        stepNumber: 3,
        instruction: `Timplahan ng 1/2 kutsaritang asin, 1/2 kutsaritang asukal${spicy ? ', at sili/pamintang puti' : ''}. Hinaan ang apoy, dahan-dahang ibuhos nang paikot ang binating itlog, maghintay ng 15 segundo bago haluin nang marahan, patayin ang apoy at takpan para manatiling mainit.`,
        heat: HEAT_LABELS.low.tl,
        duration: 'Mga 1.5 minuto',
        donenessCue: 'Ganap nang buo at malambot ang itlog, walang natitirang malinaw na hilaw na puti',
      },
    ],
  };

  return {
    id: 'soup',
    slot: 'soup',
    resolvedCuisine: cuisine,
    spicy,
    usesSoy: false,
    soyMissing: false,
    totalMinutes,
    marinateOrWaitMinutes: simmerMins,
    name: soupNameByCuisine[cuisine] || soupNameByCuisine['廣東菜'],
    summary: {
      'zh-HK': isQuick
        ? '12 分鐘快手滾湯，先炒香番茄再落蛋花，酸甜清潤零難度。'
        : isSlow
        ? '慢熬出濃郁自然茄甜，配滑蛋暖胃又滋潤。'
        : '中火慢滾出濃香茄汁，酸甜開胃最啱香港家庭晚餐。',
      en: isQuick
        ? 'Fast 12-minute rolling soup — sautéing tomatoes first doubles the sweet savory flavor.'
        : 'Gently simmered for rich natural tomato sweetness and silky egg ribbons.',
      id: isQuick
        ? 'Sup cepat 12 menit — menumis tomat lebih dulu membuat kuah dua kali lebih harum manis.'
        : 'Dimasak perlahan hingga rasa tomat manis meresap dengan serabut telur lembut.',
      tl: isQuick
        ? 'Mabilisang 12-minutong sabaw — mas malinamnam kapag ginisa muna ang kamatis bago sabawan.'
        : 'Dahan-dahang pinakuluan para lumabas ang natural na tamis ng kamatis at malambot na itlog.',
    },
    ingredients,
    prep,
    steps,
    donenessSummary: {
      'zh-HK': '番茄軟熟出汁、蛋花完全凝固呈嫩黃色即成',
      en: 'Tomatoes are tender and egg ribbons are completely set',
      id: 'Tomat empuk dan serabut telur matang sempurna',
      tl: 'Malambot na ang kamatis at ganap nang luto ang itlog',
    },
  };
}

/**
 * Build beginner-friendly parallel full-meal cooking order guaranteed <= timeBudget.
 */
export function buildCookingOrder({ mealType, timeBudget, dishes }) {
  if (mealType === '2_0') {
    const [main, veg] = dishes;
    const isQuick = timeBudget <= 30;
    const isSlow = timeBudget >= 120;
    const total = isQuick ? 21 : isSlow ? 58 : 34;

    const order = isQuick
      ? [
          {
            timeRange: { 'zh-HK': '0–6 分鐘', en: '0–6 min', id: '0–6 mnt', tl: '0–6 min' },
            title: { 'zh-HK': '備料＋先醃主菜', en: 'Prep & quick-marinate main', id: 'Persiapan & marinasi lauk utama', tl: 'Paghahanda at pagbabad ng ulam' },
            detail: {
              'zh-HK': `先切好「${main.name['zh-HK']}」落調味料醃 5 分鐘；趁醃肉時間洗切「${veg.name['zh-HK']}」瀝乾備用。`,
              en: `Cut and season "${main.name.en}" first (5-min marinade); while waiting, wash and chop "${veg.name.en}".`,
              id: `Potong dan marinasi "${main.name.id}" dulu (5 menit); sambil menunggu, cuci dan potong "${veg.name.id}".`,
              tl: `Hiwain at ibabad muna ang "${main.name.tl}" (5 minuto); habang naghihintay, hugasan at hiwain ang "${veg.name.tl}".`,
            },
          },
          {
            timeRange: { 'zh-HK': '6–16 分鐘', en: '6–16 min', id: '6–16 mnt', tl: '6–16 min' },
            title: { 'zh-HK': '烹煮主菜並上碟保溫', en: 'Cook main dish & plate warm', id: 'Masak lauk utama lalu sajikan', tl: 'Lutuin ang pangunahing ulam' },
            detail: {
              'zh-HK': `用平底鑊完成「${main.name['zh-HK']}」上碟；若菜用灼法，最後 3 分鐘可同步開另一細煲燒滾水！`,
              en: `Cook "${main.name.en}" in the frying pan and plate. If blanching greens, boil water in a small pot during the last 3 minutes in parallel!`,
              id: `Masak "${main.name.id}" di wajan lalu pindahkan ke piring. Jika merebus sayur, didihkan air di panci kecil secara bersamaan di 3 menit terakhir!`,
              tl: `Lutuin ang "${main.name.tl}" sa kawali at ihain. Kung pakukuluan ang gulay, magpakulo na ng tubig sa kabilang kaldero sa huling 3 minuto!`,
            },
          },
          {
            timeRange: { 'zh-HK': '16–21 分鐘', en: '16–21 min', id: '16–21 mnt', tl: '16–21 min' },
            title: { 'zh-HK': '快手煮蔬菜＋兩餸齊上枱', en: 'Quick-cook greens & serve hot', id: 'Masak sayur cepat & sajikan bersama', tl: 'Mabilisang luto ng gulay at ihain' },
            detail: {
              'zh-HK': `5 分鐘完成「${veg.name['zh-HK']}」，保持翠綠爽脆，連同熱辣辣主菜一齊上枱！`,
              en: `Finish "${veg.name.en}" in 5 minutes so it stays crisp and bright green, then serve both dishes hot together!`,
              id: `Selesaikan "${veg.name.id}" dalam 5 menit agar tetap hijau renyah, lalu sajikan kedua hidangan hangat bersamaan!`,
              tl: `Tapusin ang "${veg.name.tl}" sa loob ng 5 minuto para malutong at matingkad na berde, saka ihain nang sabay habang mainit!`,
            },
          },
        ]
      : [
          {
            timeRange: { 'zh-HK': '0–15 分鐘', en: '0–15 min', id: '0–15 mnt', tl: '0–15 min' },
            title: { 'zh-HK': '切料同醃味入味', en: 'Prep & flavor marinade', id: 'Potong bahan & marinasi', tl: 'Paghiwa at pagbabad' },
            detail: {
              'zh-HK': `切好「${main.name['zh-HK']}」醃 12–15 分鐘更入味；同時洗切「${veg.name['zh-HK']}」並調好醬汁。`,
              en: `Prep and marinate "${main.name.en}" for 12–15 mins; meanwhile wash and cut "${veg.name.en}" and mix sauces.`,
              id: `Siapkan dan marinasi "${main.name.id}" selama 12–15 menit; sementara itu cuci potong "${veg.name.id}" dan campur saus.`,
              tl: `Ihanda at ibabad ang "${main.name.tl}" nang 12–15 minuto; habang naghihintay, linisin ang "${veg.name.tl}" at timplahin ang sarsa.`,
            },
          },
          {
            timeRange: { 'zh-HK': isSlow ? '15–52 分鐘' : '15–28 分鐘', en: isSlow ? '15–52 min' : '15–28 min', id: isSlow ? '15–52 mnt' : '15–28 mnt', tl: isSlow ? '15–52 min' : '15–28 min' },
            title: { 'zh-HK': '主菜煎香慢燜', en: 'Sear & braise main dish', id: 'Masak lauk utama hingga meresap', tl: 'Iprito at palambutin ang ulam' },
            detail: {
              'zh-HK': `先煎香再轉火燜煮「${main.name['zh-HK']}」，最後 5 分鐘開另一爐頭預備炒／灼青菜。`,
              en: `Sear then simmer "${main.name.en}" until tender; in the final 5 mins warm the second burner for the vegetable.`,
              id: `Panggang lalu ungkep "${main.name.id}" hingga empuk; di 5 menit terakhir panaskan kompor kedua untuk sayur.`,
              tl: `Iprito muna saka pakuluan nang dahan-dahan ang "${main.name.tl}"; sa huling 5 minuto ihanda ang kabilang kalan para sa gulay.`,
            },
          },
          {
            timeRange: { 'zh-HK': isSlow ? '52–58 分鐘' : '28–34 分鐘', en: isSlow ? '52–58 min' : '28–34 min', id: isSlow ? '52–58 mnt' : '28–34 mnt', tl: isSlow ? '52–58 min' : '28–34 min' },
            title: { 'zh-HK': '青菜快熟＋開飯上枱', en: 'Cook greens & serve together', id: 'Masak sayur & sajikan hangat', tl: 'Lutuin ang gulay at ihain' },
            detail: {
              'zh-HK': `最後煮「${veg.name['zh-HK']}」確保翠綠唔變黃，即時上枱開飯！`,
              en: `Cook "${veg.name.en}" last so it stays vibrant green, then serve the complete dinner hot!`,
              id: `Masak "${veg.name.id}" terakhir agar tidak layu kekuningan, lalu hidangkan selagi hangat!`,
              tl: `Huling lutuin ang "${veg.name.tl}" para sariwa at matingkad na berde, saka ihain agad!`,
            },
          },
        ];

    return { estimatedTotalMinutes: Math.min(total, timeBudget), order };
  }

  // 3_1 三餸一湯
  const [main1, main2, veg, soup] = dishes;
  if (timeBudget <= 30) {
    return {
      estimatedTotalMinutes: 27,
      order: [
        {
          timeRange: { 'zh-HK': '0–6 分鐘', en: '0–6 min', id: '0–6 mnt', tl: '0–6 min' },
          title: { 'zh-HK': '先醃主菜一＋一口氣備齊全餐料', en: 'Marinate Main 1 & prep all ingredients', id: 'Marinasi Lauk 1 & siapkan semua bahan', tl: 'Ibabad ang Ulam 1 at ihanda lahat ng sangkap' },
          detail: {
            'zh-HK': `第一件事切好「${main1.name['zh-HK']}」落味醃 5 分鐘；趁醃肉即刻切洋蔥、番茄、洗切「${veg.name['zh-HK']}」、打散雞蛋，並印乾「${main2.name['zh-HK']}」抹味。`,
            en: `First cut and season "${main1.name.en}" (5-min marinade); while it rests, slice onion & tomato, wash/cut "${veg.name.en}", beat eggs, and pat dry "${main2.name.en}".`,
            id: `Pertama potong dan marinasi "${main1.name.id}" (5 menit); sambil menunggu, potong bawang, tomat, siapkan "${veg.name.id}", kocok telur, dan keringkan "${main2.name.id}".`,
            tl: `Unang hiwain at ibabad ang "${main1.name.tl}" (5 minuto); habang nakababad, hiwain ang sibuyas at kamatis, linisin ang "${veg.name.tl}", batiin ang itlog, at punasan nang tuyo ang "${main2.name.tl}".`,
          },
        },
        {
          timeRange: { 'zh-HK': '6–14 分鐘', en: '6–14 min', id: '6–14 mnt', tl: '6–14 min' },
          title: { 'zh-HK': '雙爐同步：滾湯＋煎主菜一', en: 'Dual burners: Simmer soup + cook Main 1', id: 'Dua kompor bersamaan: Masak sup + Lauk 1', tl: 'Sabay sa 2 kalan: Pakuluan ang sabaw + lutuin ang Ulam 1' },
          detail: {
            'zh-HK': `爐頭 A：炒香番茄加熱水滾起「${soup.name['zh-HK']}」轉中火蓋蓋滾。同時爐頭 B：用平底鑊完成「${main1.name['zh-HK']}」並上碟。`,
            en: `Burner A: Sauté tomatoes, add hot water, and simmer "${soup.name.en}" covered. Simultaneously on Burner B: pan-sear and finish "${main1.name.en}", then plate.`,
            id: `Kompor A: Tumis tomat, tambah air panas, dan didihkan "${soup.name.id}" tertutup. Bersamaan di Kompor B: masak "${main1.name.id}" sampai matang lalu angkat.`,
            tl: `Kalan A: Igisa ang kamatis, lagyan ng mainit na tubig, at pakuluan ang "${soup.name.tl}". Kasabay nito sa Kalan B: lutuin ang "${main1.name.tl}" at hanguin.`,
          },
        },
        {
          timeRange: { 'zh-HK': '14–22 分鐘', en: '14–22 min', id: '14–22 mnt', tl: '14–22 min' },
          title: { 'zh-HK': '煎主菜二＋湯落蛋花保溫', en: 'Cook Main 2 + finish soup with egg drop', id: 'Masak Lauk 2 + masukkan telur ke sup', tl: 'Lutuin ang Ulam 2 + lagyan ng itlog ang sabaw' },
          detail: {
            'zh-HK': `抹淨平底鑊烹煮「${main2.name['zh-HK']}」（約 7–8 分鐘）上碟；空檔將蛋液淋入「${soup.name['zh-HK']}」調味熄火加蓋保溫。`,
            en: `Wipe pan clean and cook "${main2.name.en}" (7–8 mins) then plate; during the final minute drizzle egg into "${soup.name.en}", turn off heat, and cover warm.`,
            id: `Lap wajan lalu masak "${main2.name.id}" (7–8 menit) dan angkat; sambil jalan tuang telur ke "${soup.name.id}", matikan api dan tutup hangat.`,
            tl: `Punasan ang kawali at lutuin ang "${main2.name.tl}" (7–8 minuto) saka hanguin; sa huling minuto ibuhos ang itlog sa "${soup.name.tl}", patayin ang apoy at takpan.`,
          },
        },
        {
          timeRange: { 'zh-HK': '22–27 分鐘', en: '22–27 min', id: '22–27 mnt', tl: '22–27 min' },
          title: { 'zh-HK': '最後快煮蔬菜＋三餸一湯齊上枱', en: 'Quick-cook greens & serve all 4 hot', id: 'Masak sayur terakhir & sajikan semua hangat', tl: 'Huling lutuin ang gulay at ihain ang lahat nang mainit' },
          detail: {
            'zh-HK': `大火 4–5 分鐘煮好「${veg.name['zh-HK']}」，翠綠爽口，全餐 27 分鐘內熱辣辣上枱！`,
            en: `Quick-cook "${veg.name.en}" over high heat in 4–5 mins so it hits the table crisp green — full 3-dish + soup dinner ready in 27 mins!`,
            id: `Masak cepat "${veg.name.id}" di api besar 4–5 menit agar tetap hijau renyah — seluruh menu lengkap siap hangat dalam 27 menit!`,
            tl: `Mabilisang lutuin ang "${veg.name.tl}" sa malakas na apoy nang 4–5 minuto — buong 3 ulam at 1 sabaw handa sa loob ng 27 minuto!`,
          },
        },
      ],
    };
  }

  if (timeBudget <= 60) {
    return {
      estimatedTotalMinutes: 50,
      order: [
        {
          timeRange: { 'zh-HK': '0–12 分鐘', en: '0–12 min', id: '0–12 mnt', tl: '0–12 min' },
          title: { 'zh-HK': '醃肉備料（預留入味時間）', en: 'Marinate proteins & full prep', id: 'Marinasi daging & persiapan bahan', tl: 'Pagbabad ng karne at paghahanda' },
          detail: {
            'zh-HK': `切好「${main1.name['zh-HK']}」同「${main2.name['zh-HK']}」分別醃 10–12 分鐘；趁醃製洗切「${veg.name['zh-HK']}」同湯料。`,
            en: `Prep and season "${main1.name.en}" and "${main2.name.en}" (10–12 min rest); meanwhile wash and chop "${veg.name.en}" and soup ingredients.`,
            id: `Siapkan dan marinasi "${main1.name.id}" serta "${main2.name.id}" (10–12 menit); sementara itu potong "${veg.name.id}" dan bahan sup.`,
            tl: `Ihanda at ibabad ang "${main1.name.tl}" at "${main2.name.tl}" (10–12 minuto); habang naghihintay, ihanda ang "${veg.name.tl}" at sangkap ng sabaw.`,
          },
        },
        {
          timeRange: { 'zh-HK': '12–34 分鐘', en: '12–34 min', id: '12–34 mnt', tl: '12–34 min' },
          title: { 'zh-HK': '開爐煲湯＋同步煮主菜一', en: 'Simmer soup + cook Main 1 in parallel', id: 'Masak sup + Lauk 1 bersamaan', tl: 'Pakuluan ang sabaw + lutuin ang Ulam 1' },
          detail: {
            'zh-HK': `爐頭 A 開始煲「${soup.name['zh-HK']}」（約 25 分鐘中火滾出濃味）；爐頭 B 從容烹煮「${main1.name['zh-HK']}」並上碟蓋好保溫。`,
            en: `Burner A: Simmer "${soup.name.en}" gently for ~25 mins. Burner B: Cook "${main1.name.en}" calmly, plate, and cover loosely to keep warm.`,
            id: `Kompor A: Masak "${soup.name.id}" sekitar 25 menit hingga kaya rasa. Kompor B: Masak "${main1.name.id}" lalu sajikan hangat.`,
            tl: `Kalan A: Pakuluan ang "${soup.name.tl}" nang mga 25 minuto. Kalan B: Lutuin ang "${main1.name.tl}" at takpan nang bahagya para mainit.`,
          },
        },
        {
          timeRange: { 'zh-HK': '34–44 分鐘', en: '34–44 min', id: '34–44 mnt', tl: '34–44 min' },
          title: { 'zh-HK': '煎主菜二＋湯落蛋花', en: 'Cook Main 2 + finish soup', id: 'Masak Lauk 2 + selesaikan sup', tl: 'Lutuin ang Ulam 2 + tapusin ang sabaw' },
          detail: {
            'zh-HK': `烹煮「${main2.name['zh-HK']}」上碟；同時「${soup.name['zh-HK']}」調味落蛋花熄火保溫。`,
            en: `Cook "${main2.name.en}" and plate; finish seasoning and egg drop in "${soup.name.en}" then cover off-heat.`,
            id: `Masak "${main2.name.id}" sampai matang; bumbui dan masukkan telur ke "${soup.name.id}" lalu matikan api.`,
            tl: `Lutuin ang "${main2.name.tl}"; timplahan at lagyan ng itlog ang "${soup.name.tl}" saka patayin ang apoy.`,
          },
        },
        {
          timeRange: { 'zh-HK': '44–50 分鐘', en: '44–50 min', id: '44–50 mnt', tl: '44–50 min' },
          title: { 'zh-HK': '快炒／灼蔬菜＋開飯', en: 'Cook greens last & serve dinner', id: 'Masak sayur terakhir & sajikan', tl: 'Huling lutuin ang gulay at ihain' },
          detail: {
            'zh-HK': `最後 5 分鐘快手完成「${veg.name['zh-HK']}」，三餸一湯 50 分鐘內從容上枱！`,
            en: `Finish "${veg.name.en}" in the final 5 mins — full dinner served hot within 50 mins!`,
            id: `Selesaikan "${veg.name.id}" di 5 menit terakhir — makan malam lengkap siap dalam 50 menit!`,
            tl: `Tapusin ang "${veg.name.tl}" sa huling 5 minuto — handa na ang buong hapunan sa loob ng 50 minuto!`,
          },
        },
      ],
    };
  }

  // 120 minutes (slow-simmer + rich braised dinner)
  return {
    estimatedTotalMinutes: 102,
    order: [
      {
        timeRange: { 'zh-HK': '0–20 分鐘', en: '0–20 min', id: '0–20 mnt', tl: '0–20 min' },
        title: { 'zh-HK': '仔細備料＋先開慢熬湯底', en: 'Full prep & start slow-simmer soup', id: 'Persiapan lengkap & mulai sup rebus pelan', tl: 'Paghahanda at pagsisimula ng sabaw' },
        detail: {
          'zh-HK': `醃好「${main1.name['zh-HK']}」（靜置 18 分鐘更入味），同時炒香湯料加水開細火慢熬「${soup.name['zh-HK']}」。`,
          en: `Season "${main1.name.en}" (18-min deep marinade), and get "${soup.name.en}" onto a gentle slow simmer first.`,
          id: `Marinasi "${main1.name.id}" selama 18 menit, sambil memulai rebusan pelan "${soup.name.id}".`,
          tl: `Ibabad nang 18 minuto ang "${main1.name.tl}" habang sinisimulan nang pakuluan nang dahan-dahan ang "${soup.name.tl}".`,
        },
      },
      {
        timeRange: { 'zh-HK': '20–62 分鐘', en: '20–62 min', id: '20–62 mnt', tl: '20–62 min' },
        title: { 'zh-HK': '慢燜主菜一（湯繼續細火熬甜）', en: 'Slow-braise Main 1 while soup simmers', id: 'Ungkep Lauk 1 sambil sup terus dimasak', tl: 'Palambutin ang Ulam 1 habang kumukulo ang sabaw' },
        detail: {
          'zh-HK': `煎香「${main1.name['zh-HK']}」後轉細火加蓋慢燜至軟腍收汁；期間處理好「${main2.name['zh-HK']}」同「${veg.name['zh-HK']}」。`,
          en: `Sear then cover and slow-braise "${main1.name.en}" until fork-tender; prep "${main2.name.en}" and "${veg.name.en}" during simmering.`,
          id: `Panggang lalu ungkep pelan "${main1.name.id}" hingga sangat empuk; siapkan "${main2.name.id}" dan "${veg.name.id}" sambil menunggu.`,
          tl: `Iprito saka palambutin nang dahan-dahan ang "${main1.name.tl}"; ihanda ang "${main2.name.tl}" at "${veg.name.tl}" habang naghihintay.`,
        },
      },
      {
        timeRange: { 'zh-HK': '62–92 分鐘', en: '62–92 min', id: '62–92 mnt', tl: '62–92 min' },
        title: { 'zh-HK': '主菜一收汁＋煎主菜二＋湯完成', en: 'Glaze Main 1, cook Main 2 & finish soup', id: 'Selesaikan Lauk 1, masak Lauk 2 & sup', tl: 'Tapusin ang Ulam 1, lutuin ang Ulam 2 at sabaw' },
        detail: {
          'zh-HK': `「${main1.name['zh-HK']}」大火收汁上碟；再煎香「${main2.name['zh-HK']}」；「${soup.name['zh-HK']}」最後調味落蛋花熄火保溫。`,
          en: `Reduce glaze on "${main1.name.en}" and plate; sear "${main2.name.en}"; season and finish "${soup.name.en}" off-heat.`,
          id: `Kentalkan saus "${main1.name.id}" lalu angkat; masak "${main2.name.id}"; bumbui dan selesaikan "${soup.name.id}".`,
          tl: `Palaputin ang sarsa ng "${main1.name.tl}"; lutuin ang "${main2.name.tl}"; timplahan at tapusin ang "${soup.name.tl}".`,
        },
      },
      {
        timeRange: { 'zh-HK': '92–102 分鐘', en: '92–102 min', id: '92–102 mnt', tl: '92–102 min' },
        title: { 'zh-HK': '最後炒／灼蔬菜＋全餐豐盛上枱', en: 'Cook greens last & serve feast hot', id: 'Masak sayur terakhir & sajikan bersama', tl: 'Huling lutuin ang gulay at ihain nang mainit' },
        detail: {
          'zh-HK': `快手完成「${veg.name['zh-HK']}」，連同慢燜主菜同濃甜湯水齊齊上枱（總計約 102 分鐘，充裕完成）。`,
          en: `Finish "${veg.name.en}" fresh at the end and bring the whole rich meal to the table (~102 mins total).`,
          id: `Masak cepat "${veg.name.id}" di akhir agar segar renyah, sajikan semua hidangan hangat (~102 menit total).`,
          tl: `Mabilisang lutuin ang "${veg.name.tl}" sa huli at ihain ang masaganang hapunan (~102 minuto kabuuan).`,
        },
      },
    ],
  };
}

/**
 * Project internal multilingual menu object into a clean localized menu for a single language.
 */
export function localizeInternalMenu(internalMenu, lang = 'zh-HK') {
  const safeLang = SUPPORTED_LANGS.includes(lang) ? lang : 'zh-HK';
  const pick = (obj) => (obj && typeof obj === 'object' ? obj[safeLang] ?? obj['zh-HK'] : obj);
  const servingsMeta = getServingsMeta(internalMenu.servings);
  const scale = servingsMeta.scale;
  const sLabel = servingsMeta.labels[safeLang];

  const batchNote =
    String(internalMenu.servings) === '5-7'
      ? {
          'zh-HK': '（5–7 人大份量貼士：肉類／魚柳建議分 2 批落鑊煎，避免一次落太多令鑊降溫出水）',
          en: '(Tip for 5–7 servings: sear meat/fish in 2 batches so the pan stays hot and browns evenly)',
          id: '(Tips porsi 5–7 orang: goreng daging/ikan dalam 2 tahap agar wajan tetap panas dan matang merata)',
          tl: '(Tip para sa 5–7 tao: iprito ang karne/isda nang dalawang batch para hindi lumamig ang kawali at pantay ang luto)',
        }[safeLang]
      : '';

  return {
    menuTitle: pick(internalMenu.menuTitle),
    summary: pick(internalMenu.summary),
    mealType: internalMenu.mealType,
    timeBudget: internalMenu.timeBudget,
    estimatedTotalMinutes: internalMenu.estimatedTotalMinutes,
    servings: String(internalMenu.servings || '2'),
    servingsLabel: sLabel,
    shortageDetected: internalMenu.shortageDetected,
    shoppingList: internalMenu.shoppingList.map((s) => ({
      item: pick(s.item),
      amount: scaleAmountString(pick(s.amount), scale),
      reason: pick(s.reason),
    })),
    alternatives: internalMenu.alternatives.map((a) => ({
      title: pick(a.title),
      description: pick(a.description),
    })),
    cookingOrder: internalMenu.cookingOrder.map((c) => ({
      timeRange: pick(c.timeRange),
      title: pick(c.title),
      detail: pick(c.detail),
    })),
    dishes: internalMenu.dishes.map((d) => {
      if (d._curated) {
        const loc = localizeCuratedRecipe(d._curated, {
          lang: safeLang,
          servings: internalMenu.servings,
          slotOverride: d.slot,
          homeKeys: d._homeKeys,
          inStockPantryKeys: d._inStockPantryKeys,
        });
        const isMain = d.slot === 'main1' || d.slot === 'main2' || d.slot === 'main';
        if (isMain && batchNote) {
          loc.prep = [...loc.prep, batchNote];
        }
        return loc;
      }
      const basePrep = d.prep[safeLang] || d.prep['zh-HK'];
      const isMain = d.slot === 'main1' || d.slot === 'main2' || d.slot === 'main';
      const rawSteps = d.steps[safeLang] || d.steps['zh-HK'] || [];
      return {
        id: d.id,
        slot: d.slot,
        slotLabel: pick(SLOT_LABELS[d.slot] || SLOT_LABELS.main),
        name: pick(d.name),
        cuisine: pick(CUISINE_NAMES[d.resolvedCuisine] || CUISINE_NAMES['廣東菜']),
        cuisineKey: d.resolvedCuisine || '廣東菜',
        spicy: d.spicy,
        servingsLabel: sLabel,
        totalMinutes: d.totalMinutes,
        marinateOrWaitMinutes: d.marinateOrWaitMinutes,
        summary: pick(d.summary),
        photoUrl: resolveDishPhotoUrl({
          photoUrl: d.photoUrl,
          cuisine: d.resolvedCuisine,
          slot: d.slot,
          name: pick(d.name),
          proteinGroup: d.proteinGroup,
        }),
        proteinGroup: d.proteinGroup || null,
        ingredients: d.ingredients.map((ing) => ({
          name: pick(ing.names),
          amount: ing.isUserQty ? pick(ing.amounts) : scaleAmountString(pick(ing.amounts), scale),
          source: ing.source,
        })),
        prep: isMain && batchNote ? [...basePrep, batchNote] : basePrep,
        steps: rawSteps.map((st) => ({
          ...st,
          anim: st.anim || inferStepAnim(st.instruction, st.heat),
        })),
        donenessSummary: pick(d.donenessSummary),
      };
    }),
    mode: internalMenu.mode,
    provider: internalMenu.provider,
    model: internalMenu.model,
    language: safeLang,
  };
}

/**
 * Main Demo/Fallback Culinary Menu Generator
 * Returns `{ menu, translations }` where `translations` contains all 4 languages prebuilt!
 */
export function generateDemoMenuPlan(payload) {
  const {
    ingredients: rawIngredients = [],
    pantry = [],
    mealType = '3_1',
    dishSpecs = [],
    timeBudget = 30,
    servings = '2',
    excludeIds = [],
    slotRecipeIds = {},
    dietary = [],
  } = payload;

  const safeServings = ['1', '2', '3-4', '5-7'].includes(String(servings)) ? String(servings) : '2';
  const servingsMeta = getServingsMeta(safeServings);
  const { homeKeys, inStockPantryKeys, outOfStockPantryKeys } = buildUserKeySets(rawIngredients, pantry);
  const usedIds = new Set(Array.isArray(excludeIds) ? excludeIds : []);
  const usedProteinGroups = new Set();

  const wrapCuratedDish = (recipe, slot, soyInStock) => ({
    _curated: recipe,
    _homeKeys: homeKeys,
    _inStockPantryKeys: inStockPantryKeys,
    id: recipe.id,
    slot,
    resolvedCuisine: recipe.cuisine,
    spicy: recipe.spicy,
    totalMinutes: recipe.min,
    proteinGroup: recipe.g || null,
    soyMissing: !soyInStock && recipe.ing.some(([k]) => k === 'soy_sauce'),
    name: {
      'zh-HK': recipe.name[0],
      en: recipe.name[1],
      id: recipe.name[2],
      tl: recipe.name[3],
    },
  });

  // 1. Classify user ingredients
  const classified = rawIngredients
    .filter((i) => i && String(i.name || '').trim())
    .map((i) => ({
      ...matchCatalogItem(i.name),
      quantity: String(i.quantity || '').trim(),
      rawName: String(i.name).trim(),
    }));

  const proteins = [];
  const seenProteinGroups = new Set();
  for (const item of classified) {
    if (item.category === 'protein') {
      const grp = item.proteinGroup || item.key;
      if (!seenProteinGroups.has(grp)) {
        seenProteinGroups.add(grp);
        proteins.push(item);
      }
    }
  }

  const vegs = classified.filter((i) => i.category === 'vegetable');
  const eggs = classified.filter((i) => i.key === 'egg');
  const tofus = classified.filter((i) => i.key === 'tofu');
  const onions = classified.filter((i) => i.key === 'onion');
  const tomatoes = classified.filter((i) => i.key === 'tomato');
  const rootVegs = classified.filter((i) => i.key === 'potato');

  // 2. Check all 8 default pantry staples (米、油、鹽、糖、豉油、薑、蒜、黑胡椒)
  const riceStatus = getPantryStatus(pantry, ['米', '白米', '絲苗米', 'rice']);
  const oilStatus = getPantryStatus(pantry, ['油', '食油', '煮食油', 'oil']);
  const saltStatus = getPantryStatus(pantry, ['鹽', '幼鹽', 'salt']);
  const sugarStatus = getPantryStatus(pantry, ['糖', '砂糖', 'sugar']);
  const soyStatus = getPantryStatus(pantry, ['豉油', '生抽', '醬油', 'soy']);
  const gingerStatus = getPantryStatus(pantry, ['薑', '姜', 'ginger']);
  const garlicStatus = getPantryStatus(pantry, ['蒜', '蒜頭', 'garlic']);
  const pepperStatus = getPantryStatus(pantry, ['黑胡椒', '黑椒', 'black pepper']);

  const shoppingList = [];
  const alternatives = [];

  const getSpec = (slot) =>
    dishSpecs.find((s) => s.slot === slot) || {
      slot,
      cuisine: '由食材決定',
      spicy: false,
    };

  // Fallback default items when user lacks ingredients
  const defaultChicken = INGREDIENT_CATALOG.find((x) => x.key === 'chicken_thigh');
  const defaultFish = INGREDIENT_CATALOG.find((x) => x.key === 'fish_fillet');
  const defaultChoySum = INGREDIENT_CATALOG.find((x) => x.key === 'choy_sum');

  const dishes = [];

  if (mealType === '3_1') {
    // --- MAIN 1 ---
    let main1Protein = proteins[0];
    let main1Source = 'home';
    if (!main1Protein) {
      main1Protein = defaultChicken;
      main1Source = 'buy';
      shoppingList.push({
        item: defaultChicken.names,
        amount: defaultChicken.defaultAmount,
        reason: {
          'zh-HK': '「三餸一湯」第一道肉類／魚類主菜需要',
          en: 'Needed for Main Dish 1 (meat/fish) in the 3-dish + soup meal',
          id: 'Dibutuhkan untuk Lauk Utama 1 pada menu 3 lauk + 1 sup',
          tl: 'Kailangan para sa Pangunahing Ulam 1 sa 3 ulam + 1 sabaw',
        },
      });
    }

    // --- MAIN 2 (must be a DIFFERENT meat/fish protein!) ---
    let main2Protein = proteins[1];
    let main2Source = 'home';
    if (!main2Protein) {
      main2Protein = main1Protein.proteinGroup === 'fish' ? defaultChicken : defaultFish;
      main2Source = 'buy';
      shoppingList.push({
        item: main2Protein.names,
        amount: main2Protein.defaultAmount,
        reason: {
          'zh-HK': '「三餸一湯」需要兩款不同肉類／魚類主菜，屋企現有肉類／魚類只有一款',
          en: '3 dishes + soup requires two distinct meat/fish mains; only one was found at home',
          id: 'Menu 3 lauk + 1 sup membutuhkan 2 jenis daging/ikan berbeda; di rumah baru tersedia 1 jenis',
          tl: 'Kailangan ng 2 magkaibang karne/isda para sa 3 ulam + 1 sabaw; isa lang ang nasa bahay',
        },
      });

      if (eggs.length > 0 || tofus.length > 0) {
        const swapItem = eggs[0] || tofus[0];
        alternatives.push({
          title: {
            'zh-HK': `唔買第二款肉／魚：改用手頭嘅「${swapItem.names['zh-HK']}」頂替主菜二`,
            en: `Skip buying a 2nd meat/fish: use your ${swapItem.names.en} for Main Dish 2`,
            id: `Tanpa beli daging kedua: ganti Lauk 2 dengan ${swapItem.names.id} yang sudah ada`,
            tl: `Huwag nang bumili ng ika-2 karne: gamitin ang ${swapItem.names.tl} na nasa bahay`,
          },
          description: {
            'zh-HK': `如果唔想落街買${main2Protein.names['zh-HK']}，可以直接用手頭嘅${swapItem.names['zh-HK']}${tomatoes[0] ? '配番茄炒滑蛋' : onions[0] ? '配洋蔥煎香' : '煎至金黃淋少許豉油'}頂替第二道主菜，一樣夠餸送飯！`,
            en: `If you prefer not to shop for ${main2Protein.names.en.toLowerCase()}, cook your ${swapItem.names.en.toLowerCase()} ${tomatoes[0] ? 'scrambled with tomatoes' : onions[0] ? 'pan-seared with onions' : 'pan-seared with light seasoning'} instead!`,
            id: `Jika tidak ingin membeli ${main2Protein.names.id.toLowerCase()}, olah ${swapItem.names.id.toLowerCase()} yang ada ${tomatoes[0] ? 'ditumis bersama tomat' : 'digoreng gurih dengan bawang'} sebagai pengganti lauk kedua.`,
            tl: `Kung ayaw nang bumili ng ${main2Protein.names.tl.toLowerCase()}, lutuin na lang ang ${swapItem.names.tl.toLowerCase()} na nasa bahay ${tomatoes[0] ? 'kasama ng kamatis' : 'na may sibuyas'} bilang kapalit na pangalawang ulam!`,
          },
        });
      } else if (main1Source === 'home') {
        alternatives.push({
          title: {
            'zh-HK': `一料兩味或轉做「兩個餸」免出街買餸`,
            en: `Cook "${main1Protein.names.en}" two ways or switch to "Two Dishes"`,
            id: `Olah "${main1Protein.names.id}" jadi 2 gaya atau ubah ke "2 Lauk"`,
            tl: `Lutuin sa 2 paraan ang "${main1Protein.names.tl}" o lumipat sa "2 Ulam"`,
          },
          description: {
            'zh-HK': `唔想出街補買${main2Protein.names['zh-HK']}，可以返回上一步改揀「兩個餸」，或者將現有${main1Protein.names['zh-HK']}分成兩半，一半按主菜一做法、另一半改做黑椒蒜香煎！`,
            en: `Skip shopping by going back to choose "2 Dishes", or split your ${main1Protein.names.en.toLowerCase()} in half to cook two different flavors!`,
            id: `Anda bisa kembali dan pilih "2 Lauk" agar tidak perlu belanja, atau bagi dua ${main1Protein.names.id.toLowerCase()} untuk dimasak dua bumbu berbeda.`,
            tl: `Puwede kang bumalik at piliin ang "2 Ulam" para hindi na mamili, o hatiin sa dalawa ang ${main1Protein.names.tl.toLowerCase()} para sa dalawang magkaibang timpla.`,
          },
        });
      }
    }

    // --- VEG ---
    let vegItem = vegs[0];
    let vegSource = 'home';
    if (!vegItem) {
      vegItem = defaultChoySum;
      vegSource = 'buy';
      shoppingList.push({
        item: defaultChoySum.names,
        amount: defaultChoySum.defaultAmount,
        reason: {
          'zh-HK': '屋企暫時未見綠葉蔬菜，補買一扎青菜令營養更均衡',
          en: 'No leafy vegetable found at home for the vegetable dish',
          id: 'Belum ada sayuran hijau di rumah untuk hidangan sayur',
          tl: 'Walang madahong gulay sa bahay para sa ulam na gulay',
        },
      });
      if (onions[0] || tomatoes[0] || rootVegs[0]) {
        const subVeg = tomatoes[0] || onions[0] || rootVegs[0];
        alternatives.push({
          title: {
            'zh-HK': `用現有「${subVeg.names['zh-HK']}」代替一碟青菜`,
            en: `Use your ${subVeg.names.en} instead of buying leafy greens`,
            id: `Gunakan ${subVeg.names.id} yang ada sebagai pengganti sayur hijau`,
            tl: `Gamitin ang ${subVeg.names.tl} na nasa bahay kapalit ng madahong gulay`,
          },
          description: {
            'zh-HK': `如果今晚唔買菜心，可以直接將手頭嘅${subVeg.names['zh-HK']}快炒上碟，零補買照樣開餐！`,
            en: `No need to buy choy sum — simply stir-fry your ${subVeg.names.en.toLowerCase()} with a pinch of salt and oil as your vegetable side.`,
            id: `Tidak perlu beli sawi — cukup tumis cepat ${subVeg.names.id.toLowerCase()} dengan sedikit minyak dan garam sebagai lauk sayur.`,
            tl: `Hindi na kailangang bumili ng choy sum — igisa na lang ang ${subVeg.names.tl.toLowerCase()} sa kaunting mantika at asin bilang gulay.`,
          },
        });
      }
    }

    // --- SOUP ---
    const soupHasTomato = Boolean(tomatoes[0]);
    const soupHasEgg = Boolean(eggs[0]);
    if (!soupHasTomato && !rootVegs[0]) {
      shoppingList.push({
        item: { 'zh-HK': '番茄', en: 'Tomatoes', id: 'Tomat segar', tl: 'Kamatis' },
        amount: { 'zh-HK': '2 個', en: '2 medium', id: '2 buah', tl: '2 piraso' },
        reason: {
          'zh-HK': '煲快手家常番茄蛋花湯需要',
          en: 'Needed for the quick homestyle tomato egg soup',
          id: 'Dibutuhkan untuk sup tomat telur rumahan',
          tl: 'Kailangan para sa mabilisang sabaw ng kamatis at itlog',
        },
      });
    }
    if (!soupHasEgg) {
      shoppingList.push({
        item: { 'zh-HK': '雞蛋', en: 'Eggs', id: 'Telur ayam', tl: 'Itlog' },
        amount: { 'zh-HK': '2 隻', en: '2 eggs', id: '2 butir', tl: '2 piraso' },
        reason: {
          'zh-HK': '滾蛋花湯需要',
          en: 'Needed for the egg drop soup',
          id: 'Dibutuhkan untuk sup telur',
          tl: 'Kailangan para sa egg drop soup',
        },
      });
    }
    if ((!soupHasTomato || !soupHasEgg) && onions[0]) {
      alternatives.push({
        title: {
          'zh-HK': '湯水零補買方案：改滾「清甜洋蔥清湯」',
          en: 'Zero-shopping soup swap: Sweet Onion Clear Broth',
          id: 'Alternatif sup tanpa belanja: Sup Bening Bawang Bombay',
          tl: 'Kapalit na sabaw nang walang pamimili: Sabaw ng Sibuyas',
        },
        description: {
          'zh-HK': '手頭有洋蔥嘅話，只要將半個洋蔥切絲炒軟加 800 毫升水滾 10 分鐘落少許鹽同胡椒，已經係一煲清甜暖胃嘅快手湯！',
          en: 'Sauté half a sliced onion until golden-soft, simmer with 800 ml water for 10 mins, and season with salt & pepper for a sweet, comforting zero-shopping soup.',
          id: 'Tumis setengah bawang bombay iris hingga harum, rebus dengan 800 ml air selama 10 menit, beri garam dan lada — sup hangat siap tanpa belanja!',
          tl: 'Igisa ang kalahating hiniwang sibuyas hanggang malambot, pakuluan sa 800 ml tubig nang 10 minuto at timplahan ng asin at paminta — mainit na sabaw nang hindi na namimili!',
        },
      });
    }

    const spec1 = getSpec('main1');
    const spec2 = getSpec('main2');
    const specVeg = getSpec('veg');
    const specSoup = getSpec('soup');

    const pickedMain1 = pickBestCuratedRecipe({
      slot: 'main1',
      requestedCuisine: spec1.cuisine,
      spicy: Boolean(spec1.spicy),
      timeBudget,
      preferredProteinGroup: main1Protein?.proteinGroup || null,
      excludeIds: usedIds,
      excludeProteinGroups: usedProteinGroups,
      homeKeys,
      inStockPantryKeys,
      outOfStockPantryKeys,
      dietary,
      forcedRecipeId: slotRecipeIds?.main1 || null,
    });
    if (pickedMain1) {
      usedIds.add(pickedMain1.id);
      if (pickedMain1.g) usedProteinGroups.add(pickedMain1.g);
    }

    const pickedMain2 = pickBestCuratedRecipe({
      slot: 'main2',
      requestedCuisine: spec2.cuisine,
      spicy: Boolean(spec2.spicy),
      timeBudget,
      preferredProteinGroup: main2Protein?.proteinGroup || null,
      excludeIds: usedIds,
      excludeProteinGroups: usedProteinGroups,
      homeKeys,
      inStockPantryKeys,
      outOfStockPantryKeys,
      dietary,
      forcedRecipeId: slotRecipeIds?.main2 || null,
    });
    if (pickedMain2) {
      usedIds.add(pickedMain2.id);
      if (pickedMain2.g) usedProteinGroups.add(pickedMain2.g);
    }

    const pickedVeg = pickBestCuratedRecipe({
      slot: 'veg',
      requestedCuisine: specVeg.cuisine,
      spicy: Boolean(specVeg.spicy),
      timeBudget,
      excludeIds: usedIds,
      homeKeys,
      inStockPantryKeys,
      outOfStockPantryKeys,
      dietary,
      forcedRecipeId: slotRecipeIds?.veg || null,
    });
    if (pickedVeg) usedIds.add(pickedVeg.id);

    const pickedSoup = pickBestCuratedRecipe({
      slot: 'soup',
      requestedCuisine: specSoup.cuisine,
      spicy: Boolean(specSoup.spicy),
      timeBudget,
      excludeIds: usedIds,
      homeKeys,
      inStockPantryKeys,
      outOfStockPantryKeys,
      dietary,
      forcedRecipeId: slotRecipeIds?.soup || null,
    });
    if (pickedSoup) usedIds.add(pickedSoup.id);

    const main1Dish = pickedMain1
      ? wrapCuratedDish(pickedMain1, 'main1', soyStatus.inStock)
      : buildMainDish({
          slot: 'main1',
          protein: main1Protein,
          userQuantity: main1Protein.quantity,
          proteinSource: main1Source,
          pairOnion: onions[0] || null,
          pairTomato: tomatoes[0] || null,
          requestedCuisine: spec1.cuisine,
          spicy: Boolean(spec1.spicy),
          timeBudget,
          soyStatus,
          sugarStatus,
          garlicStatus,
          gingerStatus,
        });

    const main2Dish = pickedMain2
      ? wrapCuratedDish(pickedMain2, 'main2', soyStatus.inStock)
      : buildMainDish({
          slot: 'main2',
          protein: main2Protein,
          userQuantity: main2Protein.quantity,
          proteinSource: main2Source,
          pairOnion: null,
          pairTomato: tomatoes[0] || null,
          requestedCuisine: spec2.cuisine,
          spicy: Boolean(spec2.spicy),
          timeBudget,
          soyStatus,
          sugarStatus,
          garlicStatus,
          gingerStatus,
        });

    const vegDish = pickedVeg
      ? wrapCuratedDish(pickedVeg, 'veg', soyStatus.inStock)
      : buildVegDish({
          veg: vegItem,
          userQuantity: vegItem.quantity,
          vegSource,
          requestedCuisine: specVeg.cuisine,
          spicy: Boolean(specVeg.spicy),
          soyStatus,
          garlicStatus,
        });

    const soupDish = pickedSoup
      ? wrapCuratedDish(pickedSoup, 'soup', soyStatus.inStock)
      : buildSoupDish({
          tomato: tomatoes[0] || null,
          egg: eggs[0] || null,
          onion: onions[0] || null,
          rootVeg: rootVegs[0] || null,
          requestedCuisine: specSoup.cuisine,
          spicy: Boolean(specSoup.spicy),
          timeBudget,
          sugarStatus,
        });

    dishes.push(main1Dish, main2Dish, vegDish, soupDish);
  } else {
    // --- 2_0 兩個餸 (1 meat/fish main + 1 veg) ---
    let mainProtein = proteins[0];
    let mainSource = 'home';
    if (!mainProtein) {
      mainProtein = defaultChicken;
      mainSource = 'buy';
      shoppingList.push({
        item: defaultChicken.names,
        amount: defaultChicken.defaultAmount,
        reason: {
          'zh-HK': '「兩個餸」肉類／魚類主菜需要',
          en: 'Needed for the meat/fish main dish',
          id: 'Dibutuhkan untuk lauk utama daging/ikan',
          tl: 'Kailangan para sa pangunahing ulam (karne/isda)',
        },
      });
      if (eggs[0] || tofus[0]) {
        const swap = eggs[0] || tofus[0];
        alternatives.push({
          title: {
            'zh-HK': `改用手頭嘅「${swap.names['zh-HK']}」做主菜`,
            en: `Use your ${swap.names.en} as the main dish`,
            id: `Gunakan ${swap.names.id} sebagai lauk utama`,
            tl: `Gamitin ang ${swap.names.tl} bilang pangunahing ulam`,
          },
          description: {
            'zh-HK': `手頭無肉類或魚類時，可用${swap.names['zh-HK']}${tomatoes[0] ? '煮家常番茄炒蛋' : onions[0] ? '煮洋蔥炒蛋／煎豆腐' : '香煎配豉油'}做主菜，唔使落街買餸。`,
            en: `Without meat or fish, cook your ${swap.names.en.toLowerCase()} ${tomatoes[0] ? 'with tomatoes' : onions[0] ? 'with sweet sautéed onions' : 'pan-seared with light soy'} as a quick main.`,
            id: `Tanpa daging/ikan, olah ${swap.names.id.toLowerCase()} ${tomatoes[0] ? 'bersama tomat' : 'dengan bawang bombay'} sebagai lauk utama praktis.`,
            tl: `Kung walang karne o isda, lutuin ang ${swap.names.tl.toLowerCase()} ${tomatoes[0] ? 'kasama ang kamatis' : 'na may sibuyas'} bilang masarap na ulam.`,
          },
        });
      }
    }

    let vegItem = vegs[0];
    let vegSource = 'home';
    if (!vegItem) {
      vegItem = defaultChoySum;
      vegSource = 'buy';
      shoppingList.push({
        item: defaultChoySum.names,
        amount: defaultChoySum.defaultAmount,
        reason: {
          'zh-HK': '「兩個餸」蔬菜需要',
          en: 'Needed for the vegetable dish',
          id: 'Dibutuhkan untuk hidangan sayuran',
          tl: 'Kailangan para sa ulam na gulay',
        },
      });
      if (tomatoes[0] || onions[0]) {
        const sub = tomatoes[0] || onions[0];
        alternatives.push({
          title: {
            'zh-HK': `用現有「${sub.names['zh-HK']}」代替青菜`,
            en: `Swap leafy greens with your ${sub.names.en}`,
            id: `Ganti sayur hijau dengan ${sub.names.id}`,
            tl: `Palitan ang gulay ng ${sub.names.tl} na nasa bahay`,
          },
          description: {
            'zh-HK': `用屋企已有嘅${sub.names['zh-HK']}快炒配少許鹽，一樣清爽解膩，唔使額外補買。`,
            en: `Quickly stir-fry your ${sub.names.en.toLowerCase()} with a pinch of salt instead of buying greens.`,
            id: `Tumis cepat ${sub.names.id.toLowerCase()} dengan sedikit garam tanpa perlu beli sayur tambahan.`,
            tl: `Igisa lang ang ${sub.names.tl.toLowerCase()} sa kaunting asin kapalit ng madahong gulay.`,
          },
        });
      }
    }

    const specMain = getSpec('main1') || getSpec('main');
    const specVeg = getSpec('veg');

    const pickedMain = pickBestCuratedRecipe({
      slot: 'main',
      requestedCuisine: specMain.cuisine,
      spicy: Boolean(specMain.spicy),
      timeBudget,
      preferredProteinGroup: mainProtein?.proteinGroup || null,
      excludeIds: usedIds,
      homeKeys,
      inStockPantryKeys,
      outOfStockPantryKeys,
      dietary,
      forcedRecipeId: slotRecipeIds?.main || slotRecipeIds?.main1 || null,
    });
    if (pickedMain) usedIds.add(pickedMain.id);

    const pickedVeg2 = pickBestCuratedRecipe({
      slot: 'veg',
      requestedCuisine: specVeg.cuisine,
      spicy: Boolean(specVeg.spicy),
      timeBudget,
      excludeIds: usedIds,
      homeKeys,
      inStockPantryKeys,
      outOfStockPantryKeys,
      dietary,
      forcedRecipeId: slotRecipeIds?.veg || null,
    });
    if (pickedVeg2) usedIds.add(pickedVeg2.id);

    const mainDish = pickedMain
      ? wrapCuratedDish(pickedMain, 'main', soyStatus.inStock)
      : buildMainDish({
          slot: 'main',
          protein: mainProtein,
          userQuantity: mainProtein.quantity,
          proteinSource: mainSource,
          pairOnion: onions[0] || null,
          pairTomato: tomatoes[0] || null,
          requestedCuisine: specMain.cuisine,
          spicy: Boolean(specMain.spicy),
          timeBudget,
          soyStatus,
          sugarStatus,
          garlicStatus,
          gingerStatus,
        });

    const vegDish = pickedVeg2
      ? wrapCuratedDish(pickedVeg2, 'veg', soyStatus.inStock)
      : buildVegDish({
          veg: vegItem,
          userQuantity: vegItem.quantity,
          vegSource,
          requestedCuisine: specVeg.cuisine,
          spicy: Boolean(specVeg.spicy),
          soyStatus,
          garlicStatus,
        });

    dishes.push(mainDish, vegDish);
  }

  // 3. Check out-of-stock default pantry staples (豉油、油、鹽、糖、黑胡椒)
  const anyDishMissingSoy = dishes.some((d) => d.soyMissing);
  if (anyDishMissingSoy) {
    shoppingList.unshift({
      item: { 'zh-HK': '豉油（廚房常備品）', en: 'Soy sauce (pantry staple)', id: 'Kecap asin (bumbu dapur)', tl: 'Toyo (pampalasa sa kusina)' },
      amount: { 'zh-HK': '1 支（今餐約需 2–3 湯匙）', en: '1 bottle (2–3 tbsp needed tonight)', id: '1 botol (butuh 2–3 sdm malam ini)', tl: '1 bote (2–3 kutsara ang kailangan ngayong gabi)' },
      reason: {
        'zh-HK': soyStatus.found
          ? '你已標記「豉油」用完，但今晚主菜醃味同醬汁需要用到'
          : '廚房常備品未見有豉油，今餐主菜醬汁需要用到',
        en: soyStatus.found
          ? 'You marked Soy Sauce as out of stock, and tonight’s main dish seasoning calls for it'
          : 'Soy sauce is not listed in stock and is used in tonight’s main dish glaze',
        id: soyStatus.found
          ? 'Kecap asin ditandai habis, padahal dibutuhkan untuk bumbu lauk utama malam ini'
          : 'Kecap asin belum tersedia di stok bumbu dapur untuk saus lauk utama',
        tl: soyStatus.found
          ? 'Minarkahan mong ubos na ang Toyo, ngunit kailangan ito sa pampalasa ng ulam ngayong gabi'
          : 'Wala sa stock ang toyo na kailangan para sa sarsa ng ulam',
      },
    });

    alternatives.unshift({
      title: {
        'zh-HK': '豉油用完唔想落街買？改用「鹽＋糖＋黑胡椒」香煎做法',
        en: 'Out of soy sauce? Switch to Salt + Sugar + Black Pepper Pan-Sear (zero shopping)',
        id: 'Kecap asin habis? Ganti dengan bumbu Garam + Gula + Lada Hitam tanpa belanja',
        tl: 'Ubos na ang toyo? Gumamit ng Asin + Asukal + Paminta (hindi na kailangang bumili)',
      },
      description: {
        'zh-HK': '將食譜入面嘅 1.5 湯匙豉油改為「1/2 茶匙鹽＋少許糖同黑胡椒（如有蠔油或魚露亦可加 1 茶匙）」醃肉，煎至金黃焦香一樣惹味好送飯！',
        en: 'Replace each 1.5 tbsp soy sauce with 1/2 tsp salt + a pinch of sugar & cracked black pepper (plus 1 tsp oyster sauce if on hand) — still golden and delicious!',
        id: 'Ganti tiap 1,5 sdm kecap asin dengan 1/2 sdt garam + sejumput gula & lada hitam — tetap gurih dan lezat!',
        tl: 'Palitan ang bawat 1.5 kutsarang toyo ng 1/2 kutsaritang asin + kaunting asukal at paminta — masarap at malasa pa rin!',
      },
    });
  }

  if (oilStatus.found && !oilStatus.inStock) {
    shoppingList.push({
      item: { 'zh-HK': '煮食油（廚房常備品）', en: 'Cooking oil (pantry staple)', id: 'Minyak goreng (bumbu dapur)', tl: 'Mantika (pampalasa sa kusina)' },
      amount: { 'zh-HK': '1 支', en: '1 bottle', id: '1 botol', tl: '1 bote' },
      reason: {
        'zh-HK': '你已標記「油」用完，煎炒主菜及青菜需要用到',
        en: 'Marked out of stock — needed for pan-searing and stir-frying',
        id: 'Ditandai habis — dibutuhkan untuk menggoreng dan menumis',
        tl: 'Minarkahang ubos na — kailangan sa pagprito at paggisa',
      },
    });
    alternatives.push({
      title: {
        'zh-HK': '無油緊急煮法：改用蒸／水炒／乾煎雞皮出油',
        en: 'Out of oil? Steam, water-poach, or render natural chicken skin fat',
        id: 'Minyak habis? Kukus, rebus, atau pakai lemak kulit ayam alami',
        tl: 'Ubos ang mantika? Pasingawan, pakuluan, o gamitin ang natural na taba ng manok',
      },
      description: {
        'zh-HK': '雞髀肉帶皮先慢火乾煎可逼出天然雞油；菜心改清水白灼、魚柳改蒸 7 分鐘同樣健康好味！',
        en: 'Dry-sear chicken thigh skin-side down to render natural oil; poach greens in water and steam fish fillets for 7 mins.',
        id: 'Panggang kulit paha ayam di api kecil untuk mengeluarkan minyak alami; rebus sayur dan kukus ikan 7 menit.',
        tl: 'Iprito muna nang walang mantika ang balat ng manok para lumabas ang natural na langis; pakuluan ang gulay at i-steam ang isda nang 7 minuto.',
      },
    });
  }

  if (saltStatus.found && !saltStatus.inStock) {
    shoppingList.push({
      item: { 'zh-HK': '鹽（廚房常備品）', en: 'Salt (pantry staple)', id: 'Garam (bumbu dapur)', tl: 'Asin (pampalasa sa kusina)' },
      amount: { 'zh-HK': '1 包', en: '1 pack', id: '1 bungkus', tl: '1 pakete' },
      reason: {
        'zh-HK': '你已標記「鹽」用完，滾湯同青菜調味需要用到',
        en: 'Marked out of stock — needed for soup and vegetable seasoning',
        id: 'Ditandai habis — dibutuhkan untuk sup dan sayur',
        tl: 'Minarkahang ubos na — kailangan sa sabaw at gulay',
      },
    });
  }

  if (sugarStatus.found && !sugarStatus.inStock) {
    shoppingList.push({
      item: { 'zh-HK': '糖（廚房常備品）', en: 'Sugar (pantry staple)', id: 'Gula pasir (bumbu dapur)', tl: 'Asukal (pampalasa sa kusina)' },
      amount: { 'zh-HK': '1 包（今餐約需 2–3 茶匙）', en: '1 pack (2–3 tsp needed)', id: '1 bungkus (butuh 2–3 sdt)', tl: '1 pakete (2–3 kutsarita ang kailangan)' },
      reason: {
        'zh-HK': '你已標記「糖」用完，醃肉及照燒汁／番茄湯提鮮需要用到',
        en: 'Marked as out of stock — used to balance soy glaze and tomato soup acidity',
        id: 'Ditandai habis — digunakan untuk menyeimbangkan saus dan sup tomat',
        tl: 'Minarkahang ubos na — pambalanse ng lasa sa sarsa at sabaw ng kamatis',
      },
    });
    alternatives.push({
      title: {
        'zh-HK': '糖用完嘅替代提鮮法',
        en: 'Out of sugar? Natural sweetness swap',
        id: 'Gula habis? Gunakan pemanis alami',
        tl: 'Ubos na ang asukal? Natural na pampatamis',
      },
      description: {
        'zh-HK': '可用少許蜜糖／味醂代替，或直接省略糖並多炒香幾片洋蔥帶出自然甜味。',
        en: 'Substitute a drop of honey if available, or simply omit sugar and caramelize a few extra onion slices for natural sweetness.',
        id: 'Ganti dengan sedikit madu jika ada, atau cukup lewati gula dan tumis bawang bombay sedikit lebih lama untuk rasa manis alami.',
        tl: 'Puwedeng gumamit ng kaunting honey kung mayroon, o huwag nang lagyan at igisa nang mas matagal ang sibuyas para lumabas ang natural na tamis.',
      },
    });
  }

  if (pepperStatus.found && !pepperStatus.inStock && dishes.some((d) => ['美國菜', '意大利菜', '其他西餐'].includes(d.resolvedCuisine))) {
    shoppingList.push({
      item: { 'zh-HK': '黑胡椒（廚房常備品）', en: 'Black pepper (pantry staple)', id: 'Lada hitam (bumbu dapur)', tl: 'Paminta (pampalasa sa kusina)' },
      amount: { 'zh-HK': '1 樽', en: '1 jar', id: '1 botol', tl: '1 bote' },
      reason: {
        'zh-HK': '你已標記「黑胡椒」用完，西式主菜調味需要用到',
        en: 'Marked out of stock — used for Western/American main dish seasoning',
        id: 'Ditandai habis — digunakan untuk bumbu lauk ala Barat/Amerika',
        tl: 'Minarkahang ubos na — kailangan sa Western/American na ulam',
      },
    });
  }

  // 4. Build concise parallel full-meal cooking order (+ rice cooker cue if 米 is in stock)
  const { estimatedTotalMinutes, order } = buildCompactCookingOrder({
    mealType,
    timeBudget,
    dishes,
    riceInStock: riceStatus.inStock,
  });

  const shortageDetected = shoppingList.length > 0;
  const sZh = servingsMeta.labels['zh-HK'];
  const sEn = servingsMeta.labels.en;
  const sId = servingsMeta.labels.id;
  const sTl = servingsMeta.labels.tl;

  const menuTitle =
    mealType === '3_1'
      ? {
          'zh-HK': `三餸一湯・${sZh}・約 ${estimatedTotalMinutes} 分鐘`,
          en: `3 Dishes + Soup · ${sEn} · ~${estimatedTotalMinutes} min`,
          id: `3 Lauk + 1 Sup · ${sId} · ~${estimatedTotalMinutes} mnt`,
          tl: `3 Ulam + 1 Sabaw · ${sTl} · ~${estimatedTotalMinutes} min`,
        }
      : {
          'zh-HK': `兩個餸・${sZh}・約 ${estimatedTotalMinutes} 分鐘`,
          en: `2 Dishes · ${sEn} · ~${estimatedTotalMinutes} min`,
          id: `2 Lauk · ${sId} · ~${estimatedTotalMinutes} mnt`,
          tl: `2 Ulam · ${sTl} · ~${estimatedTotalMinutes} min`,
        };

  const summary = {
    'zh-HK': shortageDetected
      ? `${sZh} 精簡食譜（${estimatedTotalMinutes} 分鐘內）。下方列明需補買食材及零購物替代法。`
      : `現有食材即煮！${sZh} 精簡食譜，約 ${estimatedTotalMinutes} 分鐘開飯。`,
    en: shortageDetected
      ? `Concise ${sEn} plan (~${estimatedTotalMinutes} min). Missing items & zero-shop swaps below.`
      : `Cookable right now! Concise ${sEn} plan ready in ~${estimatedTotalMinutes} min.`,
    id: shortageDetected
      ? `Menu ringkas ${sId} (~${estimatedTotalMinutes} mnt). Daftar belanja & alternatif di bawah.`
      : `Langsung masak! Menu ringkas ${sId}, siap ~${estimatedTotalMinutes} mnt.`,
    tl: shortageDetected
      ? `Maikling plano (${sTl}, ~${estimatedTotalMinutes} min). Kulang at kapalit sa ibaba.`
      : `Handa nang lutuin! Maikling plano (${sTl}), tapos sa ~${estimatedTotalMinutes} min.`,
  };

  const internalMenu = {
    menuTitle,
    summary,
    mealType,
    timeBudget,
    estimatedTotalMinutes,
    servings: safeServings,
    shortageDetected,
    shoppingList,
    alternatives,
    cookingOrder: order,
    dishes,
    mode: 'demo',
    provider: 'demo',
    model: 'hk-culinary-v3',
  };

  const translations = {};
  for (const lang of SUPPORTED_LANGS) {
    translations[lang] = localizeInternalMenu(internalMenu, lang);
  }

  return {
    menu: translations['zh-HK'],
    translations,
  };
}

/**
 * Demo Mode photo recognition fallback (clearly labeled as demo).
 * Produces realistic HK candidate ingredients INCLUDING an explicitly flagged uncertain item
 * so users can test review, rename, delete, quantity editing, and adding missing ingredients.
 */
export function recognizeIngredientsDemo({ fileName = '' } = {}) {
  const lower = String(fileName || '').toLowerCase();
  const ts = Date.now();

  const baseCandidates = [
    {
      id: `demo-vis-${ts}-1`,
      name: lower.includes('beef') ? '牛肉' : '雞髀肉',
      quantity: '約 2 塊',
      confidence: 'high',
      uncertain: false,
      note: '',
    },
    {
      id: `demo-vis-${ts}-2`,
      name: lower.includes('pork') ? '豬肉' : '魚柳',
      quantity: '約 2 條',
      confidence: 'high',
      uncertain: false,
      note: '',
    },
    {
      id: `demo-vis-${ts}-3`,
      name: '菜心',
      quantity: '約 1 扎',
      confidence: 'medium',
      uncertain: false,
      note: '',
    },
    {
      id: `demo-vis-${ts}-4`,
      name: '番茄',
      quantity: '2 個',
      confidence: 'high',
      uncertain: false,
      note: '',
    },
    {
      id: `demo-vis-${ts}-5`,
      name: '疑似白蘿蔔或洋蔥（未能確定）',
      quantity: '',
      confidence: 'low',
      uncertain: true,
      note: '相片角落有反光／膠袋遮擋，未能確定實際食材，請直接改名或刪除。',
    },
  ];

  return {
    mode: 'demo',
    provider: 'demo',
    model: 'demo-vision-simulator',
    summary:
      '【示範模式】尚未於伺服器設定 AI 金鑰，以上已列出示範候選食材（含 1 項標示為「未能確定」嘅食材）。你可以先改名、填份量、刪除或補加，再確認加入清單。',
    candidates: baseCandidates,
  };
}
