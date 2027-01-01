function gardenPlan(title, list) {
  const rows = [
    [/hot toddy/, "toddy", "cup", "a45821", "honey butter"],
    [/bacon.*mushroom.*roll/, "rolls", "tray", "ac412b", "bacon mushroom"],
    [/baked brie/, "brie", "tray", "edac3d", "pastry preserves"],
    [/broccoli cookies/, "broccoli", "tray", "a2ad42", "broccoli cheese"],
    [/hot corn dip/, "corn", "dip", "f4b631", "corn cheddar"],
    [/spiced mixed nuts/, "nuts", "mound", "bb572b", "almond cashew nut"],
    [/lettuce wraps/, "wraps", "tray", "73a447", "lettuce chicken"],
    [/clam dip/, "clam", "dip", "efd5bb", "clam"],
    [/artichoke spread/, "artichoke", "dip", "d5c062", "artichoke cheese"],
    [/marinated mushrooms/, "mushrooms", "mound", "b08758", "mushroom parsley"],
    [/olive cheese puff/, "puffs", "tray", "ea8e21", "olive cheddar"],
    [/parmesan cheese ball/, "ball", "tray", "cc8b40", "walnut parmesan"],
    [
      /pico de gallo/,
      "pico",
      "mound",
      "c43928",
      "tomato onion tomato cilantro",
    ],
    [/oyster crackers/, "crackers", "mound", "d19d52", "cracker"],
    [
      /refried bean dip/,
      "beans",
      "dip",
      "b25835",
      "bean cheddar tomato scallion",
    ],
    [/vegetable dip/, "herb", "dip", "b8cba1", "herb"],
    [
      /^bean salad/,
      "beansalad",
      "salad",
      "83a754",
      "peas lima greenbean greenbean pepper",
    ],
    [
      /chicken avocado/,
      "avocado",
      "salad",
      "a4be42",
      "chicken avocado corn pepper avocado",
    ],
    [/cranberry salad/, "cranberry", "tray", "ab3148", "cranberry orange"],
    [
      /german potato salad/,
      "potato",
      "salad",
      "ecae64",
      "redpotato bacon redpotato",
    ],
    [
      /broccoli salad/,
      "florets",
      "salad",
      "49874b",
      "broccoli onion cheddar broccoli raisin bacon",
    ],
    [/carrot salad/, "carrot", "salad", "e66b1b", "carrot"],
    [
      /hot chicken salad/,
      "baked",
      "dip",
      "da9e4f",
      "chicken crumbs pepper cheese",
    ],
    [
      /fumi salad/,
      "fumi",
      "salad",
      "baca72",
      "cabbage pepper noodle cucumber cabbage",
    ],
    [
      /^macaroni salad/,
      "macaroni",
      "salad",
      "f2dba8",
      "macaroni pepper macaroni celery",
    ],
    [
      /overnight salad/,
      "overnight",
      "salad",
      "83ac5b",
      "lettuce broccoli cauliflower peas bacon",
    ],
    [
      /pasta fruit salad/,
      "pasta-fruit",
      "mound",
      "eec785",
      "orange marshmallow pineapple",
    ],
    [/pot sticker dipping/, "soy", "sauce", "653334", "scallion"],
    [
      /strawberry spinach/,
      "strawberry",
      "salad",
      "3e7941",
      "spinach strawberry spinach strawberry",
    ],
    [
      /summer fruit/,
      "summer",
      "salad",
      "e6985b",
      "melon strawberry grape melon grape",
    ],
    [/sweet and sour sauce/, "sweet", "sauce", "cc4820", "pineapple"],
    [/asparagus chowder/, "chowder", "soup", "ebd382", "corn asparagus corn"],
    [
      /pasta fagioli/,
      "fagioli",
      "soup",
      "bf4925",
      "cannellini ditalini carrotbit",
    ],
    [/potato leek soup/, "leek", "soup", "d6d089", "leek"],
    [/chipotle seasoning/, "chipotle", "spice", "b1341d", "paprika"],
    [/eggnog/, "eggnog", "cup", "f8dc9a", "nutmeg"],
    [
      /shrimp appetizer spread/,
      "shrimp",
      "dip",
      "df6d4b",
      "shrimp pepper tomato scallion",
    ],
    [/barbecue sauce/, "barbecue", "sauce", "883c20", "scallion"],
    [
      /kelaguen/,
      "kelaguen",
      "salad",
      "edc787",
      "chicken coconut scallion chicken onion",
    ],
    [
      /italian pasta salad/,
      "rotini",
      "salad",
      "e39e40",
      "rotini tomato olive rotini cucumber feta",
    ],
    [
      /sinigang/,
      "sinigang",
      "soup",
      "bd7543",
      "beef greenbean spinach tomato potato",
    ],
    [
      /chick ?pea.*potato curry/,
      "curry",
      "soup",
      "e28c21",
      "chickpea potato chickpea peas",
    ],
    [
      /lasagna soup/,
      "lasagna-soup",
      "soup",
      "bb432a",
      "lasagna beef tomato cheese",
    ],
    [
      /white bean meatball soup/,
      "meatballs",
      "soup",
      "dfac68",
      "meatball spinach cannellini carrotbit",
    ],
    [
      /zuppa toscana/,
      "zuppa",
      "soup",
      "f3ddad",
      "potato sausage spinach bacon",
    ],
    [/granola/, "granola", "mound", "d99d52", "oats almond raisin cashew oats"],
    [/^marinade/, "marinade", "sauce", "9e511e", "orange"],
  ];
  const match = rows.find(([test]) => test.test(title));
  if (!match) return null;
  const [, tone, style, hue, food] = match;
  const pieces = food.split(" ");
  if (tone === "pico" && !/cilantro/.test(list)) pieces.pop();
  if (tone === "rotini" && !/olive/.test(list)) pieces[2] = "rotini";
  if (tone === "strawberry" && /blueberr/.test(list)) pieces[3] = "blueberry";
  if (tone === "avocado" && !/corn/.test(list)) pieces[2] = "chicken";
  if (tone === "fumi" && /almond/.test(list)) pieces.push("almond");
  if (tone === "broccoli" && /hot sauce/.test(list)) pieces.push("hot");
  return {
    kind: "garden",
    tone,
    style,
    color: "#" + hue,
    pieces,
    cues: [tone.replaceAll("-", " "), ...new Set(pieces)].slice(0, 4),
  };
}

function tablePlan(title, list) {
  const rules = [
    [
      /banana.*bread/,
      /banana/,
      /blueberr/.test(list)
        ? "berry-banana"
        : /chocolate/.test(title) ||
            (/chocolate/.test(list) && !/optional/.test(list))
          ? "chocolate-banana"
          : /walnuts|dates/.test(list)
            ? "banana-walnut"
            : "banana-loaf",
      "#cf9635",
      "Sliced banana bread",
    ],
    [
      /mango.*bread/,
      /mango/,
      "mango-bread",
      "#ba5541",
      "Mango with coconut and raisins",
    ],
    [
      /rosemary.*bread/,
      /rosemary/,
      "rosemary",
      "#397364",
      "Rosemary with a scored crust",
    ],
    [
      /blueberry.*muffin/,
      /blueberr/,
      "berry-muffin",
      "#657897",
      "Blueberry muffin crowns",
    ],
    [
      /\bbiscuits?\b/,
      /flour/,
      /cheddar/.test(list)
        ? "cheddar-biscuit"
        : /gluten/.test(title)
          ? "cream-biscuit"
          : "flaky-biscuit",
      "#b16e31",
      "Golden biscuits",
    ],
    [
      /tatiyas|tityas|coconut tortilla/,
      /coconut/,
      "coconut-flat",
      "#53947c",
      "Coconut griddle cakes",
    ],
    [
      /flour tortillas?/,
      /flour/,
      "flour-stack",
      "#c36335",
      "Freckled flour tortillas",
    ],
    [
      /sopaipillas?|sopapillas?/,
      /flour/,
      "sopaipilla",
      "#ae763d",
      "Puffed cinnamon squares",
    ],
    [
      /pizza crust/,
      /flour/,
      "pizza-crust",
      "#b15032",
      "Blistered sourdough crust",
    ],
    [
      /siopao|asado buns/,
      /pork/,
      "siopao",
      "#4c8370",
      "Steamed buns with braised pork",
    ],
    [
      /empanadas?/,
      /achote|annatto|achiote/,
      "empanada",
      "#a35332",
      "Crimped annatto turnovers",
    ],
    [
      /reuben casserole/,
      /sauerkraut/,
      "reuben",
      "#b34830",
      "Swiss cheese, sauerkraut and corned beef",
    ],
    [
      /cordon bleu casserole/,
      /ham/,
      "cordon",
      "#4870ac",
      "Buttered cornbread stuffing",
    ],
    [
      /^chicken pot pie\b/,
      /pie|crust/,
      "potpie",
      "#c58637",
      "Vented double pie crust",
    ],
    [/fried rice/, /rice/, "fried-rice", "#bb4637", "Egg fried rice"],
    [
      /dirty rice/,
      /rice/,
      "dirty-rice",
      "#668646",
      "Seasoned rice and peppers",
    ],
    [
      /\brice$/,
      /mushrooms?/,
      "mushroom-rice",
      "#456395",
      "Mushroom-topped rice",
    ],
    [
      /rice casserole/,
      /mushrooms?/,
      "rice-bake",
      "#33826d",
      "Peppers, rice and mushrooms",
    ],
    [
      /egg sausage casserole/,
      /sausage/,
      "egg-sausage",
      "#ce7c35",
      "Sausage and cheddar bake",
    ],
    [
      /gnocchi.*cheese/,
      /gnocchi/,
      "gnocchi",
      "#a53f3e",
      "Gnocchi in cheddar sauce",
    ],
    [
      /hibachi.*noodle/,
      /noodle|pasta/,
      "hibachi",
      "#963d2b",
      "Soy noodles and sesame",
    ],
    [
      /mac.*cheese.*broccoli/,
      /broccoli/,
      "broccoli-mac",
      "#238270",
      "Broccoli, shells and cheddar",
    ],
    [
      /sweet potato casserole/,
      /nuts?/,
      "sweet-potato",
      "#853446",
      "Candied chopped nuts",
    ],
    [
      /squash casserole/,
      /squash/,
      "squash",
      "#65944e",
      "Yellow squash and crackers",
    ],
    [
      /broccoli.*breakfast casserole/,
      /egg/,
      "broccoli-egg",
      "#397999",
      "Broccoli in set eggs",
    ],
    [
      /black bean burrito/,
      /beans?/,
      "burritos",
      "#986144",
      "Black beans and melted cheddar",
    ],
    [/corn casserole/, /corn/, "corn", "#ae6135", "Golden corn kernel bake"],
    [
      /roast(ed)? veg(gies|etables)/,
      /sprouts?/,
      "sprouts",
      "#b3782c",
      "Roasted Brussels sprouts",
    ],
    [
      /veggie stir.?fry/,
      /cauliflower/,
      "garden",
      "#429173",
      "Vegetables in a wok",
    ],
    [
      /green beans almondine/,
      /almonds?/,
      "almondine",
      "#d99048",
      "Green beans and toasted almonds",
    ],
    [
      /shrimp patt(y|ies)/,
      /shrimp/,
      "shrimp-patties",
      "#c34f31",
      "Golden shrimp and vegetable fritters",
    ],
    [
      /roasted asparagus/,
      /asparagus/,
      "asparagus",
      "#94a94a",
      "Roasted asparagus spears",
    ],
    [
      /veggie burger/,
      /cannellini/,
      "veggie-burger",
      "#ba8931",
      "Bean patty on toast with spinach",
    ],
    [
      /zucchini.*bread/,
      /mozzarella/,
      "cheesy-bread",
      "#bc4436",
      "Zucchini breadsticks with marinara",
    ],
    [
      /zucchini.*gratin/,
      /zucchini/,
      "gratin",
      "#517f7a",
      "Shredded zucchini and parmesan",
    ],
    [
      /zucchini fritter/,
      /zucchini/,
      "zucchini-fritters",
      "#799233",
      "Shredded zucchini patties",
    ],
    [
      /pineapple casserole/,
      /pineapple/,
      "pineapple",
      "#5b748e",
      "Pineapple chunks and crumb topping",
    ],
    [/baked beans?/, /beans?/, "baked-beans", "#e59e45", "Beans with sausage"],
    [
      /pinto beans?/,
      /pinto/,
      "pinto",
      "#ac523d",
      "Pinto beans with poblano and bacon",
    ],
    [
      /roasted cabbage/,
      /cabbage/,
      "cabbage",
      "#649969",
      "Charred cabbage wedges with lemon",
    ],
  ];
  const choices = rules.find(
    ([dish, food]) => dish.test(title) && food.test(list),
  );
  if (!choices) return null;
  const [, , tone, color, cue] = choices;
  return { kind: "table", tone, color, cues: [cue] };
}

function panPlan(title, list) {
  const rules = [
    [
      /swedish meatballs?/,
      /frozen/.test(list) ? "gravy" : "swedish",
      "#aba261",
      "Swedish meatballs in cream gravy",
    ],
    [
      /corn(ed)? beef.*beer/,
      "brisket",
      "#c0865d",
      "Thin slices of corned beef with carrots and potatoes",
    ],
    [
      /kalua.*(pig|pork)/,
      "kalua",
      "#71a351",
      "Shredded pork with cabbage and rice",
    ],
    [
      /crockpot meatballs?/,
      "sweetball",
      "#e17832",
      "Meatballs with peppers and pineapple",
    ],
    [
      /pepper steak/,
      "peppersteak",
      "#80a46b",
      "Steak strips with peppers over rice",
    ],
    [/stroganoff/, "stroganoff", "#ce8747", "Buttered egg noodles with beef"],
    [/country style.*rib/, "country", "#bb5341", "BBQ country ribs"],
    [
      /low carb meal/,
      "lowcarb",
      "#769268",
      "Meatballs with zucchini and broccoli",
      /meatball/,
    ],
    [
      /mississippi.*roast/,
      "mississippi",
      "#b99b39",
      "Pulled beef with pepperoncini",
    ],
    [
      /taco lasagna/,
      "taco",
      "#c66e45",
      "Tortilla layers with beans, cheese and corn",
    ],
    [/fluke ribs/, "rack", "#ac5540", "Grilled rack of pork ribs"],
    [
      /rainbow.*salmon|salmon.*rainbow/,
      "rainbow",
      "#50a483",
      "Honey mustard salmon and roast vegetables",
    ],
    [/baked chicken/, "baked", "#ad754c", "Creamy baked chicken", /cream/],
    [
      /lettuce wrap$/,
      "wrap",
      "#659a4f",
      "Butter lettuce, scallions and chicken",
    ],
    [
      /chicken,? rice and beans/,
      "mamita",
      "#ce8a46",
      "Chicken thighs, rice and pink beans",
    ],
    [/rockfish/, "rockfish", "#659ea5", "Pan-seared fish with herbs and lemon"],
    [/pan seared salmon/, "salmon", "#519899", "Salmon fillet and fresh lemon"],
    [
      /salmon cakes?/,
      "fishcake",
      "#607fb0",
      "Salmon patties with cracker crust",
    ],
    [
      /skillet chicken pot pie/,
      "piepan",
      "#ba6436",
      "Golden pie crust in a cast-iron skillet",
    ],
    [
      /shrimp (and|&) grits/,
      "grits",
      "#48928d",
      "Cajun shrimp on creamy grits",
    ],
    [/sloppy joes?/, "joe", "#c96a4e", "Ground beef in a fluffy roll"],
    [
      /boston butt|pulled pork/,
      "pulled",
      "#bb723c",
      "Pulled pork with a smoky crust",
    ],
    [
      /bulgogi/,
      "bulgogi",
      "#4f8586",
      "Thin grilled beef, sesame and scallions",
    ],
    [/carnitas/, "carnitas", "#da923f", "Crisp pulled pork tacos with citrus"],
    [
      /guamanian.*ribs/,
      "island",
      "#d88838",
      "Soy and vinegar glazed pork ribs",
    ],
    [
      /kalbi|korean.*short ribs/,
      "kalbi",
      "#4d8167",
      "Cross-cut ribs with toasted sesame",
    ],
    [
      /pork chops?.*apple/,
      "chop",
      "#c58634",
      "Pork chops and sautéed apple slices",
    ],
    [
      /steak.*mushroom/,
      "steak",
      "#978858",
      "Sliced steak with Dijon mushrooms",
    ],
    [
      /stuffed (bell )?peppers?/,
      "peppers",
      "#c67746",
      "Peppers with rice and cheese",
    ],
    [/meatloaf/, "loafpan", "#b5512b", "Meatloaf with a tomato glaze"],
    [/chicken kebabs?/, "kebab", "#c59830", "Marinated chicken on skewers"],
    [
      /salmon.*pineapple/,
      "pineapple",
      "#ba5938",
      "Brown sugar salmon with pineapple marmalade",
    ],
    [/crab cakes?/, "crab", "#4d9080", "Crab cakes drizzled with Dijon"],
    [
      /swiss.*chicken/,
      "swiss",
      "#76939c",
      "Swiss chicken and toasted stuffing",
    ],
    [/aglio e olio/, "aglio", "#568552", "Pasta with peas and prosciutto"],
    [/beef.*shells/, "shells", "#c44c32", "Creamy tomato pasta shells"],
    [
      /chicken marsala/,
      "marsala",
      "#b79a44",
      "Chicken in mushroom sauce over pasta",
    ],
    [
      /chicken spaghetti/,
      "chickspag",
      "#bc564d",
      "Spaghetti with chicken and tomatoes",
    ],
    [
      /lasagna$/,
      "lasagna",
      "#b56036",
      "Lasagna with meat sauce and mozzarella",
    ],
    [/carbonara/, "carbonara", "#af883e", "Spaghetti, pecorino and pancetta"],
    [
      /^sushi\b/,
      "maki",
      "#41876f",
      "Slice of a nori-wrapped rice roll",
      /nori/,
    ],
  ];
  const row = rules.find(
    ([pattern, , , , check]) =>
      pattern.test(title) && (!check || check.test(list)),
  );
  if (!row) return null;
  const [, tone, color, cue] = row;
  return { kind: "pan", tone, color, cues: [cue] };
}

function ovenPlan(title, list, recipe) {
  const foods = [
    [
      /apple pie cookies?/,
      "cookies",
      "lattice",
      "Apple lattice and cinnamon cream",
      "b66a4b",
    ],
    [/pecan shortbread/, "stack", "pecan", "Diced pecan shortbread", "497e79"],
    [/orange .*cookies?/, "cookies", "orange", "Orange zest icing", "d58622"],
    [
      /pumpkin .*cookies?/,
      "cookies",
      "pumpkin",
      "Pumpkin oats and cranberries",
      "687b42",
    ],
    [
      /(?:oreo|cookies and cream).*cookies?/,
      "cookies",
      "oreo",
      "Crushed sandwich cookies",
      "ab4462",
    ],
    [
      /chocolate .*gem.*cookie/,
      "cookies",
      "gem",
      "Candy-coated chocolate",
      "279087",
    ],
    [
      /double ?tree.*cookies?|chocolate chip cookies?/,
      "cookies",
      "chip",
      "Dark chocolate morsels",
      "547581",
    ],
    [
      /sugar cookies?/,
      "cookies",
      /thin|crispy/.test(title)
        ? "thin"
        : /cutters?/.test(recipe)
          ? "star"
          : "sugar",
      "Golden sugar cookies",
      "c86668",
    ],
    [/blueberry buckle/, "stack", "buckle", "Blueberry streusel", "555b89"],
    [/caneles?\b/, "pastry", "canele", "Fluted caramel crusts", "336c74"],
    [
      /cinnabon|cinnamon rolls?/,
      "pastry",
      "roll",
      "Glazed cinnamon spirals",
      "c66846",
    ],
    [
      /creamy fluff fruit dip|marshmallow fruit dip/,
      "cup",
      "dip",
      "Whipped marshmallow dip",
      "b65254",
    ],
    [
      /mandarin dessert/,
      "cup",
      "mandarin",
      "Mandarin segments and cream",
      "529c77",
    ],
    [/apple crisp/, "cup", "crisp", "Apple and oat crumble", "b5512f"],
    [
      /pineapple pie\b/,
      "round",
      "pinepie",
      "Crushed pineapple on graham crust",
      "50965b",
    ],
    [/black bean brownies?/, "stack", "fudge", "Chocolate brownies", "c6694b"],
    [
      /fruit pizza/,
      "round",
      "pizza",
      "Mandarins, bananas and cherries",
      "347953",
    ],
    [
      /\bfruit salad\b/,
      "cup",
      /fruit cocktail/.test(list) ? "cocktail-fruit" : "pinefruit",
      "Chilled fruit and cream",
      "d26962",
      /fruit cocktail|cottage cheese/,
    ],
    [
      /chocolate pecan bars/,
      "stack",
      "german",
      "Chocolate, pecan and coconut",
      "886d8b",
    ],
    [
      /ginataang langka|jackfruit.*coconut dessert/,
      "cup",
      "langka",
      "Jackfruit, banana and rice balls",
      "a05b39",
    ],
    [/\bhermits?\b/, "stack", "hermit", "Spiced molasses slices", "417569"],
    [/\bkifli\b/, "pastry", "kifli", "Folded walnut pastries", "a95548"],
    [
      /pineapple upside[- ]down/,
      "round",
      "rings",
      "Caramelized pineapple rings",
      "bd6446",
    ],
    [
      /poppy seed loaf/,
      "stack",
      "poppy",
      "Orange glaze and poppy seeds",
      "597654",
    ],
    [/russian tea ?cakes?/, "balls", "tea", "Powdered walnut balls", "697fa4"],
    [
      /scotch[- ]?a[- ]?roos?/,
      "stack",
      "scotch",
      "Crisp rice and butterscotch",
      "4e7d6e",
    ],
    [
      /seven layer cookies?|magic bars?/,
      "stack",
      "seven",
      "Chocolate, butterscotch and coconut",
      "b86b39",
    ],
    [
      /strawberry pretzel/,
      "stack",
      "pretzel",
      "Strawberries and cream on pretzels",
      "ca4849",
    ],
    [/texas sheet cake/, "stack", "texas", "Glossy cocoa frosting", "917298"],
    [
      /lime[- ]pear.*jello/,
      "stack",
      "pear",
      "Pear pieces and mint jelly",
      "4c9c7b",
    ],
    [
      /7[- ]layer jello|rainbow jell[o-]/,
      "stack",
      "rainbow",
      "Seven fruit and milk layers",
      "609ea1",
    ],
    [/almond float/, "cup", "almond", "Almond custard and mandarin", "517495"],
    [
      /banana oatmeal .*bars?/,
      "stack",
      "oatbars",
      "Oat, walnut and chocolate bars",
      "8f964c",
    ],
    [
      /cassava bibingka|cassava cake/,
      "stack",
      "cassava",
      "Grated cassava with toasted coconut glaze",
      "698348",
    ],
    [
      /creme de menthe squares?/,
      "stack",
      "mint",
      "Chocolate and mint layers",
      "409881",
    ],
    [
      /fried don[ou]+ts?/,
      "balls",
      "fritters",
      "Fruit fritter bites",
      "bb7247",
      /pancake mix|fruit/,
    ],
    [/bunuelos?/, "balls", "sesame", "Sesame rice balls", "41765c", /sesame/],
    [/kolackis?|kolachkis?/, "pastry", "fold", "Jam-filled pockets", "b85863"],
    [
      /mochiko cake|butter mochi/,
      "stack",
      "mochi",
      "Coconut rice cake",
      "a85362",
    ],
    [
      /nectarine cobbler/,
      "cup",
      "cobbler",
      "Nectarines, raspberries and pecans",
      "ac5462",
    ],
    [
      /pineapple bread pudding/,
      "cup",
      "pudding",
      "Caramel and toasted bread cubes",
      "497b60",
    ],
    [
      /salted caramel sauce/,
      "jar",
      "caramel",
      "Salted caramel sauce",
      "b66845",
    ],
    [
      /swedish nut cake/,
      "stack",
      "swede",
      "Walnuts and cream cheese icing",
      "925765",
    ],
    [
      /\b3[- ]2[- ]1 cake|mug cake/,
      "jar",
      "mug",
      "Individual cake in a mug",
      "41807c",
    ],
    [/\bchocolate cake\b/, "round", "cocoa", "Dark chocolate cake", "ba6e7b"],
  ];
  const match = foods.find(
    ([pattern, , , , , ingredient]) =>
      pattern.test(title) && (!ingredient || ingredient.test(list)),
  );
  if (!match) return null;
  const [, ovenType, tone, cue, color] = match;
  return { kind: "oven", ovenType, tone, color: "#" + color, cues: [cue] };
}

const mediaVersion = "paper-1";
const palettes = {
  "four-bean": "#7b933a",
  "beef-chili": "#bb4e34",
  mango: "#d59323",
  watermelon: "#d34c4d",
  white: "#657da1",
  red: "#ce5134",
  adobo: "#c99428",
  bagels: "#45806b",
  noodles: "#c44736",
  broccoli: "#509062",
  pie: "#b66036",
  berry: "#7163a0",
  bread: "#438388",
  coffee: "#8268a1",
  crepes: "#ce4c36",
  pasta: "#314e85",
};
const normalize = (s) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "");
const slugify = (s) =>
  normalize(s)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 90);
function stableSeed(key) {
  let n = 5147;
  for (const ch of key) n = (Math.imul(n, 31) + ch.charCodeAt(0)) >>> 0;
  return (n % 2147483646) + 1;
}
function plan(record, variant = 0) {
  if (
    !record ||
    typeof record.name !== "string" ||
    !record.name.trim() ||
    record.name.length > 300
  )
    throw Error("Use a recipe name of up to 300 characters.");
  if (
    !Array.isArray(record.ingredients) ||
    record.ingredients.length > 130 ||
    record.ingredients.some((i) => typeof i !== "string" || i.length > 1800)
  )
    throw Error("Ingredients must be a list of short text lines.");
  if (!Number.isSafeInteger(variant) || variant < 0 || variant > 999999)
    throw Error("Choose a variation between 0 and 999999.");
  const name = record.name.trim(),
    title = normalize(name),
    ingredients = record.ingredients.map((i) => i.trim()).filter(Boolean);
  const steps = Array.isArray(record.steps)
    ? record.steps
        .map((s) => (typeof s === "string" ? s : s?.instruction))
        .filter((s) => typeof s === "string")
        .join(" ")
    : "";
  const list = normalize(ingredients.join(" ")),
    has = (pattern) => pattern.test(list || title);
  const recipe = normalize([name, list, steps].join(" "));
  const slug = slugify(name),
    id = record.id || slug;
  if (
    typeof id !== "string" ||
    !/^[a-z0-9][a-z0-9_-]{0,123}$/i.test(id) ||
    !slug
  )
    throw Error(
      "Use a short ID with letters, digits, underscores and hyphens.",
    );
  let kind, tone, keyFood;
  if (!ingredients.length)
    return {
      id,
      name,
      slug,
      variant,
      status: "needs-review",
      kind: "review",
      cues: [],
      traits: {},
      ingredients: [],
    };
  if (/\bsalsa\b/.test(title) && has(/mango|watermelon/)) {
    kind = "salsa";
    tone = has(/watermelon/) ? "watermelon" : "mango";
    keyFood = tone === "mango" ? "Diced mango" : "Diced watermelon";
  } else if (
    /\bchil+i\b/.test(title) &&
    !/spiced|powder|sauce|fries/.test(title) &&
    has(/beans?|tomato|chicken|turkey/)
  ) {
    kind = "chili";
    tone =
      has(/poblano/) && has(/kidney beans/)
        ? "four-bean"
        : has(/ground beef/) && has(/white beans/)
          ? "beef-chili"
          : has(/tomato/)
            ? "red"
            : /white|navy/.test(recipe)
              ? "white"
              : "red";
    keyFood = tone === "white" ? "Pale broth" : "Red chili";
  } else if (/adobo/.test(title) && /chicken|thigh/.test(recipe)) {
    kind = "adobo";
    tone = "adobo";
    keyFood = "Braised chicken";
  } else if (
    /\bbagels?\b/.test(title) &&
    !/sandwich|dip|chips|pizza/.test(title)
  ) {
    kind = "bagel";
    tone = "bagels";
    keyFood = "Golden rings";
  } else if (
    /\b(chapchae|japchae|dangmyeon|glass noodles?|cellophane noodles?)\b/.test(
      recipe,
    )
  ) {
    kind = "noodles";
    tone = "noodles";
    keyFood = "Glass noodles";
  } else if (/soup/.test(title) && has(/broccoli/)) {
    kind = "soup";
    tone = "broccoli";
    keyFood = "Blended broccoli";
  } else if (
    /pecan.*pie\b/.test(title) &&
    !/cookies?|bars?/.test(title) &&
    has(/pecan/)
  ) {
    kind = "pie";
    tone = "pie";
    keyFood = "Pecan halves";
  } else if (
    has(/blueberr/) &&
    /cake|bread|loaf/.test(title) &&
    /lemon/.test(title)
  ) {
    kind = "loaf";
    tone = "berry";
    keyFood = "Blueberry crumb";
  } else if (
    /sourdough/.test(recipe) &&
    /\b(bread|boule|loaf|sourdough)\b/.test(title) &&
    !/pizza|crust|pancake|waffle|starter|discard|cracker|roll|french toast/.test(
      title,
    )
  ) {
    kind = "boule";
    tone = "bread";
    keyFood = "Scored sourdough";
  } else if (/martini/.test(title) && /espresso|coffee/.test(recipe)) {
    kind = "cocktail";
    tone = "coffee";
    keyFood = "Foamy coffee";
  } else if (/\bcrepes?\b/.test(title)) {
    kind = "crepes";
    tone = "crepes";
    keyFood = "Folded crepes";
  } else if (
    /orecchiette/.test(title) &&
    /chickpeas?/.test(recipe) &&
    /spinach/.test(recipe) &&
    /lemon/.test(recipe)
  ) {
    kind = "pasta";
    tone = "pasta";
    keyFood = "Pasta shells";
  }
  const traits = {
    mango: /mango/.test(recipe),
    watermelon: /watermelon/.test(recipe),
    cucumber: has(/cucumber/),
    lime: has(/lime/),
    bell: has(/red (bell |sweet )?pepper|sweet red pepper/),
    greens: has(/cilantro|parsley/),
    onion: has(/onion/),
    scallion: has(/green onion|scallion/),
    jalapeno: has(/jalapeno|green chil/),
    chips: /tortilla chips/.test(recipe),
    beans: has(/beans?/),
    darkBean: has(/black beans?/),
    meat: has(/turkey|chicken|beef|pork/),
    sourCream: has(/sour cream/),
    cheese: has(/cheese/),
    bay: has(/bay lea/),
    rice: /\brice\b/.test(recipe),
    garlic: has(/garlic/),
    pepper: has(/pepper/),
    spinach: has(/spinach/),
    carrot: has(/carrot/),
    sesame: has(/sesame seeds?/),
    egg: has(/egg/),
    mushroom: has(/mushroom/),
  };
  const seed = stableSeed(
    JSON.stringify([mediaVersion, id, title, list, traits, variant]),
  );
  const features = {
    salsa: [
      "cucumber",
      "onion",
      "scallion",
      "greens",
      "chips",
      "jalapeno",
      "bell",
    ],
    chili: ["beans", "meat", "greens", "sourCream", "cheese", "jalapeno"],
    adobo: ["rice", "garlic", "bay"],
    noodles: ["spinach", "carrot", "egg", "sesame", "mushroom"],
  };
  const words = {
    greens: "cilantro",
    scallion: "green onion",
    sourCream: "sour cream",
    bay: "bay leaves",
    chips: "tortilla chips",
    bell: "red pepper",
    jalapeno: "jalapeño",
  };
  if (!kind) {
    const extension = [gardenPlan, tablePlan, panPlan, ovenPlan]
      .map((fn) => fn(title, list, recipe))
      .find(Boolean);
    if (extension)
      return {
        id,
        name,
        slug,
        seed,
        variant,
        ingredients,
        traits,
        ...extension,
        status: "draft",
      };
  }
  return {
    id,
    name,
    slug,
    seed,
    variant,
    kind: kind || "review",
    tone,
    color: palettes[tone],
    ingredients,
    traits,
    cues: kind
      ? [
          keyFood,
          ...(features[kind] || [])
            .filter((k) => traits[k])
            .map((k) => words[k] || k),
        ]
      : [],
    status: kind ? "draft" : "needs-review",
  };
}
export { plan, mediaVersion };
