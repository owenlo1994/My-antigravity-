// 意大利菜 — Italian secondi, contorni and zuppe (2 servings)
import { maker } from './define.mjs';

const r = maker('it');

r('chicken-cacciatore', 'main:chicken', 0, 45, 'a',
  '獵人燴雞|Chicken Cacciatore|Ayam Cacciatore Italia|Chicken Cacciatore',
  '番茄甜椒慢燴，濃郁家常|Rustic tomato-pepper braise|Ungkep tomat paprika rumahan|Nilagang manok sa kamatis at sili',
  'chicken_thigh:400 canned_tomato:1 bell_pepper:1 onion:1 garlic:3 olives:40 white_wine:80 olive_oil:2 salt:1 basil:5',
  [
    'sear medHigh 8|雞扒抹鹽，皮向下煎至金黃，盛起|Salt chicken; sear skin-down until golden; remove|Garami ayam; panggang sisi kulit hingga keemasan; angkat|Asinan ang manok; iprito hanggang ginintuan; hanguin|皮金黃|Skin golden|Kulit keemasan|Ginintuan ang balat',
    'stirfry med 5|炒軟洋蔥甜椒蒜，灒白酒煮 1 分鐘|Soften onion, pepper, garlic; add wine, cook 1 min|Tumis bawang, paprika, bawang putih; tambah anggur 1 menit|Palambutin ang sibuyas, sili, bawang; lagyan ng alak 1 minuto|酒氣揮發|Alcohol cooked off|Alkohol menguap|Nawala ang amoy alak',
    'simmer low 25|加番茄橄欖，雞回鍋，加蓋燴 25 分鐘|Add tomatoes, olives, chicken; cover, simmer 25 min|Tambah tomat, zaitun, ayam; tutup, masak 25 menit|Ilagay ang kamatis, olibo, manok; takpan, 25 minuto|雞肉軟腍|Chicken tender|Ayam empuk|Malambot ang manok',
    'plate off 1|撕羅勒葉撒面|Tear basil over top|Sobek daun basil di atas|Pilasin ang basil sa ibabaw|香草清香|Fresh herb aroma|Harum daun segar|Sariwang amoy ng damo',
  ]);

r('acqua-pazza', 'main:fish', 0, 20, 'b',
  '意式番茄水煮魚|Acqua Pazza Poached Fish|Ikan Rebus Acqua Pazza|Acqua Pazza na Isda',
  '清鮮蕃茄湯汁，魚嫩不腥|Light tomato broth, tender fish|Kuah tomat ringan, ikan lembut|Magaang sabaw ng kamatis',
  'fish_fillet:350 cherry_tomato:200 garlic:3 white_wine:80 water:150 parsley:5 olive_oil:3 salt:1',
  [
    'sear med 3|魚抹鹽，橄欖油煎魚皮 2 分鐘|Salt fish; sear skin side in olive oil 2 min|Garami ikan; panggang sisi kulit 2 menit|Asinan ang isda; iprito ang balat 2 minuto|皮微金|Skin lightly golden|Kulit agak keemasan|Bahagyang ginintuan',
    'simmer med 10|加蒜、車厘茄、白酒及水，加蓋煮 8 分鐘|Add garlic, tomatoes, wine, water; cover 8 min|Tambah bawang, tomat ceri, anggur, air; tutup 8 menit|Ilagay ang bawang, kamatis, alak, tubig; takpan 8 minuto|茄子爆開|Tomatoes burst|Tomat pecah|Pumutok ang kamatis',
    'plate off 1|淋橄欖油，撒番茜|Drizzle olive oil; scatter parsley|Siram minyak zaitun; taburi peterseli|Buhusan ng olive oil; budburan ng parsley|魚肉易散|Fish flakes easily|Ikan mudah terpisah|Madaling mahimay',
  ]);

r('gamberi-arrabbiata', 'main:seafood', 1, 15, 'us_main_b',
  '意式辣茄汁蝦|Prawns Arrabbiata|Udang Saus Tomat Pedas|Maanghang na Hipon Arrabbiata',
  '蒜香辣茄，十五分鐘|Garlicky fiery tomato, 15 minutes|Tomat pedas bawang, 15 menit|Maanghang na kamatis, 15 minuto',
  'shrimp:250 canned_tomato:0.5 garlic:4 dried_chili:2 olive_oil:3 parsley:5 salt:1',
  [
    'cut off 3|蝦仁印乾抹鹽；蒜切片|Pat shrimp dry, salt; slice garlic|Keringkan udang, garami; iris bawang|Patuyuin ang hipon, asinan; hiwain ang bawang|蝦身乾爽|Shrimp dry|Udang kering|Tuyo ang hipon',
    'stirfry medLow 2|細火炒蒜片乾辣椒至微金|Fry garlic and chili on low until pale gold|Tumis bawang dan cabai api kecil hingga keemasan|Igisa ang bawang at sili sa mahina hanggang ginintuan|蒜片淺金|Garlic pale gold|Bawang keemasan|Ginintuan ang bawang',
    'simmer med 5|加番茄煮 3 分鐘，下蝦煮 2 分鐘|Add tomatoes 3 min; add shrimp 2 min|Tambah tomat 3 menit; udang 2 menit|Ilagay ang kamatis 3 minuto; hipon 2 minuto|蝦捲成 C 形|Shrimp C-shaped|Udang bentuk C|Hugis C ang hipon',
  ]);

r('polpette', 'main:beef', 0, 40, 'it_main_a',
  '意式茄汁肉丸|Polpette al Sugo Meatballs|Bakso Italia Saus Tomat|Polpette na Bola-bola sa Sarsa',
  '軟嫩肉丸，濃番茄醬|Tender meatballs, rich tomato sauce|Bakso lembut, saus tomat kental|Malambot na bola-bola, malapot na sarsa',
  'beef_mince:300 egg:1 bread:1 parmesan:20 garlic:2 canned_tomato:1 basil:5 olive_oil:2 salt:1',
  [
    'mix off 8|麵包浸濕揸乾，與牛肉蛋芝士蒜拌勻，搓 12 粒|Soak, squeeze bread; mix with beef, egg, cheese, garlic; roll 12 balls|Rendam roti, peras; campur sapi, telur, keju, bawang; bulatkan 12|Ibabad at pigain ang tinapay; ihalo sa baka, itlog, keso; 12 bola|大小一致|Same size|Ukuran sama|Magkakasinlaki',
    'sear med 6|煎肉丸至四面金黃|Brown meatballs on all sides|Goreng bakso hingga kecokelatan semua sisi|Iprito ang bola-bola hanggang kayumanggi|表面焦香|Browned outside|Luar kecokelatan|Kayumanggi sa labas',
    'simmer low 20|加番茄羅勒，加蓋細火煮 20 分鐘|Add tomatoes, basil; cover, simmer low 20 min|Tambah tomat, basil; tutup, masak pelan 20 menit|Ilagay ang kamatis, basil; takpan, 20 minuto|中心熟透|Cooked through|Matang hingga tengah|Luto hanggang gitna',
  ]);

r('frittata', 'main:egg_tofu', 0, 20, 'it_veg',
  '意式蔬菜烘蛋|Vegetable Frittata|Frittata Sayur Italia|Frittata na may Gulay',
  '厚身蛋餅，冷熱皆宜|Thick omelette, hot or cold|Telur dadar tebal, panas atau dingin|Makapal na omelet, mainit o malamig',
  'egg:5 zucchini:1 onion:0.5 cherry_tomato:80 parmesan:20 olive_oil:2 salt:1 black_pepper:0.5',
  [
    'cut off 4|翠玉瓜切薄片，洋蔥切絲；蛋加芝士打勻|Slice zucchini, onion; beat eggs with cheese|Iris zukini, bawang; kocok telur dengan keju|Hiwain ang zucchini, sibuyas; batihin ang itlog at keso|蛋液起泡|Eggs frothy|Telur berbusa|Bumula ang itlog',
    'stirfry med 4|炒軟蔬菜，倒入蛋液，放車厘茄|Soften vegetables; pour in eggs; add tomatoes|Tumis sayur; tuang telur; tambah tomat ceri|Palambutin ang gulay; ibuhos ang itlog; ilagay ang kamatis|邊緣凝固|Edges set|Pinggiran padat|Buo ang gilid',
    'fry low 10|加蓋細火煎 10 分鐘至中心凝固|Cover; cook on low 10 min until centre sets|Tutup; masak api kecil 10 menit hingga tengah padat|Takpan; lutuin sa mahina 10 minuto hanggang buo ang gitna|中心不流動|Centre firm|Tengah padat|Buo ang gitna',
  ]);

r('caponata', 'veg', 0, 30, '',
  '西西里酸甜茄子|Sicilian Caponata|Caponata Terong Sisilia|Sicilian Caponata',
  '酸甜茄子，冷熱都好|Sweet-sour eggplant, hot or cold|Terong asam manis, panas dingin|Matamis-maasim na talong',
  'eggplant:350 celery:1 onion:0.5 canned_tomato:0.5 olives:30 capers:1 rice_vinegar:1.5 sugar:2 olive_oil:4',
  [
    'cut off 4|茄子、西芹、洋蔥切 2 厘米粒|Dice eggplant, celery, onion 2 cm|Potong dadu terong, seledri, bawang 2 cm|Hiwain ang talong, kintsay, sibuyas nang 2 cm|粒粒均勻|Even dice|Dadu rata|Pantay na kubo',
    'fry medHigh 8|多油煎茄子至金軟，盛起|Fry eggplant in oil until golden-soft; remove|Goreng terong hingga keemasan lembut; angkat|Iprito ang talong hanggang ginintuan at malambot; hanguin|金黃軟身|Golden and soft|Keemasan lembut|Ginintuan at malambot',
    'simmer med 12|炒軟西芹洋蔥，加番茄橄欖酸豆醋糖茄子煮 10 分鐘|Soften celery, onion; add tomato, olives, capers, vinegar, sugar, eggplant; 10 min|Tumis seledri, bawang; tambah tomat, zaitun, caper, cuka, gula, terong; 10 menit|Palambutin ang kintsay; idagdag kamatis, olibo, capers, suka, asukal, talong; 10 minuto|汁收濃稠|Thick, jammy|Kental seperti selai|Malapot na parang jam',
  ]);

r('spinaci-aglio-olio', 'veg', 1, 10, 'jp_veg',
  '蒜香辣椒炒菠菜|Garlic Chili Spinach|Bayam Tumis Bawang Cabai|Spinach sa Bawang at Sili',
  '橄欖油蒜香，微辣清爽|Olive oil, garlic, gentle heat|Minyak zaitun, bawang, sedikit pedas|Olive oil, bawang, bahagyang anghang',
  'spinach:350 garlic:4 dried_chili:1 olive_oil:2 lemon:0.5 salt:0.5',
  [
    'cut off 3|菠菜洗淨瀝乾；蒜切片|Wash and drain spinach; slice garlic|Cuci dan tiriskan bayam; iris bawang|Hugasan at patuluin ang spinach; hiwain ang bawang|葉面無水|Leaves drained|Daun tiris|Patuyo ang dahon',
    'stirfry medLow 2|細火炒蒜片辣椒至微金|Fry garlic and chili on low until pale gold|Tumis bawang dan cabai api kecil hingga keemasan|Igisa ang bawang at sili sa mahina hanggang ginintuan|蒜片淺金|Garlic pale gold|Bawang keemasan|Ginintuan ang bawang',
    'stirfry high 2|大火下菠菜兜 1 分鐘，擠檸檬汁下鹽|Add spinach on high 1 min; squeeze lemon, salt|Masukkan bayam api besar 1 menit; peras lemon, garam|Ilagay ang spinach 1 minuto; pigaan ng lemon, asinan|剛剛軟身|Just wilted|Baru layu|Kalalanta lang',
  ]);

r('minestrone', 'soup', 0, 40, '',
  '意式雜菜湯|Minestrone Vegetable Soup|Sup Sayur Minestrone|Minestrone na Sabaw ng Gulay',
  '蔬菜豆類，一碗營養|Vegetables and beans in one bowl|Sayur dan kacang dalam semangkuk|Gulay at beans sa isang mangkok',
  'onion:1 carrot:1 celery:1 zucchini:1 canned_tomato:1 white_bean:1 water:1000 parmesan:20 olive_oil:2 salt:1',
  [
    'cut off 8|洋蔥、紅蘿蔔、西芹、翠玉瓜切 1 厘米粒|Dice onion, carrot, celery, zucchini 1 cm|Potong dadu bawang, wortel, seledri, zukini 1 cm|Hiwain ang sibuyas, karot, kintsay, zucchini nang 1 cm|粒粒均勻|Even dice|Dadu rata|Pantay na kubo',
    'stirfry med 6|橄欖油炒軟洋蔥紅蘿蔔西芹|Soften onion, carrot, celery in olive oil|Tumis bawang, wortel, seledri dengan minyak zaitun|Palambutin ang sibuyas, karot, kintsay sa olive oil|洋蔥透明|Onion translucent|Bawang bening|Naaaninag ang sibuyas',
    'simmer med 20|加番茄、水、白豆、翠玉瓜煮 20 分鐘，撒芝士|Add tomatoes, water, beans, zucchini; simmer 20 min; top cheese|Tambah tomat, air, kacang, zukini; 20 menit; taburi keju|Idagdag kamatis, tubig, beans, zucchini; 20 minuto; lagyan ng keso|蔬菜軟腍|Vegetables tender|Sayur empuk|Malambot ang gulay',
  ]);

r('pappa-al-pomodoro', 'soup', 1, 25, 'yue_soup',
  '托斯卡尼番茄麵包湯|Pappa al Pomodoro|Sup Roti Tomat Toskana|Pappa al Pomodoro na Sabaw',
  '番茄濃湯，微辣暖身|Thick tomato soup, gentle heat|Sup tomat kental, sedikit pedas|Malapot na sabaw ng kamatis',
  'canned_tomato:1 bread:2 garlic:3 dried_chili:1 basil:8 water:600 olive_oil:3 salt:1',
  [
    'stirfry medLow 3|橄欖油炒蒜片乾辣椒|Fry garlic and chili in olive oil|Tumis bawang dan cabai dengan minyak zaitun|Igisa ang bawang at sili sa olive oil|蒜香|Garlic fragrant|Bawang harum|Mabango ang bawang',
    'simmer med 12|加番茄及水，煮 10 分鐘|Add tomatoes and water; simmer 10 min|Tambah tomat dan air; masak 10 menit|Ilagay ang kamatis at tubig; 10 minuto|番茄化開|Tomatoes broken down|Tomat hancur|Durog na ang kamatis',
    'mix low 6|撕入麵包攪至濃稠，拌羅勒|Tear in bread; stir until thick; add basil|Sobek roti masuk; aduk hingga kental; tambah basil|Pilasin ang tinapay; haluin hanggang lumapot; lagyan ng basil|稠如粥|Porridge-thick|Kental seperti bubur|Kasing-lapot ng lugaw',
  ]);

export const recipes = r.list;
