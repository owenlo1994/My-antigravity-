// 美國菜 — American home cooking (amounts for 2 servings)
import { maker } from './define.mjs';

const r = maker('us');

r('bbq-pork-ribs', 'main:pork', 0, 75, 'us_main_a',
  '美式燒烤豬肋骨|BBQ Glazed Pork Ribs|Iga Babi Saus Barbeku|BBQ na Tadyang ng Baboy',
  '焦香濃汁，軟腍離骨|Sticky caramelized, fall-off-bone|Karamel lengket, lepas tulang|Malapot na BBQ, malambot',
  'pork_ribs:450 bbq_sauce:4 garlic_powder:1 paprika:1 brown_sugar:1 salt:1 black_pepper:0.5 water:120',
  [
    'mix off 5|排骨印乾，抹蒜粉紅椒粉鹽胡椒|Pat ribs dry; rub garlic powder, paprika, salt, pepper|Keringkan iga; lumuri bubuk bawang, paprika, garam, lada|Patuyuin ang tadyang; pahiran ng bawang, paprika, asin, paminta|香料裹勻|Evenly coated|Bumbu merata|Pantay ang pahid',
    'simmer low 50|加水加蓋細火燜 50 分鐘|Add water; cover and simmer low 50 min|Tambah air; tutup, ungkep api kecil 50 menit|Lagyan ng tubig; takpan at pakuluan 50 minuto|肉軟離骨|Meat tender, pulls back|Daging empuk|Malambot na ang karne',
    'glaze medHigh 8|掃燒烤醬，中大火煎至焦亮|Brush BBQ sauce; sear medium-high until sticky|Oles saus BBQ; panggang hingga karamel|Pahiran ng BBQ sauce; iprito hanggang malapot|焦糖光澤|Glossy, charred edges|Mengilap sedikit hangus|Makintab at bahagyang tustado',
  ]);

r('buffalo-wings', 'main:chicken', 1, 30, 'us_main_a',
  '水牛城辣雞翼|Buffalo Hot Wings|Sayap Ayam Pedas Buffalo|Buffalo Hot Wings',
  '酸辣牛油，外脆多汁|Tangy spicy butter, crisp skin|Mentega pedas asam, kulit renyah|Maanghang-maasim, malutong na balat',
  'chicken_wing:8 hot_sauce:3 butter:25 garlic_powder:1 salt:0.5 black_pepper:0.5 oil:2',
  [
    'cut off 3|雞翼徹底印乾，抹鹽蒜粉胡椒|Pat wings dry; season salt, garlic powder, pepper|Keringkan sayap; bumbui garam, bawang, lada|Patuyuin ang pakpak; timplahan ng asin, bawang, paminta|表皮乾爽|Skin very dry|Kulit sangat kering|Tuyo ang balat',
    'sear medHigh 14|中大火煎每面 6 分鐘至金脆|Pan-fry medium-high 6 min per side until crisp|Goreng api sedang-besar 6 menit tiap sisi|Iprito 6 minuto bawat gilid hanggang malutong|金黃脆皮|Golden crisp skin|Kulit renyah keemasan|Ginintuan at malutong',
    'glaze low 3|融化牛油拌辣椒仔，回鑊兜勻雞翼|Melt butter with hot sauce; toss wings to coat|Lelehkan mentega dan saus pedas; aduk sayap|Tunawin ang mantikilya at hot sauce; ihalo ang pakpak|紅亮掛汁|Bright red glaze|Saus merah mengilap|Matingkad na pula',
  ]);

r('blackened-fish', 'main:fish', 1, 18, 'us_main_b',
  '卡真香辣煎魚柳|Cajun Blackened Fish|Ikan Panggang Bumbu Cajun|Cajun Blackened na Isda',
  '卡真香料焦香，肉嫩微辣|Spiced crust, tender spicy fish|Kerak rempah, ikan lembut pedas|Malutong na pampalasa, malambot',
  'fish_fillet:300 cajun:2 paprika:1 butter:20 lemon:0.5 garlic:2 parsley:5 oil:1',
  [
    'mix off 3|魚柳印乾，兩面勻抹卡真粉紅椒粉|Pat fish dry; coat both sides in Cajun, paprika|Keringkan ikan; balur bumbu Cajun dan paprika|Patuyuin ang isda; pahiran ng Cajun at paprika|粉層均勻|Spices evenly pressed|Rempah menempel rata|Pantay ang pampalasa',
    'sear medHigh 6|油加牛油中大火煎每面 3 分鐘|Sear in oil and butter 3 min per side|Masak dengan minyak mentega 3 menit tiap sisi|Iprito sa mantika at mantikilya 3 minuto bawat gilid|表面深紅微焦|Deep spiced crust|Kerak merah gelap|Maitim-pula ang balat',
    'plate off 1|擠檸檬汁，撒番茜|Squeeze lemon; scatter parsley|Peras lemon; taburi peterseli|Pigaan ng lemon; budburan ng parsley|魚肉全白易散|Opaque, flakes cleanly|Putih, mudah terpisah|Puti at madaling mahimay',
  ]);

r('garlic-butter-shrimp', 'main:seafood', 0, 15, 'us_main_b',
  '美式牛油蒜香蝦|Garlic Butter Skillet Shrimp|Udang Mentega Bawang Putih|Hipon sa Mantikilya at Bawang',
  '蒜香牛油，十分鐘上碟|Garlicky butter, ten-minute dinner|Mentega bawang, sepuluh menit|Mantikilya at bawang, sampung minuto',
  'shrimp:280 butter:25 garlic:5 lemon:0.5 parsley:5 salt:0.5 black_pepper:0.5 oil:1',
  [
    'cut off 3|蝦仁印乾抹鹽胡椒；蒜切蓉|Pat shrimp dry, salt, pepper; mince garlic|Keringkan udang, garami; cincang bawang|Patuyuin ang hipon, asinan; tadtarin ang bawang|表面乾爽|Shrimp dry|Udang kering|Tuyo ang hipon',
    'sear high 3|油煎蝦仁每面 1 分鐘至轉紅|Sear shrimp in oil 1 min per side until pink|Masak udang 1 menit tiap sisi hingga merah|Iprito ang hipon 1 minuto bawat gilid|蝦身捲曲|Shrimp curled pink|Udang melengkung merah|Nakakulot at rosas',
    'glaze med 2|轉中火下牛油蒜蓉檸檬汁兜 1 分鐘|Add butter, garlic, lemon; toss 1 min|Tambah mentega, bawang, lemon; aduk 1 menit|Lagyan ng mantikilya, bawang, lemon; 1 minuto|蒜香金黃|Fragrant golden butter|Mentega harum|Mabangong mantikilya',
  ]);

r('salisbury-steak', 'main:beef', 0, 30, 'it_main_a',
  '美式蘑菇汁牛肉餅|Salisbury Steak with Mushroom Gravy|Bistik Daging Saus Jamur|Salisbury Steak sa Sarsa ng Kabute',
  '多汁牛肉餅配濃郁蘑菇汁|Juicy patties, rich mushroom gravy|Patty juicy, saus jamur kental|Makatas na patty, sarsa ng kabute',
  'beef_mince:300 mushroom:150 onion:0.5 bread:1 egg:1 worcestershire:2 beef_stock:200 flour:1 butter:15 salt:1',
  [
    'mix off 5|牛肉拌濕麵包蛋喼汁鹽，壓成 2 塊厚餅|Mix beef, wet bread, egg, Worcestershire, salt; form 2 patties|Campur sapi, roti, telur, saus, garam; bentuk 2 patty|Ihalo ang baka, tinapay, itlog, sarsa, asin; 2 patty|邊緣緊實|Firm smooth edges|Tepi padat halus|Buo ang gilid',
    'sear medHigh 6|每面煎 3 分鐘至深金黃，盛起|Sear 3 min per side until deep brown; remove|Goreng 3 menit tiap sisi hingga kecokelatan; angkat|Iprito 3 minuto bawat gilid; hanguin|焦香鎖汁|Deep brown crust|Luar kecokelatan|Kayumanggi sa labas',
    'simmer med 10|牛油炒蘑菇洋蔥，拌麵粉牛肉湯，回肉餅煮 6 分鐘|Cook mushrooms, onion in butter; stir flour, stock; simmer patties 6 min|Tumis jamur, bawang; aduk tepung, kaldu; masak patty 6 menit|Igisa ang kabute, sibuyas; ihalo harina, sabaw; pakuluan 6 minuto|汁濃裹餅|Thick glossy gravy|Saus kental mengilap|Malapot ang sarsa',
  ]);

r('honey-garlic-chicken', 'main:chicken', 0, 22, 'jp_main_a',
  '蜜糖蒜香煎雞扒|Honey Garlic Skillet Chicken|Ayam Madu Bawang Putih|Manok sa Pulot at Bawang',
  '香甜蒜蜜，小朋友至愛|Sweet garlicky glaze, kid favorite|Manis madu bawang, disukai anak|Matamis na pulot at bawang',
  'chicken_thigh:320 honey:2.5 soy_sauce:1.5 garlic:4 apple_cider_vinegar:1 butter:15 black_pepper:0.5 oil:1',
  [
    'sear med 9|雞扒抹鹽胡椒，皮向下煎 6 分鐘翻面 3 分鐘|Season chicken; sear skin-down 6 min, flip 3 min|Bumbui ayam; panggang kulit 6 menit, balik 3 menit|Timplahan ang manok; iprito 6 minuto, baligtarin 3 minuto|皮脆金黃|Crisp golden skin|Kulit renyah keemasan|Malutong at ginintuan',
    'glaze med 4|下牛油蒜蓉爆香，加蜜糖豉油醋收汁|Add butter, garlic; pour honey, soy, vinegar; reduce|Tambah mentega, bawang; tuang madu, kecap, cuka|Ilagay mantikilya, bawang; ibuhos pulot, toyo, suka|汁亮冒泡|Bubbly amber glaze|Saus karamel berbuih|Bumubula at ginintuan',
    'plate off 1|切片，淋蒜蜜汁|Slice and spoon glaze over|Iris dan siram sausnya|Hiwain at buhusan ng sarsa|肉汁清澈|Juices run clear|Sari daging bening|Malinaw ang katas',
  ]);

r('garlic-green-beans-corn', 'veg', 0, 12, 'us_veg',
  '牛油蒜香四季豆粟米|Garlic Butter Green Beans & Corn|Buncis Jagung Mentega Bawang|Baguio Beans at Mais sa Mantikilya',
  '爽甜牛油香，快手配菜|Sweet buttery crunch, quick side|Renyah manis mentega, cepat|Malutong at matamis sa mantikilya',
  'green_bean:250 corn:1 butter:20 garlic:3 salt:0.5 black_pepper:0.5 parsley:5',
  [
    'cut off 3|四季豆去頭尾；粟米起粒|Trim green beans; slice corn kernels off cob|Potong ujung buncis; pipil jagung|Putulan ang dulo ng beans; kayurin ang mais|粒粒爽整|Clean crisp cuts|Potongan rapi|Malinis ang hiwa',
    'boil high 3|滾鹽水灼四季豆 2 分鐘瀝乾|Blanch beans in salted water 2 min; drain|Rebus buncis 2 menit; tiriskan|Pakuluan ang beans 2 minuto; patuluin|翠綠|Bright green|Hijau cerah|Matingkad na berde',
    'stirfry medHigh 4|牛油炒香蒜及粟米，下四季豆鹽胡椒炒勻|Sauté garlic, corn in butter; toss beans, salt, pepper|Tumis bawang, jagung mentega; aduk buncis, garam, lada|Igisa bawang at mais sa mantikilya; ihalo beans, asin, paminta|粟米微焦|Corn lightly charred|Jagung sedikit panggang|Bahagyang tustado ang mais',
  ]);

r('cajun-roasted-broccoli', 'veg', 1, 15, 'us_veg',
  '卡真辣烤西蘭花|Cajun Spiced Pan Broccoli|Brokoli Panggang Pedas Cajun|Maanghang na Cajun Broccoli',
  '焦香微辣，爽脆開胃|Charred edges, smoky spicy crunch|Tepi panggang, renyah pedas|Tustadong gilid, malutong na maanghang',
  'broccoli:320 cajun:1.5 garlic:3 olive_oil:2 lemon:0.5 salt:0.5',
  [
    'cut off 3|西蘭花切小朵，印乾|Cut broccoli into florets; pat dry|Potong brokoli kecil; keringkan|Hiwain ang broccoli nang maliit; patuyuin|表面乾爽|Dry surface|Permukaan kering|Tuyo ang ibabaw',
    'sear medHigh 6|拌油卡真粉，中大火煎至邊緣焦香|Toss with oil, Cajun; sear medium-high until charred|Aduk minyak, Cajun; panggang hingga tepi kecokelatan|Ihalo sa langis at Cajun; iprito hanggang matusta ang gilid|微焦爽脆|Crisp charred tips|Ujung kecokelatan renyah|Tustado at malutong',
    'stirfry med 2|加蒜蓉兜 30 秒，擠檸檬汁|Toss garlic 30 sec; squeeze lemon|Aduk bawang 30 detik; peras lemon|Ihalo ang bawang 30 segundo; pigaan ng lemon|蒜香四溢|Fragrant garlic|Harum bawang|Mabango ang bawang',
  ]);

r('sweet-corn-chowder', 'soup', 0, 25, 'it_soup',
  '美式煙肉粟米忌廉湯|Bacon Sweet Corn Chowder|Sup Krim Jagung Bacon|Creamy na Sabaw ng Mais at Bacon',
  '香濃幼滑，暖胃滿足|Creamy, smoky, comforting bowl|Krim gurih berasap, hangat|Malapot, mabango, nakakainit',
  'corn:2 bacon:3 potato:1 onion:0.5 milk:300 chicken_stock:400 butter:15 flour:1.5 salt:0.5 black_pepper:0.5',
  [
    'sear med 4|煙肉切粒煎脆，盛起備用|Dice bacon; fry crisp; set aside|Potong bacon; goreng renyah; sisihkan|Hiwain ang bacon; iprito hanggang malutong; itabi|金黃脆粒|Crisp golden bits|Renyah keemasan|Malutong at ginintuan',
    'stirfry med 4|牛油炒軟洋蔥，拌入麵粉 1 分鐘|Soften onion in butter; stir flour 1 min|Tumis bawang mentega; aduk tepung 1 menit|Palambutin ang sibuyas sa mantikilya; harina 1 minuto|無粉粒|No flour lumps|Tanpa gumpalan|Walang buo-buo',
    'simmer med 15|加雞湯牛奶薯粒粟米煮 14 分鐘，撒煙肉|Add stock, milk, diced potato, corn 14 min; top bacon|Tambah kaldu, susu, kentang, jagung 14 menit; taburi bacon|Idagdag sabaw, gatas, patatas, mais 14 minuto; lagyan ng bacon|薯軟湯濃|Potato tender, creamy|Kentang empuk, kental|Malambot at malapot',
  ]);

r('crispy-chicken-tenders', 'main:chicken', 0, 22, 'jp_main_b',
  '美式脆皮雞柳|Crispy Chicken Tenders|Fillet Ayam Goreng Renyah|Malutong na Chicken Tenders',
  '外脆嫩滑，沾醬一流|Golden crunch, kid favorite|Renyah keemasan, favorit anak|Malutong, paborito ng bata',
  'chicken_breast:300 flour:3 egg:1 panko:50 paprika:1 garlic_powder:1 salt:0.5 oil:6',
  [
    'cut off 4|雞胸切 2 厘米長條，抹鹽紅椒粉蒜粉|Slice chicken into 2 cm strips; season salt, paprika, garlic|Potong ayam memanjang 2 cm; bumbui garam, paprika, bawang|Hiwain pahaba 2 cm; timplahan asin, paprika, bawang|粗幼一致|Even strips|Potongan rata|Pantay ang hiwa',
    'mix off 3|順序蘸麵粉、蛋液、麵包糠壓實|Coat in flour, egg, then press into panko|Balur tepung, telur, lalu tekan ke panko|Balutin sa harina, itlog, saka panko|糠層緊貼|Crumb firmly coated|Tepung menempel rapat|Dikit ang panko',
    'fry medHigh 7|半煎炸每面 3 分鐘至金脆|Shallow-fry 3 min per side until crisp golden|Goreng 3 menit tiap sisi hingga keemasan|Iprito 3 minuto bawat gilid hanggang malutong|外脆內白多汁|Crisp out, juicy inside|Renyah luar, juicy dalam|Malutong at makatas',
  ]);

r('texas-chili', 'main:beef', 1, 35, 'us_main_a',
  '德州香辣牛肉豆醬|Texas Beef Chili|Chili Daging Sapi Texas|Texas Beef Chili',
  '濃郁辣肉醬，配飯麵包皆宜|Hearty smoky chili over rice|Chili daging kental gurih pedas|Malapot at maanghang na chili',
  'beef_mince:300 kidney_bean:1 canned_tomato:1 onion:0.5 garlic:3 chili_powder:2 cumin:1 salt:1 oil:1',
  [
    'sear medHigh 5|炒香洋蔥蒜及免治牛肉至深褐色|Brown onion, garlic, minced beef on medium-high|Tumis bawang dan daging sapi hingga kecokelatan|Igisa sibuyas, bawang, giniling hanggang kayumanggi|肉碎焦香|Beef deeply browned|Daging kecokelatan|Kayumanggi ang baka',
    'stirfry med 1|拌入辣椒粉及孜然粉炒香 1 分鐘|Stir in chili powder and cumin for 1 min|Aduk bubuk cabai dan jintan 1 menit|Ihalo ang chili powder at cumin 1 minuto|香料撲鼻|Spices fragrant|Rempah harum|Mabango ang pampalasa',
    'simmer low 22|加罐頭番茄及紅腰豆，細火燜 22 分鐘下鹽|Add tomatoes and kidney beans; simmer low 22 min; salt|Tambah tomat dan kacang merah; masak 22 menit; garam|Idagdag kamatis at beans; pakuluan 22 minuto; asin|醬稠濃郁|Thick rich stew|Kental dan kaya rasa|Malapot at malasa',
  ]);

r('smothered-pork-chops', 'main:pork', 0, 28, 'us_main_a',
  '美式洋蔥濃汁豬扒|Smothered Onion Pork Chops|Babi Chop Saus Bawang Amerika|Pork Chop sa Sarsa ng Sibuyas',
  '焦香洋蔥濃汁，肉質軟嫩|Tender chops in savory onion gravy|Babi empuk saus bawang kental|Malambot na baboy, sarsa ng sibuyas',
  'pork_chop:2 onion:1 flour:2 chicken_stock:220 garlic_powder:1 butter:15 salt:0.5 black_pepper:0.5 oil:1',
  [
    'sear medHigh 7|豬扒印乾抹鹽椒蒜粉，煎每面 3 分鐘盛起|Season chops; sear 3 min per side; set aside|Bumbui chop; goreng 3 menit tiap sisi; angkat|Timplahan; iprito 3 minuto bawat gilid; itabi|兩面金黃|Golden brown crust|Keemasan cokelat|Ginintuan ang balat',
    'stirfry med 5|牛油炒洋蔥絲至金軟，拌麵粉 1 分鐘|Sauté sliced onion in butter till gold; stir flour 1 min|Tumis bawang mentega; aduk tepung 1 menit|Igisa sibuyas sa mantikilya; harina 1 minuto|洋蔥軟金|Onions golden soft|Bawang lembut keemasan|Ginintuan ang sibuyas',
    'simmer low 10|加雞湯攪滑，放回豬扒蓋蓋煮 10 分鐘|Whisk in stock; return chops; cover low 10 min|Tuang kaldu; masukkan babi; tutup 10 menit|Ibuhos sabaw; ibalik baboy; takpan 10 minuto|汁稠肉軟|Thick gravy, tender|Saus kental empuk|Malapot at malambot',
  ]);

r('butter-garlic-salmon', 'main:fish', 0, 16, 'us_main_b',
  '美式蒜香牛油三文魚|Garlic Butter Pan Salmon|Salmon Mentega Bawang Amerika|Salmon sa Mantikilya at Bawang',
  '十分鐘完成，香濃嫩滑|Ten-minute buttery skillet salmon|Salmon mentega sepuluh menit|Mantikilya at bawang, 10 minuto',
  'salmon:300 butter:25 garlic:4 lemon:0.5 parsley:5 salt:0.5 black_pepper:0.5 oil:1',
  [
    'sear medHigh 6|三文魚印乾抹鹽椒，油煎每面 3 分鐘|Pat dry, season; sear in oil 3 min per side|Keringkan, bumbui; masak 3 menit tiap sisi|Patuyuin, timplahan; iprito 3 minuto bawat gilid|皮脆肉粉|Crisp skin, rosy|Kulit renyah, lembut|Malutong at rosas',
    'glaze medLow 2|轉中細火下牛油蒜蓉檸檬汁，不斷淋魚面|Drop heat; add butter, garlic, lemon; baste fish|Kecilkan api; tambah mentega, bawang, lemon; sirami|Hinaan; mantikilya, bawang, lemon; buhusan ang isda|牛油起細泡|Foamy fragrant butter|Mentega berbuih harum|Bumubula at mabango',
    'plate off 1|撒番茜即上碟|Scatter parsley and serve hot|Taburi peterseli dan sajikan|Budburan ng parsley at ihain|魚肉一撥即散|Flakes cleanly|Mudah terpisah|Madaling mahimay',
  ]);

r('creamed-spinach', 'veg', 0, 14, 'us_veg',
  '美式忌廉蒜香菠菜|Steakhouse Creamed Spinach|Bayam Krim Bawang Amerika|Creamed Spinach',
  '扒房級香濃配菜，十分鐘|Steakhouse side in ten minutes|Pendamping steak ala restoran|Lasang restaurant, sampung minuto',
  'spinach:320 cream:120 butter:15 garlic:3 parmesan:20 nutmeg:1 salt:0.5 black_pepper:0.5',
  [
    'stirfry med 3|牛油爆香蒜蓉，下菠菜炒軟|Sauté garlic in butter; wilt spinach|Tumis bawang mentega; layukan bayam|Igisa bawang sa mantikilya; palambutin spinach|菜葉轉軟|Spinach wilted|Bayam layu|Lanta na ang spinach',
    'simmer med 4|加忌廉肉豆蔻鹽椒，中火煮 3 分鐘收濃|Add cream, nutmeg, salt, pepper; reduce 3 min|Tambah krim, pala, garam, lada; kentalkan 3 menit|Idagdag cream, nutmeg, asin, paminta; 3 minuto|汁濃裹菜|Cream coats leaves|Krim melapisi daun|Malapot ang cream',
    'mix low 1|拌入巴馬臣芝士溶化即成|Stir in parmesan until melted|Aduk parmesan hingga meleleh|Ihalo ang parmesan hanggang matunaw|順滑芝香|Smooth cheesy finish|Lembut harum keju|Makinis at makeso',
  ]);

r('broccoli-cheddar-soup', 'soup', 0, 24, 'it_soup',
  '美式車打芝士西蘭花湯|Broccoli Cheddar Soup|Sup Brokoli Keju Cheddar|Broccoli Cheddar Soup',
  '芝香幼滑，小朋友必愛|Velvety cheesy comfort soup|Sup keju lembut favorit anak|Malapot at makeso, gusto ng bata',
  'broccoli:280 cheddar:90 carrot:0.5 onion:0.5 butter:20 flour:1.5 milk:300 chicken_stock:400 salt:0.5',
  [
    'stirfry med 4|牛油炒軟洋蔥紅蘿蔔碎，拌麵粉 1 分鐘|Soften diced onion, carrot in butter; stir flour 1 min|Tumis bawang, wortel mentega; tepung 1 menit|Palambutin sibuyas, karot sa mantikilya; harina 1 minuto|無粉粒|Smooth paste|Tanpa gumpalan|Walang buo-buo',
    'simmer med 12|加雞湯牛奶西蘭花小朵，煮 12 分鐘|Add stock, milk, small broccoli florets; simmer 12 min|Tambah kaldu, susu, brokoli; masak 12 menit|Idagdag sabaw, gatas, broccoli; 12 minuto|西蘭花軟身|Broccoli tender|Brokoli empuk|Malambot ang broccoli',
    'mix low 2|離火分次拌入車打芝士至順滑|Off heat, stir cheddar in batches until velvety|Matikan api, aduk cheddar bertahap hingga lembut|Patayin, ihalo ang cheddar hanggang makinis|芝士全溶濃滑|Smooth glossy soup|Halus mengilap|Makinis at malapot',
  ]);

r('tomato-basil-cream-soup', 'soup', 0, 20, 'yue_soup',
  '美式番茄羅勒濃湯|Creamy Tomato Basil Soup|Sup Krim Tomat Basil|Creamy Tomato Basil Soup',
  '酸甜奶滑，配多士一流|Velvety tangy soup with toast|Sup tomat krim segar dengan roti|Malapot na sabaw, bagay sa tinapay',
  'canned_tomato:1 onion:0.5 garlic:3 butter:20 cream:80 chicken_stock:300 basil:6 sugar:1 salt:0.5',
  [
    'stirfry med 4|牛油炒軟洋蔥蒜|Soften onion and garlic in butter|Tumis bawang bombay dan putih dengan mentega|Palambutin sibuyas at bawang sa mantikilya|洋蔥透明|Onion translucent|Bawang bening|Naaaninag ang sibuyas',
    'simmer med 10|加番茄雞湯糖煮 10 分鐘，壓碎番茄|Add tomatoes, stock, sugar 10 min; crush tomatoes|Tambah tomat, kaldu, gula 10 menit; haluskan|Idagdag kamatis, sabaw, asukal 10 minuto; durugin|湯濃色紅|Thick rich red|Merah kental|Malapot at pula',
    'mix low 2|轉細火拌忌廉、羅勒及鹽|On low, swirl in cream, basil, salt|Api kecil, aduk krim, basil, garam|Sa mahina, ihalo ang cream, basil, asin|奶滑酸甜|Velvety tangy|Lembut segar|Makinis at maasim-matamis',
  ]);

export const recipes = r.list;
