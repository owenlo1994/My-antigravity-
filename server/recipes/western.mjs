// 其他西餐 — French, Spanish, Portuguese, Greek, Mexican, HK-Western home cooking (2 servings)
import { maker } from './define.mjs';

const r = maker('w');

r('black-pepper-steak', 'main:beef', 1, 18, 'us_main_a',
  '黑椒煎牛扒|Black Pepper Pan-Seared Steak|Steak Sapi Saus Lada Hitam|Beef Steak sa Paminta',
  '港式西餐經典，外焦內嫩|HK-Western classic, juicy crust|Klasik Barat HK, luar renyah|Klasikong steak, malutong at makatas',
  'beef_steak:320 black_pepper:2 butter:20 garlic:3 onion:0.5 soy_sauce:1 beef_stock:100 oil:1 salt:1',
  [
    'cut off 3|牛扒回室溫印乾，撒鹽黑椒|Bring steak to room temp; pat dry, salt, pepper|Suhu ruang, keringkan steak; bumbui garam lada|Patuyuin ang steak; timplahan ng asin at paminta|表面無水|Surface dry|Permukaan kering|Tuyo ang ibabaw',
    'sear high 6|大火煎每面 2.5 分鐘，加牛油蒜淋油，靜置 4 分鐘|Sear 2.5 min per side; baste butter, garlic; rest 4 min|Panggang 2,5 menit tiap sisi; siram mentega; diamkan 4 menit|Iprito 2.5 minuto bawat gilid; mantikilya; ipahinga 4 minuto|切面粉紅多汁|Rosy juicy centre|Tengah merah muda|Rosas at makatas ang gitna',
    'glaze med 4|原鑊炒洋蔥黑椒，加牛肉湯豉油收濃汁|Sauté onion, pepper in pan; reduce with stock and soy|Tumis bawang, lada; kentalkan dengan kaldu dan kecap|Igisa ang sibuyas at paminta; palaputin sa sabaw at toyo|濃香黑椒汁|Glossy pepper gravy|Saus lada kental|Malapot na sarsang paminta',
  ]);

r('gambas-al-ajillo', 'main:seafood', 1, 12, 'us_main_b',
  '西班牙蒜片橄欖油蝦|Spanish Garlic Shrimp (Gambas)|Udang Bawang Minyak Zaitun|Gambas al Ajillo',
  '橄欖油蒜香，十分鐘 tapas|Sizzling garlic olive oil, 10 min|Minyak zaitun bawang, 10 menit|Mabawang na olive oil, 10 minuto',
  'shrimp:280 garlic:6 olive_oil:5 dried_chili:1 paprika_smoked:0.5 parsley:5 salt:0.5 lemon:0.5',
  [
    'cut off 3|蝦仁徹底印乾抹鹽；蒜切薄片|Pat shrimp dry, salt; slice garlic thinly|Keringkan udang, garami; iris tipis bawang|Patuyuin ang hipon, asinan; hiwain nang manipis ang bawang|無水防彈油|Dry, no splatter|Kering tanpa percikan|Tuyo, hindi talsik',
    'stirfry medLow 3|橄欖油慢煮蒜片辣椒至淺金|Gently sizzle garlic and chili in olive oil until pale gold|Tumis pelan bawang dan cabai hingga keemasan pucat|Igisa nang mahina ang bawang at sili hanggang ginintuan|油冒細泡|Gentle oil bubbles|Gelembung halus|Mahinang bula',
    'sear medHigh 3|下蝦及紅椒粉炒 2 分鐘，撒番茜擠檸檬|Add shrimp, paprika 2 min; finish with parsley, lemon|Masukkan udang, paprika 2 menit; peterseli, lemon|Ilagay hipon at paprika 2 minuto; parsley, lemon|蝦轉紅彈牙|Shrimp pink, bouncy|Udang merah kenyal|Rosas at malutong',
  ]);

r('portuguese-chicken', 'main:chicken', 0, 35, 'sea_main_a',
  '澳葡式椰香咖喱雞|Portuguese Coconut Chicken|Ayam Kari Santan Portugis|Portuguese Coconut Chicken',
  '港澳名菜，椰香微咖喱|Macau classic, mild coconut curry|Klasik Makau, kari santan lembut|Klasikong Macau, banayad na curry',
  'chicken_thigh:350 potato:1.5 onion:0.5 coconut_milk:250 curry_powder:1.5 turmeric:0.5 olives:20 butter:15 salt:1 water:100',
  [
    'cut off 5|雞切 4 厘米件；薯仔切塊|Cut chicken 4 cm; chunk potatoes|Potong ayam 4 cm; potong kentang|Hiwain ang manok 4 cm; hiwain ang patatas|大小均勻|Even chunks|Potongan rata|Pantay ang hiwa',
    'sear med 6|牛油炒香洋蔥咖喱粉黃薑粉，煎雞件|Fry onion, curry, turmeric in butter; sear chicken|Tumis bawang, kari, kunyit mentega; masak ayam|Igisa sibuyas, curry, turmeric; iprito ang manok|金黃飄香|Golden and aromatic|Keemasan harum|Ginintuan at mabango',
    'simmer low 20|加薯仔椰奶水橄欖，加蓋細火煮 20 分鐘|Add potato, coconut milk, water, olives; simmer covered 20 min|Tambah kentang, santan, air, zaitun; tutup 20 menit|Idagdag patatas, gata, tubig, olibo; takpan 20 minuto|汁濃薯軟|Creamy sauce, soft potato|Saus kental, kentang empuk|Malapot, malambot ang patatas',
  ]);

r('sole-meuniere', 'main:fish', 0, 15, 'it_main_b',
  '法式檸檬焦牛油魚柳|French Sole Meuniere|Ikan Mentega Lemon Prancis|Sole Meuniere na Isda',
  '焦香榛果牛油，清爽檸檬|Nutty browned butter, bright lemon|Mentega cokelat gurih, lemon segar|Tustadong mantikilya at lemon',
  'fish_fillet:300 flour:3 butter:35 lemon:1 parsley:5 salt:0.5 black_pepper:0.5 oil:1',
  [
    'mix off 3|魚印乾抹鹽胡椒，薄撲麵粉拍走多餘|Pat fish dry, salt, pepper; dust flour lightly|Keringkan ikan, bumbui; balur tipis tepung|Patuyuin ang isda, timplahan; manipis na harina|粉層極薄|Very light dusting|Balutan sangat tipis|Manipis na harina',
    'sear medHigh 5|油加少許牛油煎每面 2.5 分鐘，盛起|Sear in oil and a little butter 2.5 min per side; plate|Masak 2,5 menit tiap sisi; angkat|Iprito 2.5 minuto bawat gilid; hanguin|金黃微脆|Golden crisp edges|Tepi keemasan renyah|Ginintuan ang gilid',
    'glaze med 2|融剩餘牛油至微焦堅果香，擠檸檬淋魚撒番茜|Brown remaining butter until nutty; add lemon, parsley, pour over|Cokelatkan sisa mentega; tambah lemon, peterseli, siram|Patustahin ang mantikilya; lemon, parsley, ibuhos|焦香榛果味|Nutty amber butter|Mentega kuning harum|Ginintuan at mabango',
  ]);

r('swiss-chicken-wings', 'main:chicken', 0, 30, 'yue_main_a',
  '港式瑞士汁雞翼|HK Swiss Sauce Chicken Wings|Sayap Ayam Saus Swiss HK|HK Swiss Sauce na Pakpak ng Manok',
  '茶餐廳甜豉油香，滑嫩入味|Cha chaan teng sweet spiced soy|Kecap manis rempah ala HK|Matamis na pampalasang toyo',
  'chicken_wing:8 soy_sauce:3 dark_soy:1.5 rock_sugar:35 ginger:3 star_anise:1 bay_leaf:2 shaoxing_wine:1 water:200',
  [
    'boil high 4|雞翼飛水 2 分鐘，過凍水瀝乾|Blanch wings 2 min; rinse cold, drain|Rebus sayap 2 menit; bilas dingin, tiriskan|Pakuluan ang pakpak 2 minuto; banlawan, patuluin|去腥緊實|Clean, firm skin|Bersih, kulit kencang|Malinis at matibay',
    'simmer med 4|煲滾豉油、老抽、冰糖、八角香葉薑及水|Boil soys, rock sugar, anise, bay, ginger, water|Didihkan kecap, gula batu, bunga lawang, salam, jahe, air|Pakuluan toyo, asukal, anis, laurel, luya, tubig|冰糖全溶|Sugar dissolved|Gula larut|Tunaw ang asukal',
    'simmer low 16|下雞翼加蓋細火浸煮 12 分鐘，熄火焗 4 分鐘|Add wings; cover low 12 min; turn off, steep 4 min|Masukkan sayap; api kecil 12 menit; matikan, diam 4 menit|Ilagay pakpak; mahina 12 minuto; patayin, ibabad 4 minuto|深琥珀光澤|Deep amber sheen|Kilau cokelat tua|Makintab na kayumanggi',
  ]);

r('shakshuka', 'main:egg_tofu', 1, 22, 'it_main_a',
  '中東番茄香料焗蛋|Spiced Tomato Shakshuka|Telur Masak Tomat Shakshuka|Shakshuka na Itlog sa Kamatis',
  '孜然微辣番茄，流心蛋黃|Cumin spiced tomato, runny yolks|Tomat jintan pedas, kuning lembut|Kamatis na maanghang, malambot na itlog',
  'egg:4 canned_tomato:1 bell_pepper:1 onion:0.5 garlic:3 cumin:1 paprika:1 red_chili:1 olive_oil:2 coriander:2',
  [
    'stirfry med 6|橄欖油炒軟洋蔥甜椒蒜，加孜然紅椒粉辣椒|Soften onion, pepper, garlic in oil; stir cumin, paprika, chili|Tumis bawang, paprika, bawang putih; tambah jintan, cabai|Palambutin ang sibuyas, sili, bawang; idagdag cumin, paprika|香料撲鼻|Spices fragrant|Rempah harum|Mabango ang pampalasa',
    'simmer med 8|下番茄煮 8 分鐘至濃稠|Add tomatoes; simmer 8 min until thick|Tambah tomat; masak 8 menit hingga kental|Ilagay ang kamatis; 8 minuto hanggang lumapot|汁稠不稀|Thick rich sauce|Saus kental|Malapot na sarsa',
    'simmer low 6|撥 4 個凹位打入蛋，加蓋細火焗 5 分鐘|Make 4 wells, crack in eggs; cover low 5 min|Buat 4 lubang, pecahkan telur; tutup api kecil 5 menit|Gumawa ng 4 butas, basagin ang itlog; takpan 5 minuto|蛋白固蛋黃流心|Whites set, yolks runny|Putih padat, kuning lembut|Buo ang puti, malambot ang pula',
  ]);

r('ratatouille', 'veg', 0, 35, 'it_veg',
  '法式雜菜煲|French Ratatouille|Semur Sayur Ratatouille Prancis|French Ratatouille',
  '茄瓜番茄慢燉，清甜健康|Slow-simmered summer vegetables|Sayur musim panas dimasak lembut|Malambot na nilagang gulay',
  'eggplant:180 zucchini:180 bell_pepper:1 tomato:2 onion:0.5 garlic:3 thyme:3 olive_oil:3 salt:1',
  [
    'cut off 6|茄子、翠玉瓜、甜椒、番茄切 2 厘米塊|Cut eggplant, zucchini, pepper, tomato 2 cm|Potong terong, zukini, paprika, tomat 2 cm|Hiwain ang talong, zucchini, sili, kamatis 2 cm|大小均勻|Even chunks|Potongan rata|Pantay ang hiwa',
    'stirfry med 6|橄欖油炒香洋蔥蒜及甜椒|Sauté onion, garlic, pepper in olive oil|Tumis bawang, bawang putih, paprika|Igisa ang sibuyas, bawang, sili sa olive oil|蔬菜微軟|Veg starting soft|Sayur mulai lembut|Bahagyang malambot',
    'simmer low 20|加茄子翠玉瓜番茄百里香，細火燉 20 分鐘|Add eggplant, zucchini, tomato, thyme; simmer low 20 min|Tambah terong, zukini, tomat, timi; masak pelan 20 menit|Idagdag talong, zucchini, kamatis, thyme; 20 minuto|軟滑而不爛|Soft, holding shape|Lembut tetap utuh|Malambot ngunit buo',
  ]);

r('greek-lemon-potatoes', 'veg', 0, 28, 'us_veg',
  '希臘檸檬香草薯仔|Greek Lemon Herb Potatoes|Kentang Lemon Rempah Yunani|Greek Lemon Herb na Patatas',
  '外香內粉，檸檬牛至清爽|Lemon-oregano tender golden potatoes|Kentang lemon oregano keemasan|Patatas sa lemon at oregano',
  'potato:3 lemon:1 garlic:3 oregano:1 olive_oil:3 water:150 salt:1 black_pepper:0.5',
  [
    'cut off 4|薯仔去皮切粗角|Peel potatoes; cut into thick wedges|Kupas kentang; potong tebal memanjang|Balatan ang patatas; hiwain nang makapal|厚薄相若|Even wedges|Potongan rata|Pantay ang kapal',
    'simmer med 14|薯仔加水、檸檬汁、橄欖油、蒜、牛至煮 14 分鐘|Simmer potatoes with water, lemon, oil, garlic, oregano 14 min|Masak kentang dengan air, lemon, minyak, bawang, oregano 14 menit|Pakuluan ang patatas sa tubig, lemon, langis, bawang, oregano 14 minuto|汁收大半|Liquid mostly gone|Kuah menyusut|Halos tuyo ang sabaw',
    'sear medHigh 6|收乾水份後中大火煎至金黃焦香|Once dry, pan-roast medium-high until golden|Setelah kering, panggang hingga keemasan|Kapag tuyo na, iprito hanggang ginintuan|外脆內軟|Crisp outside, fluffy|Luar renyah, dalam empuk|Malutong sa labas, malambot sa loob',
  ]);

r('hk-borscht', 'soup', 0, 28, 'it_soup',
  '港式羅宋湯|Hong Kong Style Borscht|Sup Borscht Ala Hong Kong|HK Style na Borscht',
  '茄香濃郁，茶餐廳必點|Tangy tomato veg beef soup|Sup sapi sayur tomat ala HK|Maasim-matamis na sabaw ng baka',
  'beef_slice:150 tomato:3 potato:1 carrot:1 cabbage:150 onion:0.5 tomato_paste:2 water:900 salt:1 black_pepper:0.5',
  [
    'cut off 5|牛肉切小片；雜菜全切 2 厘米塊|Slice beef small; cut all vegetables 2 cm|Potong kecil sapi; semua sayur 2 cm|Hiwain nang maliit ang baka; gulay 2 cm|粒塊一致|Uniform bite sizes|Ukuran seragam|Pare-parehong laki',
    'stirfry med 4|炒香洋蔥番茄膏牛肉至轉色|Fry onion, tomato paste, beef until browned|Tumis bawang, pasta tomat, sapi hingga cokelat|Igisa sibuyas, tomato paste, baka|膏香色紅|Rich red aroma|Merah harum|Matingkad at mabango',
    'simmer med 18|加水、其餘雜菜中火煮 18 分鐘，鹽椒調味|Add water, remaining veg; simmer 18 min; season|Tambah air, sisa sayur; 18 menit; bumbui|Idagdag tubig, gulay; 18 minuto; timplahan|薯軟湯紅濃|Rich red, potato soft|Merah kental, empuk|Pula at malambot',
  ]);

r('french-onion-soup', 'soup', 0, 35, 'yue_soup',
  '法式焦糖洋蔥湯|French Onion Soup|Sup Bawang Karamel Prancis|French Onion Soup',
  '焦糖洋蔥清甜，暖心法湯|Sweet caramelized onion broth|Kaldu bawang karamel manis|Matamis na sabaw ng sibuyas',
  'onion:3 butter:25 garlic:2 thyme:2 beef_stock:800 bread:2 cheddar:30 salt:0.5 black_pepper:0.5',
  [
    'cut off 4|洋蔥切 3 毫米薄絲|Slice onions into 3 mm thin strips|Iris tipis bawang bombay 3 mm|Hiwain nang manipis ang sibuyas (3 mm)|薄絲均勻|Thin even strips|Irisan tipis rata|Manipis at pantay',
    'stirfry medLow 18|牛油中細火炒洋蔥 18 分鐘至深焦糖色|Caramelize onions in butter on medium-low 18 min|Karamelisasi bawang dengan mentega 18 menit|I-karamel ang sibuyas sa mantikilya 18 minuto|深琥珀色|Deep amber brown|Cokelat karamel tua|Malalim na kayumanggi',
    'simmer med 10|加牛肉湯、百里香、蒜滾 10 分鐘，配芝士多士|Add stock, thyme, garlic; simmer 10 min; top cheesy toast|Tambah kaldu, timi, bawang; 10 menit; roti keju|Idagdag sabaw, thyme, bawang; 10 minuto; tinapay na may keso|湯清甜濃郁|Sweet rich broth|Kaldu manis gurih|Matamis at malasa',
  ]);

export const recipes = r.list;
