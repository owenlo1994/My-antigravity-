// 日本菜 — Japanese home cooking (amounts for 2 servings)
import { maker } from './define.mjs';

const r = maker('jp');

r('teriyaki-chicken', 'main:chicken', 0, 25, 'a',
  '照燒雞扒|Teriyaki Chicken Thigh|Ayam Teriyaki|Teriyaki na Manok',
  '皮脆汁亮，甜鹹送飯|Crisp skin, glossy sweet glaze|Kulit renyah, saus manis mengilap|Malutong na balat, makintab na sarsa',
  'chicken_thigh:350 soy_sauce:2 mirin:2 sake:1 sugar:1 cabbage:100 sesame:1 oil:1',
  [
    'cut off 4|雞扒厚位別幾刀，印乾|Score thick parts of thigh; pat dry|Sayat bagian tebal paha; keringkan|Hiwaan ang makakapal na bahagi; patuyuin|厚薄一致|Even thickness|Ketebalan rata|Pantay ang kapal',
    'sear med 10|皮向下中火煎 7 分鐘，翻面 3 分鐘|Skin-down, medium heat 7 min; flip, 3 min|Kulit di bawah, api sedang 7 menit; balik, 3 menit|Balat sa ibaba, katamtamang apoy 7 minuto; baligtarin, 3 minuto|皮金黃脆|Skin golden, crisp|Kulit keemasan renyah|Ginintuan at malutong',
    'glaze med 3|抹走多餘油，加豉油味醂酒糖收汁|Wipe fat; add soy, mirin, sake, sugar; reduce|Lap minyak; tambah kecap, mirin, sake, gula; kentalkan|Punasan ang taba; idagdag toyo, mirin, sake, asukal; palaputin|汁稠發亮|Sticky, glossy|Kental mengilap|Malapot at makintab',
    'plate off 1|切條，伴椰菜絲撒芝麻|Slice; serve with shredded cabbage, sesame|Iris; sajikan dengan kol iris, wijen|Hiwain; ihain kasama ng repolyo at linga|切面多汁|Juicy inside|Bagian dalam juicy|Makatas sa loob',
  ]);

r('karaage', 'main:chicken', 0, 30, 'b',
  '唐揚炸雞|Japanese Karaage Fried Chicken|Ayam Goreng Karaage|Karaage na Pritong Manok',
  '薑蒜醃香，外脆多汁|Ginger-garlic, crunchy and juicy|Jahe bawang, renyah juicy|Luya-bawang, malutong at makatas',
  'chicken_thigh:350 soy_sauce:1.5 sake:1 ginger:3 garlic:2 cornstarch:5 lemon:0.5 oil:8',
  [
    'mix off 15|雞切 4 厘米件，加豉油酒薑蒜蓉醃 10 分鐘|Cut chicken 4 cm; marinate soy, sake, grated ginger, garlic 10 min|Potong ayam 4 cm; marinasi kecap, sake, jahe, bawang 10 menit|Hiwain ang manok 4 cm; ibabad sa toyo, sake, luya, bawang 10 minuto|入味上色|Evenly coated|Bumbu merata|Pantay ang timpla',
    'fry med 5|撲生粉，170°C 炸 4 分鐘撈起|Dredge in cornstarch; fry at 170°C 4 min; drain|Balur maizena; goreng 170°C 4 menit; tiriskan|Balutin ng gawgaw; iprito sa 170°C 4 minuto; patuluin|淺金色|Pale golden|Keemasan pucat|Mapusyaw na ginto',
    'fry high 2|升溫 190°C 翻炸 1 分鐘|Refry at 190°C for 1 min|Goreng ulang 190°C 1 menit|Iprito muli sa 190°C nang 1 minuto|深金香脆|Deep golden, crunchy|Keemasan tua, renyah|Malalim na ginto, malutong',
  ]);

r('ginger-pork', 'main:pork', 0, 20, 'a',
  '生薑燒豬肉|Ginger Pork (Shogayaki)|Babi Jahe Shogayaki|Shogayaki na Baboy sa Luya',
  '薑香濃郁，十五分鐘|Bold ginger glaze in 15 min|Saus jahe kuat, 15 menit|Malasang luya, 15 minuto',
  'pork_collar:300 onion:0.5 ginger:4 soy_sauce:2 mirin:2 sake:1 sugar:1 cabbage:100 oil:1',
  [
    'cut off 5|豬肉切 3 毫米片；洋蔥切絲；薑磨蓉|Slice pork 3 mm; slice onion; grate ginger|Iris babi 3 mm; iris bawang bombay; parut jahe|Hiwain ang baboy 3 mm; hiwain ang sibuyas; kadkarin ang luya|薄片均勻|Even thin slices|Irisan tipis rata|Manipis at pantay',
    'sear high 4|大火煎豬肉至兩面變色|Sear pork on high until both sides brown|Masak babi api besar hingga kedua sisi cokelat|Iprito ang baboy hanggang kayumanggi ang dalawang gilid|兩面焦香|Browned both sides|Kedua sisi kecokelatan|Kayumanggi ang dalawang gilid',
    'glaze med 3|下洋蔥及薑汁醬料，兜炒收汁|Add onion and ginger sauce; toss until reduced|Masukkan bawang dan saus jahe; aduk hingga menyusut|Ilagay ang sibuyas at sarsang luya; haluin hanggang lumapot|肉片掛汁|Pork well glazed|Babi terbalut saus|Nakabalot ang sarsa',
  ]);

r('miso-mackerel', 'main:fish', 0, 25, 'a',
  '味噌煮鯖魚|Miso-Simmered Mackerel|Ikan Kembung Masak Miso|Alumahan na Niluto sa Miso',
  '濃郁味噌，魚香無腥|Rich miso, no fishiness|Miso gurih, tanpa amis|Malinamnam na miso, walang lansa',
  'mackerel:300 miso:2 sake:3 mirin:1 sugar:2 ginger:4 water:150',
  [
    'boil high 2|魚切件，皮別十字，淋熱水去腥|Cut fish; score skin; pour hot water over|Potong ikan; sayat kulit; siram air panas|Hiwain ang isda; hiwaan ang balat; buhusan ng mainit na tubig|魚皮收緊|Skin tightens|Kulit mengencang|Humigpit ang balat',
    'simmer med 3|煲水、酒、糖、薑片至滾|Bring water, sake, sugar, ginger to boil|Didihkan air, sake, gula, jahe|Pakuluan ang tubig, sake, asukal, luya|汁滾起泡|Liquid bubbling|Kuah mendidih|Kumukulo ang sabaw',
    'simmer medLow 12|魚皮向上落鍋，蓋紙蓋煮 8 分鐘，溶入味噌再 4 分鐘|Add fish skin-up; drop-lid 8 min; stir in miso, 4 more|Masukkan ikan; tutup kertas 8 menit; larutkan miso, 4 menit|Ilagay ang isda; takpan 8 minuto; tunawin ang miso, 4 minuto pa|汁濃掛魚|Sauce coats fish|Saus melapisi ikan|Nakabalot ang sarsa',
  ]);

r('spicy-miso-beef', 'main:beef', 1, 20, 'a',
  '辛口味噌炒牛肉|Spicy Miso Beef Stir-Fry|Tumis Sapi Miso Pedas|Maanghang na Baka sa Miso',
  '甜辣味噌，配飯一流|Sweet-hot miso over rice|Miso manis pedas untuk nasi|Matamis-maanghang na miso',
  'beef_slice:250 onion:0.5 bell_pepper:1 miso:1.5 mirin:1 sugar:1 chili_oil:1 togarashi:1 oil:1',
  [
    'cut off 5|牛肉切薄片；洋蔥椒切條；調好味噌醬|Slice beef thin; cut onion, pepper strips; mix miso sauce|Iris tipis sapi; potong bawang, paprika; campur saus miso|Hiwain ang baka; hiwain ang sibuyas, sili; ihalo ang miso|醬料拌勻|Sauce smooth|Saus tercampur|Makinis ang sarsa',
    'sear high 2|大火快炒牛肉至轉色，盛起|Stir-fry beef on high until colored; remove|Tumis sapi api besar hingga berubah warna; angkat|Igisa ang baka hanggang magbago ang kulay; hanguin|剛轉褐色|Just browned|Baru kecokelatan|Kakakayumanggi',
    'stirfry high 4|炒香洋蔥椒，回牛肉加醬，撒七味|Fry onion, pepper; return beef with sauce; sprinkle shichimi|Tumis bawang, paprika; masukkan sapi dan saus; taburi shichimi|Igisa ang sibuyas, sili; ibalik ang baka at sarsa; budburan ng shichimi|醬汁焦香|Sauce caramelized|Saus karamel|Nag-karamel ang sarsa',
  ]);

r('tamagoyaki', 'main:egg_tofu', 0, 15, 'b',
  '玉子燒|Tamagoyaki Rolled Omelette|Telur Gulung Tamagoyaki|Tamagoyaki na Rolyong Omelet',
  '層層嫩滑，微甜蛋香|Tender layers, lightly sweet|Lapisan lembut, sedikit manis|Malambot na patong, bahagyang matamis',
  'egg:4 dashi:0.5 water:60 sugar:2 soy_sauce:0.5 oil:1',
  [
    'mix off 3|蛋加湯包水糖豉油打勻|Beat eggs with dashi, water, sugar, soy|Kocok telur dengan dashi, air, gula, kecap|Batihin ang itlog sa dashi, tubig, asukal, toyo|蛋液順滑|Smooth mixture|Adonan halus|Makinis na halo',
    'fry medLow 8|薄油倒 1/4 蛋液，半凝時捲起，重複 4 次|Oil pan; pour 1/4 egg; roll when half-set; repeat 4x|Olesi minyak; tuang 1/4 telur; gulung setengah matang; ulangi 4x|Lagyan ng mantika; ibuhos 1/4; irolyo kapag kalahating luto; ulitin 4x|表面半凝|Top half-set|Permukaan setengah matang|Kalahating buo',
    'plate off 2|靜置 2 分鐘定型，切 2 厘米件|Rest 2 min to set; cut 2 cm pieces|Diamkan 2 menit; potong 2 cm|Ipahinga 2 minuto; hiwain nang 2 cm|切面層次清|Clean visible layers|Lapisan terlihat jelas|Kita ang mga patong',
  ]);

r('goma-ae-spinach', 'veg', 0, 10, '',
  '胡麻菠菜|Spinach Goma-ae|Bayam Saus Wijen|Spinach na may Linga',
  '芝麻香濃，清爽小菜|Nutty sesame, refreshing side|Wijen gurih, segar|Malinamnam na linga, sariwa',
  'spinach:300 sesame:3 soy_sauce:1 sugar:1 mirin:0.5 salt:0.5',
  [
    'boil high 2|滾鹽水灼菠菜 40 秒，過冰水|Blanch spinach in salted water 40 sec; ice bath|Rebus bayam air garam 40 detik; rendam air es|Pakuluan ang spinach 40 segundo; ilubog sa yelo|翠綠|Vivid green|Hijau cerah|Matingkad na berde',
    'cut off 3|揸乾水，切 4 厘米段|Squeeze dry; cut 4 cm lengths|Peras kering; potong 4 cm|Pigain; hiwain nang 4 cm|無滴水|No dripping|Tidak menetes|Hindi tumutulo',
    'mix off 2|芝麻研碎，加豉油糖味醂拌勻|Grind sesame; mix with soy, sugar, mirin; toss|Haluskan wijen; campur kecap, gula, mirin; aduk|Durugin ang linga; ihalo sa toyo, asukal, mirin|醬料包裹|Evenly dressed|Terbalut rata|Pantay ang sarsa',
  ]);

r('shichimi-mushrooms', 'veg', 1, 12, 'jp_veg',
  '七味牛油炒雜菇|Shichimi Butter Mushrooms|Tumis Jamur Mentega Shichimi|Maanghang na Kabute sa Mantikilya',
  '牛油醬香，微辣惹味|Buttery soy, gentle heat|Mentega kecap, pedas ringan|Mantikilya at toyo, bahagyang anghang',
  'enoki:100 king_oyster:150 shiitake:4 butter:15 soy_sauce:1 togarashi:1 spring_onion:1',
  [
    'cut off 4|菇類切 1 厘米片，金菇撕開|Slice mushrooms 1 cm; separate enoki|Iris jamur 1 cm; pisahkan enoki|Hiwain ang kabute nang 1 cm; paghiwalayin ang enoki|大小相若|Similar sizes|Ukuran serupa|Magkakasinlaki',
    'sear high 5|乾鑊大火煎菇至焦黃|Sear mushrooms in dry pan on high until browned|Panggang jamur di wajan kering api besar hingga cokelat|Iprito sa tuyong kawali hanggang kayumanggi|邊緣焦香|Edges browned|Pinggiran kecokelatan|Kayumanggi ang gilid',
    'glaze med 2|落牛油豉油兜勻，撒七味蔥花|Add butter and soy; toss; sprinkle shichimi, scallion|Tambah mentega, kecap; aduk; taburi shichimi, daun bawang|Lagyan ng mantikilya at toyo; budburan ng shichimi at sibuyas|牛油香濃|Rich butter aroma|Harum mentega|Mabango ang mantikilya',
  ]);

r('tofu-miso-soup', 'soup', 0, 12, '',
  '豆腐味噌湯|Tofu Wakame Miso Soup|Sup Miso Tahu Wakame|Miso Soup na may Tofu',
  '暖胃經典，十分鐘|Classic comfort in ten minutes|Sup klasik sepuluh menit|Klasikong sabaw, sampung minuto',
  'silken_tofu:200 wakame:5 miso:2.5 dashi:1 water:700 spring_onion:1',
  [
    'cut off 3|豆腐切 1.5 厘米粒；海帶芽浸發|Cube tofu 1.5 cm; soak wakame|Potong tahu 1,5 cm; rendam wakame|Hiwain ang tofu nang 1.5 cm; ibabad ang wakame|海帶芽脹開|Wakame expanded|Wakame mengembang|Lumaki ang wakame',
    'simmer med 5|水加湯包煮滾，下豆腐海帶芽 2 分鐘|Boil water with dashi; add tofu, wakame 2 min|Didihkan air dan dashi; masukkan tahu, wakame 2 menit|Pakuluan ang tubig at dashi; ilagay ang tofu, wakame 2 minuto|豆腐熱透|Tofu heated through|Tahu panas merata|Mainit na ang tofu',
    'mix low 2|轉細火溶入味噌，勿再滾，撒蔥|Lower heat; dissolve miso; do not boil; add scallion|Kecilkan api; larutkan miso; jangan mendidih; taburi daun bawang|Hinaan ang apoy; tunawin ang miso; huwag pakuluan; lagyan ng sibuyas|湯面微霧|Cloudy, not boiling|Keruh, tidak mendidih|Malabo, hindi kumukulo',
  ]);

r('tonjiru', 'soup', 0, 40, 'jp_soup',
  '豚汁|Tonjiru Pork Miso Soup|Sup Miso Babi Tonjiru|Tonjiru na Sabaw ng Baboy',
  '根菜豐富，一碗飽足|Hearty pork and root vegetables|Babi dan umbi, mengenyangkan|Baboy at gulay-ugat, nakakabusog',
  'pork_belly:120 white_radish:150 carrot:0.5 potato:1 tofu:150 miso:3 dashi:1 water:900 sesame_oil:1',
  [
    'cut off 8|豬腩切 3 厘米薄片；根菜切 5 毫米銀杏片|Slice pork 3 cm; cut roots into 5 mm quarter-rounds|Iris babi 3 cm; potong umbi 5 mm|Hiwain ang baboy 3 cm; hiwain ang gulay nang 5 mm|厚薄一致|Uniform cuts|Potongan seragam|Pare-parehong hiwa',
    'stirfry med 4|麻油炒豬肉及根菜 3 分鐘|Sauté pork and roots in sesame oil 3 min|Tumis babi dan umbi minyak wijen 3 menit|Igisa ang baboy at gulay sa sesame oil 3 minuto|肉轉白|Pork turns white|Babi memutih|Pumuti ang baboy',
    'simmer medLow 20|加水湯包撇泡，煮 15 分鐘，下豆腐|Add water, dashi; skim; simmer 15 min; add tofu|Tambah air, dashi; buang buih; 15 menit; masukkan tahu|Idagdag ang tubig at dashi; alisin ang bula; 15 minuto; ilagay ang tofu|蘿蔔透明|Radish translucent|Lobak bening|Naaaninag ang labanos',
    'mix low 2|熄火前溶入味噌|Dissolve miso just before serving|Larutkan miso sebelum disajikan|Tunawin ang miso bago ihain|味噌溶勻|Miso fully dissolved|Miso larut merata|Tunaw na ang miso',
  ]);

export const recipes = r.list;
