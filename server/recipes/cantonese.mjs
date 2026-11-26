// 廣東菜 — Cantonese / Hong Kong home cooking (amounts for 2 servings)
import { maker } from './define.mjs';

const r = maker('yue');

r('ginger-scallion-fish', 'main:fish', 0, 20, 'b',
  '薑蔥蒸魚柳|Ginger-Scallion Steamed Fish|Ikan Kukus Jahe Daun Bawang|Isdang Steamed sa Luya',
  '嫩滑清蒸，熱油淋香|Silky steamed fish, sizzling oil|Ikan kukus lembut, siram minyak panas|Malambot na isda, mainit na mantika',
  'fish_fillet:300 ginger:4 spring_onion:2 soy_sauce:2 sugar:1 oil:2',
  [
    'cut off 3|魚柳印乾；薑、蔥切幼絲|Pat fish dry; shred ginger and scallion finely|Keringkan ikan; iris tipis jahe dan daun bawang|Patuyuin ang isda; hiwain nang manipis ang luya at sibuyas|表面乾爽|Surface dry|Permukaan kering|Tuyo ang ibabaw',
    'steam high 8|水滾放魚，加蓋大火蒸 8 分鐘|Steam over boiling water, covered, 8 min|Kukus di air mendidih, tertutup, 8 menit|I-steam sa kumukulong tubig, may takip, 8 minuto|魚肉全白易散|Opaque, flakes easily|Putih, mudah terpisah|Puti at madaling mahimay',
    'glaze high 2|倒走魚水，鋪薑蔥淋滾油及豉油糖|Drain liquid; top shreds, pour hot oil, then sweet soy|Buang air; taburi irisan, siram minyak panas, lalu kecap|Itapon ang katas; lagyan ng hiwa, mainit na mantika, saka toyo|吱吱作響|Loud sizzle|Berdesis keras|Malakas na sagitsit',
  ]);

r('tomato-beef', 'main:beef', 0, 20, 'a',
  '番茄炒牛肉|Tomato Beef Stir-Fry|Tumis Sapi Tomat|Ginisang Baka sa Kamatis',
  '酸甜送飯，十分鐘上碟|Sweet-tangy, done in minutes|Asam manis, cepat matang|Matamis-maasim, mabilis lutuin',
  'beef_slice:220 tomato:3 onion:0.5 soy_sauce:1 cornstarch:2 sugar:2 ketchup:1 oil:2',
  [
    'cut off 8|牛肉逆紋切薄片，加豉油生粉醃 5 分鐘|Slice beef thinly against grain; marinate with soy, cornstarch 5 min|Iris tipis sapi melawan serat; marinasi kecap dan maizena 5 menit|Hiwain nang manipis ang baka; ibabad sa toyo at gawgaw 5 minuto|片片薄身|Thin even slices|Irisan tipis rata|Manipis at pantay',
    'sear high 2|大火炒牛肉至七成熟，盛起|Sear beef on high until 70% cooked; set aside|Tumis sapi api besar hingga 70% matang; angkat|Igisa ang baka sa malakas na apoy hanggang 70% luto; hanguin|仍帶微粉紅|Still slightly pink|Masih agak merah muda|Medyo rosas pa',
    'stirfry med 6|炒番茄洋蔥出汁，加糖茄汁，回鑊牛肉|Cook tomato, onion until saucy; add sugar, ketchup, return beef|Masak tomat dan bawang hingga berkuah; tambah gula, saus, sapi|Lutuin ang kamatis at sibuyas; lagyan ng asukal, ketchup, at baka|汁濃掛身|Sauce coats beef|Saus melapisi daging|Nakabalot ang sarsa',
  ]);

r('sweet-sour-pork', 'main:pork', 0, 35, 'a',
  '咕嚕肉|Sweet and Sour Pork|Babi Asam Manis|Sweet and Sour na Baboy',
  '外脆內嫩，酸甜開胃|Crisp outside, tangy glaze|Renyah di luar, saus asam manis|Malutong, matamis-maasim na sarsa',
  'pork_collar:250 egg:1 cornstarch:6 pineapple:120 bell_pepper:1 onion:0.5 ketchup:3 rice_vinegar:2 sugar:3 oil:6',
  [
    'cut off 12|豬肉切 2 厘米粒，拌蛋液，撲生粉|Cut pork 2 cm cubes; coat in egg, then cornstarch|Potong babi dadu 2 cm; lumuri telur lalu maizena|Hiwain ang baboy nang 2 cm; balutin sa itlog at gawgaw|粉身均勻|Evenly coated|Terbalut rata|Pantay ang balot',
    'fry medHigh 8|半煎炸至金黃，翻面再炸 2 分鐘|Shallow-fry until golden; flip, fry 2 more min|Goreng hingga keemasan; balik, goreng 2 menit lagi|Iprito hanggang ginintuan; baligtarin, 2 minuto pa|金黃香脆|Golden and crisp|Keemasan dan renyah|Ginintuan at malutong',
    'glaze med 4|煮茄汁醋糖至稠，下菠蘿椒件及肉兜勻|Simmer ketchup, vinegar, sugar till thick; toss in pineapple, pepper, pork|Masak saus, cuka, gula hingga kental; aduk nanas, paprika, babi|Palaputin ang ketchup, suka, asukal; ihalo ang pinya, sili, baboy|汁亮掛身|Glossy coated|Mengilap terbalut saus|Makintab ang balot',
  ]);

r('black-bean-clams', 'main:seafood', 1, 20, 'a',
  '豉椒炒蜆|Black Bean Chili Clams|Kerang Tumis Tausi Pedas|Ginisang Tulya sa Tausi',
  '鑊氣十足，惹味辣香|Wok-fired, savory and spicy|Harum wajan, gurih pedas|Malinamnam at maanghang',
  'clam:600 black_bean:1 red_chili:2 bell_pepper:1 garlic:3 ginger:3 oyster_sauce:1 shaoxing_wine:1 cornstarch:1 oil:2',
  [
    'cut off 6|蜆浸鹽水吐沙；豆豉蒜椒剁碎|Soak clams in salt water; mince black beans, garlic, chili|Rendam kerang air garam; cincang tausi, bawang, cabai|Ibabad ang tulya sa tubig-alat; tadtarin ang tausi, bawang, sili|蜆殼閉合|Shells closed|Cangkang tertutup|Sarado ang kabibe',
    'stirfry high 2|大火爆香豆豉蒜椒薑片|Fry black beans, garlic, chili, ginger on high|Tumis tausi, bawang, cabai, jahe api besar|Igisa ang tausi, bawang, sili, luya sa malakas na apoy|香氣撲鼻|Very fragrant|Sangat harum|Napakabango',
    'stirfry high 5|下蜆灒酒，加蓋 3 分鐘，蠔油芡收汁|Add clams, splash wine; cover 3 min; thicken with oyster sauce|Masukkan kerang dan arak; tutup 3 menit; kentalkan saus tiram|Ilagay ang tulya at alak; takpan 3 minuto; palaputin sa oyster sauce|全部開口|All shells open|Semua cangkang terbuka|Bukas lahat',
  ]);

r('shrimp-scrambled-egg', 'main:seafood', 0, 15, 'b',
  '滑蛋蝦仁|Silky Egg with Shrimp|Telur Orak Udang Lembut|Malambot na Itlog at Hipon',
  '蛋滑蝦爽，快手家常|Silky eggs, snappy shrimp|Telur lembut, udang kenyal|Malambot na itlog, malutong na hipon',
  'shrimp:150 egg:4 spring_onion:1 salt:0.5 cornstarch:1 sesame_oil:1 oil:2',
  [
    'cut off 4|蝦仁印乾，加鹽生粉拌勻；蛋打散|Pat shrimp dry, toss with salt, cornstarch; beat eggs|Keringkan udang, aduk garam dan maizena; kocok telur|Patuyuin ang hipon, ihalo sa asin at gawgaw; batihin ang itlog|蛋液起泡|Eggs frothy|Telur berbusa|Bumula ang itlog',
    'sear medHigh 2|蝦仁炒至轉紅，倒入蛋液|Cook shrimp until pink; pour in eggs|Masak udang hingga merah muda; tuang telur|Lutuin ang hipon hanggang rosas; ibuhos ang itlog|蝦身轉紅|Shrimp turn pink|Udang memerah|Namumula ang hipon',
    'stirfry low 2|細火由外向內推，七成熟即熄火|Push gently on low; turn off at 70% set|Dorong pelan api kecil; matikan saat 70% matang|Itulak nang dahan-dahan sa mahinang apoy; patayin sa 70% luto|蛋仍濕滑|Still glossy, soft|Masih lembut mengilap|Malambot at makintab pa',
  ]);

r('steamed-egg', 'main:egg_tofu', 0, 15, 'b',
  '蒸水蛋|Steamed Silky Egg|Telur Kukus Lembut|Steamed na Itlog',
  '滑如豆腐，零失敗|Smooth as tofu, foolproof|Halus seperti tahu|Kasing-kinis ng tofu',
  'egg:3 water:270 salt:0.5 soy_sauce:1 sesame_oil:1 spring_onion:1',
  [
    'mix off 3|蛋加 1.5 倍暖水及鹽打勻，隔篩|Beat eggs with 1.5x warm water and salt; strain|Kocok telur dengan 1,5x air hangat dan garam; saring|Batihin ang itlog sa 1.5x maligamgam na tubig at asin; salain|無氣泡|No bubbles|Tanpa gelembung|Walang bula',
    'steam medLow 10|蓋碟，中細火蒸 10 分鐘|Cover with a plate; steam on medium-low 10 min|Tutup piring; kukus api sedang-kecil 10 menit|Takpan ng plato; i-steam sa katamtaman-mahina 10 minuto|搖動凝固|Set when shaken|Padat saat digoyang|Buo kapag inalog',
    'plate off 1|淋豉油麻油，撒蔥花|Drizzle soy and sesame oil; add scallion|Siram kecap dan minyak wijen; taburi daun bawang|Buhusan ng toyo at sesame oil; lagyan ng sibuyas|表面如鏡|Mirror-smooth top|Permukaan mulus|Makinis ang ibabaw',
  ]);

r('salt-pepper-tofu', 'main:egg_tofu', 1, 20, 'a',
  '椒鹽豆腐|Salt and Pepper Tofu|Tahu Garam Lada|Tokwa sa Asin at Paminta',
  '外脆內滑，蒜椒香辣|Crisp tofu, garlicky chili|Tahu renyah, bawang cabai|Malutong na tokwa, bawang at sili',
  'tofu:400 cornstarch:4 garlic:4 red_chili:2 spring_onion:2 salt:1 white_pepper:1 oil:6',
  [
    'cut off 5|豆腐切 3 厘米件，印乾撲生粉|Cut tofu 3 cm cubes; pat dry, dust cornstarch|Potong tahu 3 cm; keringkan, balur maizena|Hiwain ang tokwa nang 3 cm; patuyuin, balutin ng gawgaw|粉薄均勻|Thin even dusting|Balutan tipis rata|Manipis na balot',
    'fry medHigh 8|半煎炸每面 2 分鐘至金黃|Shallow-fry each side 2 min until golden|Goreng tiap sisi 2 menit hingga keemasan|Iprito ang bawat gilid 2 minuto hanggang ginintuan|硬脆金黃|Golden, crisp shell|Keemasan, kulit renyah|Ginintuan at malutong',
    'stirfry high 2|爆香蒜椒蔥，回鑊豆腐撒椒鹽|Fry garlic, chili, scallion; toss tofu with salt, pepper|Tumis bawang, cabai, daun bawang; aduk tahu dengan garam lada|Igisa ang bawang, sili, sibuyas; ihalo ang tokwa sa asin at paminta|蒜粒金黃|Garlic golden|Bawang keemasan|Ginintuan ang bawang',
  ]);

r('soy-chicken-wings', 'main:chicken', 0, 30, 'a',
  '豉油雞翼|Soy Sauce Chicken Wings|Sayap Ayam Kecap|Pakpak ng Manok sa Toyo',
  '醬香甜潤，大人細路都愛|Sweet soy glaze everyone loves|Kecap manis disukai semua|Matamis na toyo, gusto ng lahat',
  'chicken_wing:8 soy_sauce:3 dark_soy:1 rock_sugar:20 ginger:3 spring_onion:2 shaoxing_wine:1 water:150 oil:1',
  [
    'sear med 6|雞翼印乾，煎至兩面金黃|Pat wings dry; pan-fry both sides golden|Keringkan sayap; goreng kedua sisi keemasan|Patuyuin ang pakpak; iprito ang dalawang gilid|皮脆金黃|Skin golden|Kulit keemasan|Ginintuan ang balat',
    'simmer medLow 15|加薑蔥、豉油、冰糖、水，加蓋燜 15 分鐘|Add ginger, scallion, soys, rock sugar, water; cover 15 min|Tambah jahe, daun bawang, kecap, gula batu, air; tutup 15 menit|Ilagay ang luya, sibuyas, toyo, asukal, tubig; takpan 15 minuto|骨肉易分|Meat pulls from bone|Daging lepas tulang|Humihiwalay sa buto',
    'glaze high 3|開蓋大火收汁至濃稠|Uncover; reduce on high until syrupy|Buka tutup; kentalkan api besar|Alisin ang takip; palaputin sa malakas na apoy|汁稠發亮|Thick, glossy glaze|Saus kental mengilap|Malapot at makintab',
  ]);

r('braised-brisket', 'main:beef', 0, 110, 'a',
  '柱侯炆牛腩|Chu Hou Braised Beef Brisket|Sandung Lamur Ungkep Chu Hou|Nilagang Punta y Pecho sa Chu Hou',
  '腍滑入味，週末慢煮|Melt-tender weekend braise|Ungkep empuk akhir pekan|Malambot na nilaga sa weekend',
  'beef_brisket:500 white_radish:400 chu_hou:2 ginger:4 garlic:3 star_anise:2 rock_sugar:15 shaoxing_wine:2 water:800 oil:1',
  [
    'boil high 10|牛腩切 4 厘米件，冷水飛水 5 分鐘|Cut brisket 4 cm; blanch from cold water 5 min|Potong 4 cm; rebus dari air dingin 5 menit|Hiwain nang 4 cm; pakuluan mula sa malamig na tubig 5 minuto|血水去清|Scum removed|Buih kotor hilang|Wala nang bula',
    'stirfry med 5|爆香薑蒜柱侯醬，下牛腩灒酒|Fry ginger, garlic, chu hou paste; add brisket, splash wine|Tumis jahe, bawang, pasta chu hou; masukkan daging, arak|Igisa ang luya, bawang, chu hou; ilagay ang baka at alak|醬香四溢|Paste fragrant|Pasta harum|Mabango ang paste',
    'simmer low 80|加水八角冰糖，細火燜 60 分鐘，下蘿蔔再 20 分鐘|Add water, anise, sugar; simmer 60 min; add radish, 20 more|Tambah air, bunga lawang, gula; ungkep 60 menit; lobak 20 menit|Lagyan ng tubig, anis, asukal; 60 minuto; labanos 20 minuto pa|筷子輕易穿透|Chopstick slides through|Sumpit mudah tembus|Tumatagos ang chopstick',
  ]);

r('steamed-pork-patty', 'main:pork', 0, 25, 'b',
  '梅菜蒸肉餅|Steamed Pork Patty with Mui Choi|Babi Cincang Kukus Sayur Asin|Steamed na Giniling na Baboy',
  '鹹香嫩滑，送飯一流|Savory, juicy, perfect with rice|Gurih juicy, cocok dengan nasi|Malasa at makatas, bagay sa kanin',
  'pork_mince:250 pickled_mustard:40 soy_sauce:1 cornstarch:1 sugar:1 water:30 white_pepper:1',
  [
    'cut off 6|梅菜浸 5 分鐘，洗淨切碎|Soak mui choi 5 min; rinse, chop finely|Rendam sayur asin 5 menit; bilas, cincang halus|Ibabad ang mui choi 5 minuto; banlawan, tadtarin|無沙粒|Grit-free|Bebas pasir|Walang buhangin',
    'mix off 4|肉碎加調味及水，順向攪至起膠，拌梅菜|Mix pork, seasoning, water one way until sticky; fold in mui choi|Aduk babi, bumbu, air searah hingga lengket; campur sayur asin|Haluin ang baboy, timpla, tubig hanggang malagkit; ihalo ang mui choi|肉漿黏手|Paste sticky|Adonan lengket|Malagkit na ang giniling',
    'steam high 12|壓平 2 厘米厚，大火蒸 12 分鐘|Flatten 2 cm thick; steam on high 12 min|Ratakan 2 cm; kukus api besar 12 menit|Ipitpit nang 2 cm; i-steam sa malakas na apoy 12 minuto|肉汁清澈|Juices run clear|Kaldu bening|Malinaw ang katas',
  ]);

r('oyster-choy-sum', 'veg', 0, 10, '',
  '蠔油菜心|Choy Sum with Oyster Sauce|Caisim Saus Tiram|Choy Sum sa Oyster Sauce',
  '翠綠爽脆，五分鐘|Bright, crisp, five minutes|Hijau renyah, lima menit|Matingkad at malutong, limang minuto',
  'choy_sum:350 oyster_sauce:1.5 garlic:2 oil:2 salt:0.5 sugar:0.5',
  [
    'cut off 3|菜心洗淨，切去老莖|Wash choy sum; trim tough stems|Cuci caisim; buang batang keras|Hugasan ang choy sum; tanggalin ang matigas na tangkay|莖身爽嫩|Crisp stems|Batang renyah|Malutong ang tangkay',
    'boil high 2|滾水加鹽油，灼 90 秒撈起|Blanch in salted, oiled boiling water 90 sec|Rebus di air mendidih bergaram berminyak 90 detik|Pakuluan sa tubig na may asin at mantika, 90 segundo|顏色轉翠綠|Turns vivid green|Hijau cerah|Matingkad na berde',
    'glaze med 2|爆香蒜蓉，加蠔油糖淋面|Fry garlic; add oyster sauce and sugar; pour over|Tumis bawang; tambah saus tiram dan gula; siramkan|Igisa ang bawang; idagdag ang oyster sauce at asukal; ibuhos|汁亮蒜香|Glossy, garlicky|Mengilap, harum bawang|Makintab at mabawang',
  ]);

r('fish-fragrant-eggplant', 'veg', 1, 20, '',
  '魚香茄子|Fish-Fragrant Spicy Eggplant|Terong Pedas Saus Ikan Harum|Maanghang na Talong',
  '軟腍惹味，辣中帶甜|Silky, spicy-sweet garlic sauce|Lembut, saus pedas manis|Malambot, maanghang-matamis',
  'eggplant:350 pork_mince:80 doubanjiang:1 garlic:3 ginger:2 black_vinegar:1 sugar:1 cornstarch:1 water:80 oil:4',
  [
    'cut off 4|茄子切 8 厘米條，浸鹽水 3 分鐘|Cut eggplant 8 cm batons; soak in salt water 3 min|Potong terong 8 cm; rendam air garam 3 menit|Hiwain ang talong nang 8 cm; ibabad sa tubig-alat 3 minuto|唔易變黑|Stays pale|Tidak menghitam|Hindi nangingitim',
    'fry medHigh 6|印乾，中大火煎至軟身盛起|Pat dry; pan-fry medium-high until soft; remove|Keringkan; goreng api sedang-besar hingga lembut; angkat|Patuyuin; iprito hanggang lumambot; hanguin|一夾就軟|Soft when pinched|Lembut saat dijepit|Malambot kapag kinurot',
    'glaze med 4|炒香肉碎豆瓣薑蒜，加醋糖水，回茄子埋芡|Fry pork, bean paste, ginger, garlic; add vinegar, sugar, water, eggplant; thicken|Tumis babi, pasta, jahe, bawang; tambah cuka, gula, air, terong; kentalkan|Igisa ang baboy, paste, luya, bawang; idagdag suka, asukal, tubig, talong|汁紅亮稠|Red, glossy sauce|Saus merah mengilap|Pula at makintab',
  ]);

r('garlic-broccoli', 'veg', 0, 12, '',
  '蒜蓉炒西蘭花|Garlic Stir-Fried Broccoli|Tumis Brokoli Bawang Putih|Ginisang Broccoli sa Bawang',
  '蒜香爽脆，簡單健康|Garlicky, crisp, healthy|Harum bawang, renyah, sehat|Mabawang, malutong, masustansya',
  'broccoli:300 garlic:4 salt:0.5 chicken_powder:0.5 water:50 oil:2',
  [
    'cut off 4|西蘭花切小朵，莖去皮切片|Cut broccoli into small florets; peel and slice stem|Potong brokoli kecil; kupas dan iris batang|Hiwain nang maliit ang broccoli; balatan at hiwain ang tangkay|大小一致|Even sizes|Ukuran seragam|Pare-pareho ang laki',
    'boil high 2|滾水灼 1 分鐘，過冷河|Blanch 1 min; refresh in cold water|Rebus 1 menit; bilas air dingin|Pakuluan 1 minuto; banlawan sa malamig na tubig|翠綠|Bright green|Hijau cerah|Matingkad na berde',
    'stirfry high 3|爆香蒜蓉，下西蘭花加水鹽炒 2 分鐘|Fry garlic; add broccoli, water, salt; stir-fry 2 min|Tumis bawang; masukkan brokoli, air, garam; tumis 2 menit|Igisa ang bawang; ilagay ang broccoli, tubig, asin; 2 minuto|爽脆入味|Crisp, seasoned|Renyah berbumbu|Malutong at malasa',
  ]);

r('tomato-potato-soup', 'soup', 0, 30, '',
  '番茄薯仔湯|Tomato Potato Soup|Sup Tomat Kentang|Sabaw ng Kamatis at Patatas',
  '酸甜清潤，快手家常|Sweet-tangy everyday soup|Sup asam manis harian|Matamis-maasim na sabaw',
  'tomato:3 potato:2 carrot:1 onion:0.5 lean_pork:150 water:1000 salt:1 oil:1',
  [
    'cut off 6|番茄、薯仔、紅蘿蔔切 3 厘米塊|Cut tomato, potato, carrot into 3 cm chunks|Potong tomat, kentang, wortel 3 cm|Hiwain ang kamatis, patatas, karot nang 3 cm|大小均勻|Even chunks|Potongan rata|Pantay ang hiwa',
    'stirfry med 3|炒軟番茄洋蔥至出汁|Sauté tomato and onion until juicy|Tumis tomat dan bawang hingga berair|Igisa ang kamatis at sibuyas hanggang lumabas ang katas|番茄出紅汁|Tomatoes release juice|Tomat keluar sari|Lumabas ang katas',
    'simmer med 20|加水及其餘材料，中火滾 20 分鐘，下鹽|Add water and rest; simmer 20 min; salt to taste|Tambah air dan sisanya; didihkan 20 menit; beri garam|Idagdag ang tubig at iba pa; 20 minuto; asinan|薯仔軟身|Potato tender|Kentang empuk|Malambot ang patatas',
  ]);

r('corn-carrot-pork-soup', 'soup', 0, 120, '',
  '粟米紅蘿蔔豬骨湯|Corn Carrot Pork Bone Soup|Sup Tulang Babi Jagung Wortel|Sabaw ng Buto ng Baboy, Mais at Karot',
  '清甜老火湯|Sweet slow-simmered broth|Kaldu manis dimasak lama|Matamis na sabaw na matagal niluto',
  'pork_bone:500 corn:2 carrot:2 red_dates:4 dried_tangerine:1 water:2000 salt:1',
  [
    'boil high 10|豬骨冷水落鍋，滾 5 分鐘飛水沖淨|Blanch bones from cold water 5 min; rinse|Rebus tulang dari air dingin 5 menit; bilas|Pakuluan ang buto mula sa malamig 5 minuto; banlawan|無血沫|No scum|Tanpa buih|Walang bula',
    'cut off 5|粟米切段，紅蘿蔔切滾刀塊|Cut corn into rounds; carrot into wedges|Potong jagung bulat; wortel serong|Hiwain ang mais nang pabilog; karot nang pahilis|件頭粗身|Chunky pieces|Potongan besar|Malalaking hiwa',
    'simmer low 100|水滾全部落，大火 10 分鐘轉細火 90 分鐘|Add all to boiling water; 10 min high, 90 min low|Masukkan semua ke air mendidih; 10 menit besar, 90 menit kecil|Ilagay lahat sa kumukulo; 10 minuto malakas, 90 minuto mahina|湯色金黃清甜|Golden, sweet broth|Kaldu keemasan manis|Ginintuan at matamis',
  ]);

r('hot-sour-soup', 'soup', 1, 20, '',
  '酸辣湯|Hot and Sour Soup|Sup Asam Pedas|Maasim-Maanghang na Sabaw',
  '酸辣開胃，暖胃快湯|Tangy, peppery, warming|Asam pedas menghangatkan|Maasim, maanghang, nakakainit',
  'silken_tofu:200 egg:1 wood_ear:10 lean_pork:80 black_vinegar:2 white_pepper:1 chili_oil:1 soy_sauce:1 cornstarch:2 water:900',
  [
    'cut off 5|豆腐、雲耳、瘦肉切幼絲|Cut tofu, wood ear, pork into thin strips|Iris tipis tahu, jamur kuping, babi|Hiwain nang manipis ang tofu, tenga ng daga, baboy|絲條幼細|Fine strips|Irisan halus|Pinong hiwa',
    'simmer med 8|水滾下肉絲雲耳豆腐，滾 5 分鐘|Boil water; add pork, wood ear, tofu; simmer 5 min|Didihkan air; masukkan babi, jamur, tahu; 5 menit|Pakuluan; ilagay ang baboy, tenga ng daga, tofu; 5 minuto|肉絲轉白|Pork turns white|Babi memutih|Pumuti ang baboy',
    'mix low 3|埋薄芡，淋蛋花，熄火下醋胡椒辣油|Thicken lightly; drizzle egg; off heat add vinegar, pepper, chili oil|Kentalkan; tuang telur; matikan, tambah cuka, merica, minyak cabai|Palaputin; ibuhos ang itlog; patayin, lagyan ng suka, paminta, chili oil|蛋花成絲|Egg forms ribbons|Telur jadi serat|Naging hibla ang itlog',
  ]);

r('garlic-steamed-prawns', 'main:seafood', 0, 18, 'b',
  '蒜蓉粉絲蒸大蝦|Garlic Steamed Prawns|Udang Kukus Bawang Putih|Steamed na Sugpo sa Bawang',
  '蒜香濃郁，宴客快手|Garlicky prawns, quick showstopper|Udang bawang gurih, cepat|Mabawang na sugpo, mabilis lutuin',
  'prawn:8 garlic:6 soy_sauce:2 sugar:1 oil:2 spring_onion:2',
  [
    'cut off 5|大蝦開背去腸印乾；蒜切幼蓉|Butterfly prawns, devein; mince garlic finely|Belah punggung udang; cincang halus bawang|Hatiin ang likod ng hipon; tadtarin ang bawang|蝦背平展|Prawns lie flat|Udang rata|Nakalatag ang hipon',
    'stirfry medLow 2|油細火炒半份蒜蓉至微金，拌生蒜豉油糖|Fry half garlic pale gold; mix with raw garlic, soy, sugar|Tumis separuh bawang; campur bawang mentah, kecap, gula|Igisa ang kalahating bawang; ihalo sa hilaw, toyo, asukal|金銀蒜香|Fragrant gold-raw mix|Harum bawang campur|Mabangong bawang',
    'steam high 6|蒜蓉鋪蝦面，水滾大火蒸 6 分鐘，撒蔥花|Spoon garlic on prawns; steam high 6 min; top scallion|Taruh bawang di udang; kukus 6 menit; taburi daun bawang|Ilagay ang bawang sa hipon; i-steam 6 minuto; sibuyas|蝦紅彈牙|Prawns red, bouncy|Udang merah kenyal|Pula at malutong',
  ]);

r('sweet-corn-pork', 'main:pork', 0, 18, 'a',
  '粟米肉粒|Sweet Corn Pork Cubes|Tumis Babi Jagung Manis|Baboy na may Mais',
  '茶餐廳經典，撈飯一流|HK diner classic over rice|Klasik HK untuk nasi|Klasikong ulam sa kanin',
  'pork_collar:220 corn:1.5 egg:1 cornstarch:2 salt:0.5 sugar:1 water:120 oil:2',
  [
    'cut off 4|豬肉切 1 厘米粒，加鹽生粉拌勻；粟米起粒|Dice pork 1 cm, toss salt, cornstarch; strip corn|Potong babi 1 cm, bumbui; pipil jagung|Hiwain ang baboy 1 cm, timplahan; kayurin ang mais|粒粒均勻|Even dice|Dadu rata|Pantay ang hiwa',
    'sear medHigh 4|中大火炒肉粒至轉白熟透|Stir-fry pork until white and cooked|Tumis babi hingga putih matang|Igisa ang baboy hanggang pumuti|肉粒彈嫩|Pork tender white|Babi putih empuk|Malambot ang baboy',
    'simmer med 4|加粟米水糖滾 3 分鐘，埋芡淋蛋花|Add corn, water, sugar 3 min; thicken, drizzle egg|Tambah jagung, air, gula 3 menit; kentalkan, tuang telur|Idagdag mais, tubig, asukal 3 minuto; palaputin, itlog|汁黃濃滑|Silky golden sauce|Saus kuning lembut|Malapot at ginintuan',
  ]);

r('potato-braised-chicken', 'main:chicken', 0, 32, 'a',
  '薯仔炆雞球|Potato Braised Chicken|Ayam Ungkep Kentang|Nilagang Manok at Patatas',
  '薯仔吸汁，家常送飯|Tender potatoes soak rich gravy|Kentang empuk meresap saus|Malambot na patatas, malasa',
  'chicken_thigh:300 potato:2 onion:0.5 ginger:3 oyster_sauce:2 soy_sauce:1 sugar:1 water:220 oil:1',
  [
    'cut off 5|雞切 3 厘米件；薯仔去皮切滾刀塊|Cut chicken 3 cm; peel and chunk potatoes|Potong ayam 3 cm; potong kentang|Hiwain ang manok 3 cm; hiwain ang patatas|大小相若|Similar chunks|Potongan serupa|Magkakasinlaki',
    'sear medHigh 6|爆香薑洋蔥，煎雞至微金，加蠔油豉油糖|Fry ginger, onion; brown chicken; add oyster, soy, sugar|Tumis jahe, bawang; goreng ayam; tambah saus tiram, kecap|Igisa luya, sibuyas; iprito manok; oyster sauce, toyo|香氣撲鼻|Fragrant glaze|Harum saus|Mabangong sarsa',
    'simmer medLow 18|下薯仔加水，加蓋中細火燜 18 分鐘收汁|Add potato, water; cover, simmer 18 min until thick|Tambah kentang, air; tutup 18 menit hingga kental|Idagdag patatas, tubig; takpan 18 minuto|薯軟筷子穿透|Potatoes fork-soft|Kentang empuk|Malambot ang patatas',
  ]);

r('watercress-pork-soup', 'soup', 0, 50, '',
  '西洋菜紅蘿蔔湯|Watercress Carrot Pork Soup|Sup Selada Air Wortel Babi|Sabaw ng Watercress at Karot',
  '清熱潤喉，香港靚湯|Cooling, sweet HK home soup|Sup manis segar ala HK|Matamis at nakakapreskong sabaw',
  'watercress:300 lean_pork:200 carrot:1 red_dates:4 ginger:3 water:1400 salt:1',
  [
    'boil high 6|瘦肉切大塊飛水 3 分鐘；西洋菜洗淨|Blanch pork chunks 3 min; wash watercress|Rebus babi 3 menit; cuci selada air|Pakuluan ang baboy 3 minuto; hugasan ang watercress|無血沫|Scum removed|Buih hilang|Malinis ang baboy',
    'simmer med 10|水大滾先下西洋菜，免變苦|Add watercress only into rolling boil|Masukkan selada air saat mendidih keras|Ilagay lang kapag kumukulong-kumulo|菜色保持鮮綠|Stays fresh green|Tetap hijau segar|Matingkad na berde',
    'simmer low 32|加瘦肉紅蘿蔔紅棗薑，細火煲 32 分鐘下鹽|Add pork, carrot, dates, ginger; simmer 32 min; salt|Tambah babi, wortel, kurma, jahe; 32 menit; garam|Idagdag baboy, karot, dates, luya; 32 minuto; asin|湯清甜潤喉|Sweet clear broth|Kaldu manis jernih|Matamis at malinaw',
  ]);

export const recipes = r.list;
