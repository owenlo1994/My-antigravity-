// 東南亞菜 — Thai, Filipino, Indonesian, Malaysian, Vietnamese home cooking (2 servings)
import { maker } from './define.mjs';

const r = maker('sea');

r('green-curry-chicken', 'main:chicken', 1, 30, 'a',
  '泰式綠咖喱雞|Thai Green Curry Chicken|Kari Hijau Ayam Thailand|Thai Green Curry na Manok',
  '椰香濃郁，香辣開胃|Creamy coconut, fragrant heat|Santan gurih, pedas harum|Malinamnam na gata, maanghang',
  'chicken_thigh:300 green_curry_paste:2 coconut_milk:300 eggplant:150 thai_basil:10 fish_sauce:1 palm_sugar:1 lime_leaf:3 oil:1',
  [
    'cut off 5|雞切 3 厘米件；茄子切滾刀塊|Cut chicken 3 cm; eggplant into chunks|Potong ayam 3 cm; terong potong serong|Hiwain ang manok 3 cm; talong nang pahilis|件頭均勻|Even pieces|Potongan rata|Pantay ang hiwa',
    'stirfry med 3|油炒咖喱醬加少許椰奶至出油|Fry curry paste with some coconut milk until oil splits|Tumis pasta kari dengan sedikit santan hingga berminyak|Igisa ang curry paste sa kaunting gata hanggang maglangis|香氣冒起|Paste fragrant|Pasta harum|Mabango ang paste',
    'simmer med 15|下雞、茄子、餘下椰奶及青檸葉，煮 12 分鐘|Add chicken, eggplant, rest of coconut milk, lime leaves; simmer 12 min|Masukkan ayam, terong, sisa santan, daun jeruk; masak 12 menit|Ilagay ang manok, talong, gata, dahon ng dayap; 12 minuto|雞熟茄軟|Chicken cooked, eggplant soft|Ayam matang, terong lembut|Luto ang manok, malambot ang talong',
    'plate off 1|魚露椰糖調味，熄火拌九層塔|Season with fish sauce, palm sugar; stir in basil off heat|Bumbui kecap ikan, gula aren; aduk kemangi|Timplahan ng patis at palm sugar; ihalo ang basil|葉片剛軟|Basil just wilted|Kemangi baru layu|Kalalanta ang basil',
  ]);

r('chicken-adobo', 'main:chicken', 0, 45, 'b',
  '菲式醬醋燜雞|Filipino Chicken Adobo|Adobo Ayam Filipina|Adobong Manok',
  '醬油醋香，越燜越入味|Soy-vinegar braise, deeply savory|Ungkep kecap cuka, gurih|Toyo at suka, napakalinamnam',
  'chicken_drumstick:4 soy_sauce:4 rice_vinegar:4 garlic:6 bay_leaf:3 black_pepper:1 sugar:1 water:150 oil:1',
  [
    'sear medHigh 8|雞髀印乾，煎至兩面金黃|Pat drumsticks dry; brown all sides|Keringkan paha ayam; goreng semua sisi kecokelatan|Patuyuin ang drumstick; iprito hanggang kayumanggi|表皮金黃|Skin golden|Kulit keemasan|Ginintuan ang balat',
    'stirfry med 2|下拍蒜炒香|Add crushed garlic; fry until fragrant|Masukkan bawang geprek; tumis harum|Ilagay ang dinikdik na bawang; igisa hanggang mabango|蒜微黃|Garlic light gold|Bawang keemasan|Bahagyang ginintuan ang bawang',
    'simmer low 30|加豉油醋水香葉胡椒，滾起勿攪，細火燜 30 分鐘|Add soy, vinegar, water, bay, pepper; boil unstirred, then simmer 30 min|Tambah kecap, cuka, air, salam, lada; didihkan tanpa aduk, ungkep 30 menit|Idagdag toyo, suka, tubig, laurel, paminta; pakuluan nang di hinahalo, 30 minuto|肉離骨|Meat loosens from bone|Daging lepas tulang|Humihiwalay sa buto',
    'glaze high 3|開蓋收汁至濃|Uncover; reduce until thick|Buka tutup; kentalkan|Alisin ang takip; palaputin|汁深亮稠|Dark glossy sauce|Saus gelap mengilap|Madilim at makintab',
  ]);

r('beef-rendang', 'main:beef', 1, 110, 'b',
  '印尼巴東牛肉|Indonesian Beef Rendang|Rendang Daging Sapi|Indonesian Beef Rendang',
  '椰香香料，慢煮至乾身|Spiced coconut, slow-cooked dry|Santan berempah, dimasak hingga kering|Gata at pampalasa, niluto hanggang matuyo',
  'beef_brisket:500 coconut_milk:400 shallot:6 garlic:4 red_chili:4 lemongrass:2 galangal:4 turmeric:1 lime_leaf:4 palm_sugar:1',
  [
    'cut off 10|牛肉切 4 厘米塊；乾蔥蒜辣椒南薑打成醬|Cut beef 4 cm; blend shallot, garlic, chili, galangal into paste|Potong sapi 4 cm; haluskan bawang merah, bawang putih, cabai, lengkuas|Hiwain ang baka 4 cm; gilingin ang sibuyas, bawang, sili, galangal|醬料幼滑|Smooth paste|Bumbu halus|Makinis na paste',
    'stirfry med 8|炒香料醬、香茅、黃薑至出油|Fry paste, lemongrass, turmeric until oil separates|Tumis bumbu, serai, kunyit hingga berminyak|Igisa ang paste, tanglad, turmeric hanggang maglangis|醬色轉深|Paste darkens|Bumbu menggelap|Dumilim ang paste',
    'simmer low 80|下牛肉椰奶青檸葉，細火燜 80 分鐘間中攪|Add beef, coconut milk, lime leaves; simmer 80 min, stirring often|Masukkan sapi, santan, daun jeruk; ungkep 80 menit, sering diaduk|Ilagay ang baka, gata, dahon ng dayap; 80 minuto, haluin paminsan|汁收乾見油|Sauce dry, oil shows|Kuah kering berminyak|Tuyo na at may langis',
    'fry low 8|加椰糖，翻炒至深褐色|Add palm sugar; stir-fry until deep brown|Tambah gula aren; aduk hingga cokelat tua|Lagyan ng palm sugar; haluin hanggang maitim-kayumanggi|深褐乾香|Deep brown, dry|Cokelat tua kering|Maitim at tuyo',
  ]);

r('pad-kra-pao', 'main:pork', 1, 15, 'b',
  '泰式打拋豬|Thai Holy Basil Pork|Babi Tumis Kemangi Thailand|Pad Kra Pao na Baboy',
  '辣香快炒，配煎蛋白飯|Spicy basil stir-fry with rice|Tumis pedas kemangi dengan nasi|Maanghang na gisa sa kanin',
  'pork_mince:250 thai_basil:15 garlic:4 red_chili:3 oyster_sauce:1 fish_sauce:1 soy_sauce:1 sugar:1 oil:2',
  [
    'cut off 3|蒜同辣椒舂碎|Pound garlic and chili coarsely|Tumbuk kasar bawang dan cabai|Dikdikin nang magaspang ang bawang at sili|粗碎出汁|Coarse and juicy|Kasar dan berair|Magaspang at makatas',
    'stirfry high 2|大火爆香蒜椒|Fry garlic-chili on high|Tumis bawang-cabai api besar|Igisa ang bawang at sili sa malakas na apoy|嗆香|Pungent aroma|Aroma tajam|Matapang na amoy',
    'stirfry high 5|下肉碎炒散，加醬料至收汁|Add pork, break up; add sauces until absorbed|Masukkan babi, urai; tambah saus hingga meresap|Ilagay ang baboy, durugin; idagdag ang sarsa hanggang masipsip|肉碎焦香|Pork browned|Babi kecokelatan|Kayumanggi ang baboy',
    'plate off 1|熄火拌入九層塔|Off heat, fold in basil|Matikan api, aduk kemangi|Patayin ang apoy, ihalo ang basil|葉片剛軟|Basil just wilted|Kemangi baru layu|Kalalanta ang basil',
  ]);

r('thai-lime-steamed-fish', 'main:fish', 1, 20, 'yue_main_b',
  '泰式青檸蒸魚|Thai Lime-Chili Steamed Fish|Ikan Kukus Jeruk Nipis Pedas|Thai Steamed na Isda sa Dayap',
  '酸辣清新，魚肉嫩滑|Zesty, spicy, tender fish|Segar asam pedas, ikan lembut|Maasim-maanghang, malambot na isda',
  'sea_bass:350 lime:2 garlic:4 red_chili:3 fish_sauce:2 sugar:2 coriander:2 lemongrass:1',
  [
    'cut off 4|魚印乾別兩刀；蒜椒芫荽切碎|Pat fish dry, score twice; chop garlic, chili, coriander|Keringkan ikan, sayat dua kali; cincang bawang, cabai, ketumbar|Patuyuin ang isda, hiwaan; tadtarin ang bawang, sili, wansoy|刀口均勻|Even scores|Sayatan rata|Pantay ang hiwa',
    'steam high 10|魚上鋪香茅，大火蒸 10 分鐘|Top fish with lemongrass; steam on high 10 min|Taruh serai di atas ikan; kukus api besar 10 menit|Patungan ng tanglad; i-steam sa malakas na apoy 10 minuto|魚肉全白|Flesh opaque|Daging putih|Puti ang laman',
    'mix off 3|青檸汁魚露糖蒜椒拌勻淋魚|Mix lime juice, fish sauce, sugar, garlic, chili; pour over|Campur jeruk nipis, kecap ikan, gula, bawang, cabai; siramkan|Ihalo ang katas ng dayap, patis, asukal, bawang, sili; ibuhos|糖完全溶|Sugar dissolved|Gula larut|Natunaw ang asukal',
  ]);

r('tumis-kangkung', 'veg', 1, 10, '',
  '馬拉盞炒通菜|Spicy Stir-Fried Water Spinach|Tumis Kangkung Terasi|Ginisang Kangkong na Maanghang',
  '蝦醬鑊氣，爽脆惹味|Wok-hot shrimp paste, crisp greens|Terasi harum, kangkung renyah|Mabangong bagoong, malutong',
  'water_spinach:350 shrimp_paste:1 garlic:4 shallot:2 red_chili:2 sugar:0.5 oil:2',
  [
    'cut off 4|通菜切 6 厘米段，莖葉分開|Cut water spinach 6 cm; separate stems and leaves|Potong kangkung 6 cm; pisahkan batang dan daun|Hiwain ang kangkong 6 cm; paghiwalayin ang tangkay at dahon|莖葉分開|Stems separated|Batang dipisah|Hiwalay ang tangkay',
    'stirfry high 2|爆香蒜、乾蔥、辣椒、蝦醬|Fry garlic, shallot, chili, shrimp paste|Tumis bawang, bawang merah, cabai, terasi|Igisa ang bawang, sibuyas, sili, bagoong|蝦醬香濃|Paste fragrant|Terasi harum|Mabango ang bagoong',
    'stirfry high 2|先下莖炒 1 分鐘，再下葉兜勻|Stir-fry stems 1 min, then leaves; toss|Tumis batang 1 menit, lalu daun; aduk|Igisa ang tangkay 1 minuto, saka dahon|葉剛軟身|Leaves just wilted|Daun baru layu|Kalalanta ang dahon',
  ]);

r('ginataang-kalabasa', 'veg', 0, 25, 'sea_veg',
  '菲式椰汁南瓜四季豆|Ginataang Kalabasa at Sitaw|Labu dan Kacang Panjang Santan|Ginataang Kalabasa at Sitaw',
  '椰香軟甜，家常菲菜|Sweet pumpkin in creamy coconut|Labu manis dalam santan|Matamis na kalabasa sa gata',
  'pumpkin:300 long_bean:150 coconut_milk:250 garlic:3 onion:0.5 fish_sauce:1 shrimp:80 oil:1',
  [
    'cut off 5|南瓜切 3 厘米塊；豆角切 5 厘米段|Cube pumpkin 3 cm; cut long beans 5 cm|Potong labu 3 cm; kacang panjang 5 cm|Hiwain ang kalabasa 3 cm; sitaw 5 cm|大小均勻|Even pieces|Potongan rata|Pantay ang hiwa',
    'stirfry med 3|炒香蒜、洋蔥及蝦仁|Sauté garlic, onion, shrimp|Tumis bawang, bawang bombay, udang|Igisa ang bawang, sibuyas, hipon|蝦轉紅|Shrimp pink|Udang merah|Namumula ang hipon',
    'simmer med 12|下南瓜椰奶煮 8 分鐘，加豆角再 4 分鐘，魚露調味|Add pumpkin, coconut milk 8 min; beans 4 min; season fish sauce|Masukkan labu, santan 8 menit; kacang 4 menit; kecap ikan|Ilagay ang kalabasa at gata 8 minuto; sitaw 4 minuto; patis|南瓜一壓即爛|Pumpkin fork-soft|Labu empuk|Malambot ang kalabasa',
  ]);

r('tom-yum-goong', 'soup', 1, 20, '',
  '冬蔭功|Tom Yum Goong|Sup Tom Yum Udang|Tom Yum na Hipon',
  '酸辣鮮香，泰國經典|Hot-sour Thai classic|Sup asam pedas klasik Thailand|Klasikong maasim-maanghang na Thai',
  'prawn:8 mushroom:120 lemongrass:2 galangal:4 lime_leaf:4 red_chili:3 lime:1 fish_sauce:2 water:800 coriander:2',
  [
    'cut off 5|香茅拍扁切段；南薑切片；菇切半|Bruise lemongrass, cut lengths; slice galangal; halve mushrooms|Memarkan serai, potong; iris lengkuas; belah jamur|Dikdikin ang tanglad; hiwain ang galangal; hatiin ang kabute|香茅拍扁|Lemongrass bruised|Serai dimemarkan|Dinikdik ang tanglad',
    'simmer med 8|水滾下香茅南薑青檸葉辣椒，煮 5 分鐘|Boil water with lemongrass, galangal, lime leaves, chili 5 min|Didihkan air dengan serai, lengkuas, daun jeruk, cabai 5 menit|Pakuluan ang tubig sa tanglad, galangal, dahon, sili 5 minuto|湯香撲鼻|Broth aromatic|Kaldu harum|Mabango ang sabaw',
    'boil med 4|下菇及大蝦煮 3 分鐘|Add mushrooms and prawns; cook 3 min|Masukkan jamur dan udang; masak 3 menit|Ilagay ang kabute at hipon; 3 minuto|蝦身轉紅彎曲|Prawns pink, curled|Udang merah melengkung|Pula at nakakulot ang hipon',
    'mix off 1|熄火加魚露青檸汁，撒芫荽|Off heat; add fish sauce, lime juice, coriander|Matikan api; tambah kecap ikan, jeruk nipis, ketumbar|Patayin; lagyan ng patis, dayap, wansoy|酸辣平衡|Sour-spicy balanced|Asam pedas seimbang|Balanse ang asim-anghang',
  ]);

r('sinigang-baboy', 'soup', 0, 50, 'sea_soup',
  '菲式酸子豬肉湯|Sinigang na Baboy|Sup Asam Babi Sinigang|Sinigang na Baboy',
  '酸香暖胃，菲律賓家鄉味|Tangy tamarind, taste of home|Asam segar, rasa kampung halaman|Maasim na sampalok, lasang tahanan',
  'pork_ribs:400 sinigang_mix:2 tomato:2 onion:1 white_radish:150 long_bean:100 water_spinach:100 fish_sauce:1 water:1200',
  [
    'boil high 8|排骨冷水飛水 5 分鐘，沖淨|Blanch ribs from cold water 5 min; rinse|Rebus iga dari air dingin 5 menit; bilas|Pakuluan ang tadyang 5 minuto; banlawan|無血沫|No scum|Tanpa buih|Walang bula',
    'simmer low 30|加水番茄洋蔥，細火煮 30 分鐘|Add water, tomato, onion; simmer 30 min|Tambah air, tomat, bawang; rebus pelan 30 menit|Idagdag ang tubig, kamatis, sibuyas; 30 minuto|排骨軟身|Ribs tender|Iga empuk|Malambot ang tadyang',
    'simmer med 8|下酸湯粉、蘿蔔、豆角煮 6 分鐘，最後下通菜|Add sinigang mix, radish, beans 6 min; add kangkong last|Tambah bumbu sinigang, lobak, kacang 6 menit; kangkung terakhir|Ilagay ang sinigang mix, labanos, sitaw 6 minuto; kangkong sa huli|湯酸清香|Broth tangy|Kuah asam segar|Maasim ang sabaw',
  ]);

r('chicken-tinola', 'soup', 0, 40, 'yue_soup',
  '菲式薑味雞湯|Chicken Tinola|Sup Ayam Jahe Tinola|Tinolang Manok',
  '薑香清甜，病中良伴|Gingery, clean, soothing|Jahe segar, menenangkan|Malinamnam sa luya, nakakaginhawa',
  'chicken_drumstick:4 ginger:6 garlic:3 onion:1 chayote:1 spinach:100 fish_sauce:2 water:1200 oil:1',
  [
    'stirfry med 4|炒香薑絲蒜洋蔥|Sauté ginger strips, garlic, onion|Tumis jahe iris, bawang, bawang bombay|Igisa ang luya, bawang, sibuyas|薑香冒起|Ginger fragrant|Jahe harum|Mabango ang luya',
    'sear med 4|下雞件炒至轉白，加魚露|Add chicken; cook until white; add fish sauce|Masukkan ayam; masak hingga putih; tambah kecap ikan|Ilagay ang manok hanggang pumuti; lagyan ng patis|雞皮轉白|Skin turns white|Kulit memutih|Pumuti ang balat',
    'simmer low 25|加水細火煮 20 分鐘，下佛手瓜 5 分鐘|Add water; simmer 20 min; add chayote 5 min|Tambah air; rebus 20 menit; labu siam 5 menit|Idagdag ang tubig; 20 minuto; sayote 5 minuto|瓜身透明|Chayote translucent|Labu siam bening|Naaaninag ang sayote',
    'mix off 1|熄火拌入菠菜|Off heat, stir in spinach|Matikan api, aduk bayam|Patayin ang apoy, ihalo ang spinach|菜葉剛軟|Leaves wilted|Daun layu|Lanta ang dahon',
  ]);

r('lemongrass-chicken', 'main:chicken', 0, 24, 'b',
  '越式香茅煎雞扒|Vietnamese Lemongrass Chicken|Ayam Serai Vietnam|Manok sa Tanglad ala Vietnam',
  '香茅魚露焦香，清爽不膩|Fragrant lemongrass, crisp seared|Serai harum, panggang renyah|Mabangong tanglad, malutong',
  'chicken_thigh:320 lemongrass:2 garlic:3 fish_sauce:1.5 sugar:1.5 lime:0.5 oil:1.5',
  [
    'mix off 6|香茅白色部分切極幼，拌蒜魚露糖醃雞 5 分鐘|Mince white lemongrass; marinate chicken with garlic, fish sauce, sugar|Cincang halus serai; marinasi ayam dengan bawang, kecap ikan, gula|Tadtarin ang tanglad; ibabad manok sa bawang, patis, asukal|均勻裹味|Evenly coated|Bumbu merata|Pantay ang timpla',
    'sear med 10|皮向下中火煎 6 分鐘，翻面 4 分鐘|Sear skin-down 6 min on medium; flip 4 min|Panggang sisi kulit 6 menit; balik 4 menit|Iprito balat sa ibaba 6 minuto; baligtarin 4 minuto|表皮焦香金黃|Golden caramelized skin|Kulit karamel keemasan|Ginintuan at tustado',
    'plate off 1|切件，擠青檸汁上碟|Slice and squeeze fresh lime over|Iris dan peras jeruk nipis|Hiwain at pigaan ng dayap|肉汁清澈|Juices run clear|Kaldu bening|Malinaw ang katas',
  ]);

r('pineapple-chili-shrimp', 'main:seafood', 1, 16, 'b',
  '泰式菠蘿辣炒蝦|Thai Spicy Pineapple Shrimp|Udang Tumis Nanas Pedas|Maanghang na Hipon at Pinya',
  '酸甜微辣，十分鐘快炒|Sweet tangy spicy, 10-min wok|Manis asam pedas, 10 menit|Matamis-maasim-maanghang, 10 minuto',
  'shrimp:260 pineapple:150 bell_pepper:0.5 red_chili:2 garlic:3 fish_sauce:1.5 sweet_chili_sauce:2 oil:1.5',
  [
    'cut off 4|蝦印乾；菠蘿甜椒切 2.5 厘米塊|Pat shrimp dry; cut pineapple, pepper 2.5 cm|Keringkan udang; potong nanas, paprika 2,5 cm|Patuyuin hipon; hiwain pinya at sili 2.5 cm|大小一致|Even chunks|Potongan rata|Pantay ang hiwa',
    'sear high 2|大火快炒蝦仁至八成熟盛起|Sear shrimp on high until 80% pink; set aside|Tumis udang api besar 80% matang; sisihkan|Igisa hipon hanggang 80% rosas; itabi|微捲轉紅|Lightly curled pink|Merah muda|Bahagyang nakakulot',
    'stirfry high 4|爆蒜辣椒，炒菠蘿甜椒，回蝦加魚露甜辣醬|Fry garlic, chili; toss pineapple, pepper, shrimp, sauces|Tumis bawang, cabai; aduk nanas, paprika, udang, saus|Igisa bawang, sili; ihalo pinya, sili, hipon, sarsa|汁亮裹蝦|Glossy coated|Mengilap terbalut|Makintab ang sarsa',
  ]);

r('bistek-tagalog', 'main:beef', 0, 22, 'b',
  '菲式青檸洋蔥牛扒|Filipino Bistek Tagalog|Bistik Sapi Bawang Filipina|Bistek Tagalog',
  '醬油青檸香，洋蔥軟甜|Citrus-soy beef with sweet onion rings|Sapi kecap jeruk, bawang manis|Baka sa toyo at kalamansi',
  'beef_slice:280 onion:1.5 soy_sauce:3 lime:1.5 garlic:3 black_pepper:0.5 water:80 oil:2',
  [
    'mix off 6|牛肉加豉油青檸汁蒜黑椒醃 5 分鐘；洋蔥切圈|Marinate beef in soy, lime, garlic, pepper 5 min; slice onion rings|Marinasi sapi kecap, jeruk, bawang 5 menit; iris bawang bulat|Ibabad baka sa toyo, dayap, bawang 5 minuto; hiwain sibuyas|洋蔥成圈|Clean onion rings|Cincin bawang rapi|Pabilog ang sibuyas',
    'sear high 4|大火煎牛肉每面 1.5 分鐘盛起|Sear beef 1.5 min per side on high; remove|Goreng sapi 1,5 menit tiap sisi; angkat|Iprito baka 1.5 minuto bawat gilid; hanguin|邊緣焦香|Edges browned|Pinggir kecokelatan|Kayumanggi ang gilid',
    'simmer med 5|原鑊炒軟洋蔥圈，倒醃汁加水滾 2 分鐘回牛肉|Soften onions; add marinade, water 2 min; return beef|Tumis bawang; tuang bumbu, air 2 menit; masukkan sapi|Palambutin sibuyas; lagyan ng pinagbabaran, tubig; ibalik baka|汁濃酸香|Savory tangy glaze|Saus gurih asam|Malasa at maasim',
  ]);

r('ayam-kecap', 'main:chicken', 0, 28, 'b',
  '印尼甜醬油雞|Indonesian Ayam Kecap|Ayam Masak Kecap Manis|Indonesian Ayam Kecap',
  '甜醬油濃香，小朋友最愛|Rich sweet soy glaze, family hit|Kecap manis legit, favorit keluarga|Matamis na toyo, paborito ng pamilya',
  'chicken_thigh:320 kecap_manis:3 shallot:4 garlic:3 ginger:2 tomato:1 lime:0.5 water:100 oil:1.5',
  [
    'sear medHigh 7|雞切塊煎至表面金黃|Cut chicken chunks; brown outside on medium-high|Potong ayam; goreng hingga luar keemasan|Hiwain ang manok; iprito hanggang ginintuan|外皮金黃|Golden outside|Luar keemasan|Ginintuan sa labas',
    'stirfry med 3|下乾蔥蒜薑番茄炒軟|Sauté shallots, garlic, ginger, tomato until soft|Tumis bawang merah, putih, jahe, tomat|Igisa sibuyas, bawang, luya, kamatis|番茄出汁|Tomato softened|Tomat lembut|Malambot ang kamatis',
    'simmer medLow 12|加甜醬油及水，蓋蓋燜 12 分鐘，擠青檸|Add kecap manis, water; cover 12 min; squeeze lime|Tambah kecap manis, air; tutup 12 menit; jeruk nipis|Idagdag matamis na toyo, tubig; 12 minuto; dayap|汁深亮稠|Dark glossy glaze|Saus gelap kental|Maitim at malapot',
  ]);

r('malay-curry-veg', 'veg', 1, 20, 'sea_main_a',
  '馬來椰汁咖喱雜菜|Malay Coconut Curry Veg|Sayur Kari Santan Melayu|Gulay sa Gata at Curry',
  '椰奶咖喱香，撈飯一流|Creamy spiced veg over rice|Sayur kari santan gurih|Gulay sa gata at pampalasa',
  'cabbage:200 long_bean:120 carrot:0.5 tofu_puff:6 curry_paste:1.5 coconut_milk:200 water:100 salt:0.5 oil:1',
  [
    'cut off 4|椰菜切塊；豆角切段；紅蘿蔔切片|Cut cabbage chunks, long beans lengths, carrot slices|Potong kol, kacang panjang, iris wortel|Hiwain repolyo, sitaw, karot|大小一致|Even cuts|Potongan rata|Pantay ang hiwa',
    'stirfry med 3|油炒香咖喱醬至冒油香|Fry curry paste in oil until aromatic|Tumis pasta kari hingga harum|Igisa ang curry paste hanggang mabango|紅油泛香|Aromatic oil splits|Minyak rempah keluar|Mabangong langis',
    'simmer med 10|加椰奶水、紅蘿蔔豆角煮 5 分鐘，下椰菜豆卜再 4 分鐘|Add coconut milk, water, carrot, beans 5 min; cabbage, tofu 4 min|Tambah santan, air, wortel, kacang 5 menit; kol, tahu 4 menit|Gata, tubig, karot, sitaw 5 minuto; repolyo, tofu 4 minuto|菜軟豆卜吸汁|Veg tender, tofu soaked|Empuk meresap|Malambot at malasa',
  ]);

r('tom-kha-gai', 'soup', 0, 22, 'sea_soup',
  '泰式椰汁南薑雞湯|Thai Tom Kha Gai Soup|Sup Ayam Santan Tom Kha|Thai Tom Kha na Sabaw',
  '奶香酸甜不辣，暖胃一流|Creamy galangal coconut, mild|Santan lengkuas lembut tidak pedas|Malinamnam na gata, hindi maanghang',
  'chicken_thigh:200 coconut_milk:250 mushroom:120 lemongrass:2 galangal:5 lime_leaf:4 lime:1 fish_sauce:2 water:450',
  [
    'cut off 4|雞切薄片；香茅拍扁；南薑切片；菇切半|Slice chicken thin; bruise lemongrass; slice galangal; halve mushrooms|Iris ayam tipis; memarkan serai; iris lengkuas; belah jamur|Hiwain manok manipis; dikdikin tanglad; hiwain galangal, kabute|肉片薄勻|Thin even slices|Irisan tipis rata|Manipis at pantay',
    'simmer med 7|煲滾水、香茅、南薑、青檸葉 5 分鐘|Simmer water, lemongrass, galangal, lime leaves 5 min|Didihkan air, serai, lengkuas, daun jeruk 5 menit|Pakuluan tubig, tanglad, galangal, dahon 5 minuto|湯香四溢|Herbal aroma rises|Aroma rempah harum|Mabango ang sabaw',
    'simmer medLow 8|加椰奶雞片菇煮 6 分鐘，熄火下魚露青檸汁|Add coconut milk, chicken, mushrooms 6 min; off heat fish sauce, lime|Tambah santan, ayam, jamur 6 menit; matikan, kecap ikan, jeruk|Gata, manok, kabute 6 minuto; patayin, patis at dayap|微滾不油水分離|Creamy smooth broth|Kuah lembut merata|Malinamnam at makinis',
  ]);

export const recipes = r.list;
