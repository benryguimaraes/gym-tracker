// Everyday sizes for supermarket products: a slice of bread, a tin of beans, a glass of juice.
// Sizes printed on the label (already in data/products.txt) are used first. The rest are typical weights in grams.

const r = String.raw;
const word = (s) => new RegExp(r`\b(${s})\b`);
const BAKED = 'bread|sourdough|loaf|toast|toastie|rye|multigrain|wholemeal';

// [name must match, name must not match, lowest kcal, highest kcal, sizes, what the whole pack is called, its typical size]
// The first match wins, so flavours ("peanut butter cookies") come before the plain food ("peanut butter").
const RULES = [
  [word('whey|wpi|creatine|collagen|protein (powder|isolate|blend)|plant protein'), word('bars?|yoghurt|yogurt|milk|drink|water|shake|cookies?|balls?'), 200, 905, { scoop: 30, tbsp: 10 }],
  [word('powder|flour|cocoa|cacao|bread ?crumbs?|crumbs|(cake|bread|pancake|muffin|brownie|cookie|soup|drink|recipe|spice|stuffing) mix|seasoning|custard powder'), word('bars?|balls?|chicken|fish'), 0, 905, { tbsp: 10, tsp: 3, cup: 130 }],
  [word('teas?|teabags?|twinings|t2|earl grey|(instant|ground) coffee|nescafe|moccona'), word('iced?|drinks?|latte|cappuccino|kombucha|ice cream|milk|biscuits?|cakes?|tree|high tea|lipton ice.*|bottle|sparkling|chocolate|mocha|chai'), 0, 60, { cup: 250 }],
  [word('ice ?creams?|gelato|sorbet|frozen yoghurt|frozen yogurt'), word('sticks?|bars?|sandwich(es)?|cones?|cups?|magnum'), 0, 905, { scoop: 50, cup: 130 }, 'tub'],
  [word('ice ?creams?|magnum|paddle ?pops?|icy ?poles?|splice|drumsticks?.*(vanilla|choc)|peters drumsticks?'), null, 0, 905, { 'ice cream': 75 }],
  [word('bars?'), word('sauce|soap'), 200, 905, { bar: 45 }],
  [/weet-?bix|\bwheat biscuits?\b|\bvita ?brits\b/, word('bites|go|drink'), 250, 905, { biscuit: 16.5 }],
  [/ch?risp ?breads?|\bcrackers?\b|\bcruskits?\b|\bsalada\b|\bvita-?weat\b|\bjatz\b|\bwater ?crackers?\b/, null, 250, 905, { cracker: 5 }],
  [/\b(rice|corn|grain) (cakes?|thins?)\b/, null, 250, 905, { cake: 9 }],
  [/bread ?sticks?|\bgrissini\b/, null, 250, 905, { stick: 6 }],
  [/\bbiscuits?\b|\bcookies?\b|short ?breads?\b|ginger ?breads?\b|\btim ?tams?\b|\bbiscotti\b|\bwafers?\b|\bscotch fingers?\b|\boreos?\b|\banzac\b/, word('ice cream|milk|cream cheese|spread'), 300, 905, { biscuit: 15 }],
  [word('brownies?|slices?|lamingtons?|blondies?'), word(`${BAKED}|cheese|ham|salami|turkey|chicken|beef|bacon|pizza|apple|peach|pear|pineapple|mango|beetroot|fruit|potato|jalapenos?|pastrami|prosciutto|tofu`), 280, 905, { piece: 50 }],
  [word('hot cross buns?'), null, 0, 905, { bun: 70 }],
  [word('dough ?nuts?|donuts?'), null, 200, 905, { donut: 60 }],
  [word('cup ?cakes?|muffins?'), word('english'), 200, 905, { muffin: 90 }],
  [word('english muffins?|breakfast muffins?|muffins?'), null, 0, 299, { muffin: 65 }],
  [word('crumpets?'), null, 0, 905, { crumpet: 50 }], [word('bagels?'), word('crisps?|chips'), 0, 905, { bagel: 95 }],
  [word('croissants?'), null, 0, 905, { croissant: 60 }], [word('scones?'), null, 0, 905, { scone: 65 }],
  [word('pancakes?|pikelets?|crepes?|waffles?'), null, 0, 905, { piece: 40 }],
  [word('banana bread|fruit loaf|raisin toast|fruit toast|raisin bread|fruit bread'), null, 0, 905, { slice: 50 }, 'loaf'],
  [word('garlic bread|garlic baguette|herb bread'), null, 0, 905, { slice: 25 }],
  [word('naan|pita|pitta|roti|flat ?breads?|paratha|chapati|lebanese bread|turkish bread|focaccia'), word('chips|crisps|sauce|dip'), 0, 380, { piece: 75 }],
  [word('wraps?|tortillas?|taco shells?'), word('chips|strips|kit|chicken|falafel|salad|beef'), 0, 520, { wrap: 45 }],
  [word('sausage rolls?'), null, 0, 905, { 'sausage roll': 120 }], [word('spring rolls?'), null, 0, 905, { 'spring roll': 25 }],
  [word('rice paper rolls?|sushi( rolls?)?|cold rolls?|nori rolls?|hand rolls?'), word('rice$'), 0, 300, { roll: 90 }],
  [word('rolls?|buns?|baguettes?|ciabatta'), word('swiss|chocolate|ice|fruit|seaweed|chicken|beef|ham|turkey|pork|tuna|egg|cabin|oats?|roll ups?'), 200, 380, { roll: 65 }],
  [word('brioche|panettone'), null, 0, 905, { slice: 45 }],
  [/\bsandwich\b.*\b(bread|loaf|sliced|sourdough)\b|\b(white|multigrain|wholemeal|grains?|soft)\b.*\bsandwich$/, word('chicken|cheese|ham|egg|tuna|salad|beef|turkey|salami|ice ?cream|vanilla'), 180, 330, { slice: 36 }, 'loaf', 700],
  [/\bsourdough\b/, word('crackers?|chips|crisps|pizza|crumbs|sandwich(?! (loaf|bread))|starter|pasta'), 150, 380, { slice: 50 }, 'loaf', 700],
  [word(BAKED), word('sauce|soup|pasta|spread|meat ?loaf|pudding|whisky|flakes|oats?|butter|sandwich(?! (loaf|bread))|cheese|chicken|french toast|crisps?|chips'), 150, 380, { slice: 38 }, 'loaf', 700],
  [word('rusks?|melba toast'), null, 250, 905, { piece: 6 }],

  [word('baked beans|spaghetti in|spaghetti.*tomato sauce|beans in tomato'), word('pie|toast|bolognese'), 0, 150, { cup: 260 }, 'tin', 420],
  [word('(kidney|black|cannellini|butter|mixed|four|4|3|three|five|5|borlotti|pinto|white|soy|refried|navy|haricot|chilli) beans?|(bean|beans) (mix|salad)|chick ?peas?|lentils?|legumes?'), word('chips|crisps|puffs?|soup|curry|dip|hummus|falafel|burgers?|pasta|bites|salad(?!.*bean)|patt(y|ies)|snack|roasted|crunch(y)?|dahl|dal|stew|coffee|sauce|noodles?|rice|bowl'), 40, 190, { cup: 170 }, 'tin', 400],
  [word('(diced|chopped|crushed|whole( peeled)?|cherry|peeled|canned|tinned) tomato(es)?|creamed corn|corn kernels|(peach|pear|pineapple|apricot|mango)( \\w+)? in (juice|syrup)|fruit salad|two fruits'), word('fresh|punnet|sauce|salsa|sun-?dried'), 0, 110, { cup: 250 }, 'tin', 400],
  [word('coconut (milk|cream)'), word('yoghurt|yogurt|drink|chocolate|curry|rice'), 90, 300, { cup: 250, tbsp: 20 }, 'tin', 400],
  [word('tuna|sardines?|mackerel|anchov(y|ies)|(pink|red|canned|tinned) salmon'), word('sashimi|steaks?|sushi|sandwich|pasta|bake|mornay|dip|pate|fillets?|patt(y|ies)|cat|rice|salad|poke|fresh|frozen|treats|canap.*'), 60, 320, { }, 'tin', 95],
  [word('soups?|broth|laksa|minestrone|ramen|pho|bisque'), word('mix|noodles? cup|cubes?|paste'), 0, 130, { bowl: 300, cup: 250 }, 'pack'],

  [word('eggs?'), word('noodles?|choc(olate)?|cadbury|creme|easter|cream|pasta|fried|sandwich|salad|mayo|mayonnaise|plant|whites?|caramel|tart|custard|bites?|scotch|curry|kinder|surprise|roll|muffin|bacon|candy|free|quiche|lindt|ferrero|omelette|frittata'), 100, 175, { egg: 52 }],
  [word('egg whites?'), null, 0, 80, { 'egg white': 33, cup: 245 }],

  [word('yoghurts?|yogurts?|yoplait|skyr|kefir|yopro|yo pro|custard|mousse|pudding|rice pudding|fromage frais|creme caramel|panna cotta'), word('covered|coated|drops?|dressing|dip|tarts?|christmas|black|biscuits?|muesli|clusters?|chips'), 0, 260, { cup: 260, tbsp: 20 }, 'tub', 160],
  [word('muesli|granola|cereal|clusters|corn ?flakes|rice bubbles|nutri-?grain|coco pops|special k|just right|froot loops|cheerios|sultana bran|all-?bran|bran flakes|milo cereal|flakes'), word('tuna|chicken|chocolate|chilli|almond|milk|bites|yeast'), 280, 905, { bowl: 45, cup: 60 }],
  [word('oats?|porridge'), word('milk|drink|cookies?|cakes?|biscuits?|latte|barista|bread'), 300, 905, { cup: 90, sachet: 40 }],
  [word('oats?|porridge'), word('milk|drink|latte|barista'), 60, 299, { bowl: 260 }],

  [word('pizzas?'), word('sauce|cheese|base|bases|flavour(ed)?|shapes|chips|topping|dough|pockets?|rolls?|scrolls?'), 150, 400, { slice: 90 }, 'pizza', 450],
  [word('pizza bases?'), null, 0, 905, { base: 150 }],
  [word('party pies?|mini pies?'), null, 0, 905, { pie: 45 }], [word('pies?|past(y|ies)|quiches?'), word('filling|apple|pastry|spice'), 120, 905, { pie: 180 }],
  [word('tarts?|tartlets?'), null, 150, 905, { tart: 60 }],
  [word('cakes?|cheese ?cakes?|pavlova|christmas pudding|swiss roll|tiramisu|strudel|apple pie|mud ?cake'), word('fish|crab|cakes? of|rice|potato|chocolates?|decorat(ions?|ing)|icing'), 180, 905, { slice: 75 }],

  [word('sausages?|snags?|bratwurst|chipolatas?|frankfurts?|frankfurters?|hot ?dogs?|kransky|kabana|cabanossi|chorizo'), word('sauce|pizza|pasta|sliced|flavour(ed)?|buns?|sizzle'), 80, 480, { sausage: 75 }],
  [word('bacon'), word('sauce|chips|crisps|soup|quiche|pasta|dip|flavour(ed)?|bits|carbonara|cheese|ranch|burger|pizza|aioli|shapes|crackers?|diced|egg|rice|mayo|salad|bowl|chicken'), 80, 600, { rasher: 30 }],
  [word('salami|pepperoni|sopressa|mortadella|prosciutto|pancetta|pastrami|jamon'), word('pizza|sauce|crackers?|pasta|stick|cheese|sandwich'), 90, 600, { slice: 10 }],
  [word('ham|(sliced|shaved|roast) (turkey|chicken|beef|pork)( breast)?|silverside|corned beef|(turkey|chicken) breast slices'), word('pizza|sauce|sandwich|croissant|cheese|pasta|chips|crisps|soup|gravy|flavour(ed)?|steaks?|quiche|noodles?|salad|dinner|meal|vegetables|crackers?'), 70, 260, { slice: 20 }],
  [word('burgers?( patt(y|ies))?|patt(y|ies)|rissoles?'), word('sauce|buns?|rolls?|cheese|slices|chips|relish|mayo|sauces?|seasoning'), 80, 400, { patty: 100 }],
  [word('nuggets?'), word('chocolate|lollies|honeycomb'), 100, 400, { nugget: 20 }], [word('fish fingers?'), null, 0, 905, { finger: 25 }],
  [word('meat ?balls?|falafels?|arancini|(protein|bliss|energy|snack) balls?'), word('sauce|pasta|mix'), 80, 500, { ball: 28 }],
  [word('dumplings?|gyozas?|wontons?|dim sims?|dim sum|potstickers?|shu mai|siu mai|momos?|samosas?|bao|curry puffs?|tortellini|ravioli|gow gee'), word('sauce|soup|wrappers?|tortellini|ravioli'), 80, 400, { piece: 25 }],
  [word('hash browns?'), null, 0, 905, { 'hash brown': 60 }], [word('schnitzels?|kievs?|parmigianas?|cordon bleu'), null, 80, 400, { piece: 150 }],
  [word('chicken (breasts?|breast fillets?)|breast fillets?'), word('sauce|soup|salad|sliced|shaved|pasta|noodles?|rice|tenders|sandwich|curry|diced|strips'), 80, 260, { breast: 170 }],
  [word('chicken thighs?|thigh fillets?'), word('sauce|curry|rice|diced'), 80, 300, { thigh: 110 }], [word('drumsticks?'), null, 80, 300, { drumstick: 60 }],
  [word('wings?|wingettes?|nibbles'), word('white wings|mooncake'), 100, 350, { wing: 40 }], [word('chops?|cutlets?'), word('sauce|suey'), 80, 400, { chop: 110 }],
  [word('kebabs?|skewers?|koftas?'), word('sauce|paste|seasoning'), 80, 400, { skewer: 80 }],
  [word('steaks?|scotch fillet|porterhouse|sirloin|rump'), word('sauce|pie|chips|seasoning|sandwich|roast'), 80, 400, { steak: 200 }],
  [word('smoked salmon|smoked trout|gravlax'), word('dip|pasta|sandwich|salad'), 80, 300, { slice: 25 }],
  [word('salmon|barramundi|basa|snapper|hoki|cod|trout|(fish|white|crumbed|battered) fillets?|battered fish|crumbed fish'), word('dip|oil|sauce|pate|pasta|sushi|salad|cakes?|roe|rice|chips|poke|nigiri|bowl'), 60, 330, { fillet: 135 }],
  [word('prawns?|shrimps?'), word('chips|crackers?|sauce|noodles?|laksa|paste|curry|flavour(ed)?|rolls?|dumplings?|rice|crisps'), 40, 330, { prawn: 15, handful: 80 }],

  [word('hummus|hommus|dips?|tzatziki|guacamole|salsa|cream cheese|philadelphia|sour cream|cottage cheese|ricotta|mascarpone|quark|cheese spread|labneh'), word('chips|crackers?|bites|chocolate'), 0, 500, { tbsp: 20 }, 'tub', 200],
  [word('(grated|shredded) .*|.*(grated|shredded)|parmesan|parmigiano|pizza cheese'), word('beef|pork|chicken|coconut|carrots?|chips'), 220, 480, { handful: 30, tbsp: 8, cup: 100 }],
  [word('cheeses?|cheddar|tasty|gouda|edam|brie|camembert|feta|fetta|haloumi|halloumi|mozzarella|bocconcini|swiss|havarti|colby|provolone|paneer|babybel|blue vein|bega|cheese slices'), word('sauce|macaroni|mac|pasta|chips|crisps|shapes|puffs|rings|twisties|crackers?|pizza|sandwich|soup|burger|sticks?|straws|flavour(ed)?|chicken|chocolate|spinach|omelette|bites|toastie|powder|peanut|pretzels?|popcorn|gnocchi|ravioli|tortellini|ham|muffin|twists|corn|bake|broccoli|cauliflower|potato(es)?|scrolls?|dressing'), 150, 480, { slice: 20, cube: 15 }],

  [word('chocolates?|cadbury|lindt|kit ?kat|toblerone|freddo|maltesers|m&ms?|ferrero|truffles?|easter eggs?|choc'), word('milk drink|syrup|sauce|topping|spread|chips|nuts|almonds|coated|covered|milk$|cereal|pretzels?|peanuts|sultanas|drops|bits|buttons'), 400, 905, { square: 8 }, 'block', 180],
  [word('lollies|jellies|jelly (beans|babies|snakes)|snakes|gummies|gummy|gummi|liquorice|licorice|marshmallows?|mints?|candy|chews?|haribo|natural confectionery|fruchocs|party mix|allens?|chupa'), word('sauce|tea|chocolate|peas|jelly crystals'), 200, 905, { piece: 6, handful: 30 }],
  [word('chips|crisps|corn ?chips|twisties|doritos|cheezels|burger rings|popcorn|puffs|pretzels?|grain waves|smiths|kettle|pringles|shapes|nachos|cc.?s|rice crackers|pork (rind|crackle)|prawn (chips|crackers)|seaweed'), word('chocolate|choc|salad|frozen|sushi'), 380, 905, { handful: 25, 'small packet': 27, bowl: 50 }],
  [word('chips|fries|wedges|potato gems|gems'), word('choc(olate)?|banana'), 80, 350, { handful: 60, bowl: 150 }],
  [word('almonds?|cashews?|peanuts?|walnuts?|pistachios?|macadamias?|hazelnuts?|pecans?|nuts?|trail mix|seeds?|pepitas|sultanas|raisins|dried \\w+|dates|prunes|cranberries|goji|scroggin|snack mix|nut mix|fruit (&|and) nut|coated .*|covered .*|.*(coated|covered).*|choc(olate)? (chips|bits|buttons|drops|almonds|peanuts|sultanas)'), word('milk|butter|butters|oil|spread|drink|bread|sauce|satay|paste|chicken|fish|dressing|tuna|beef|pork|noodles?|curry|pudding|sago|prawns?|calamari|cheese'), 230, 905, { handful: 30, tbsp: 12 }],

  [word('oil'), word('tuna|in .*oil|sardines|anchov(y|ies)|tomatoes|sauce|chips'), 600, 905, { tbsp: 18, tsp: 4.5 }, 'bottle'],
  [word('butters?|margarine|nuttelex|ghee|spreads?|vegemite|marmite|nutella|jam|marmalade|honey|lemon curd|tahini|conserve|promite|hazelnut spread|biscoff'), word('milk|chicken|curry|popcorn|beans?|lettuce|soy|chips|butternut|roast|roasted|ham|baked|carrots?|sauce'), 100, 905, { tbsp: 20, tsp: 5 }, 'jar'],
  [word('(pasta|pizza|cooking|simmer|curry|korma|tikka|bolognese|napoletana|arrabbiata|carbonara|alfredo|butter chicken|satay|stir fry|enchilada|passata) ?sauces?|sauce.*(pasta|simmer)|passata|bolognese|napoletana|arrabbiata|marinara'), word('beef|lasagne|spaghetti|penne|with|meal|pizza$'), 0, 350, { cup: 250, tbsp: 20 }, 'jar', 500],
  [word('sauces?|mayo|mayonnaise|aioli|dressings?|ketchup|mustard|relish|chutney|pesto|pastes?|vinegar|syrup|gravy|glaze|marinade|vinaigrette|sriracha|sambal|kecap|toppings?|kewpie|sugar|stevia|sweetener|cream|kimchi|sauerkraut|pickles?|capers|jalapenos|gherkins?|olives'), word('with .*|in .* sauce|pasta|noodles?|beans|chicken|beef|pork|fish|tuna|meal|rice|sparkling|soda|crisps|crackers?|potatoes|soft drink|lasagne|ale|ice|milk|juice|drinks?|water|cola(?! syrup)|coke'), 0, 905, { tbsp: 20, tsp: 5 }, 'jar'],

  [word('milk|juice|water|drinks?|cola|coke|coca|pepsi|lemonade|kombucha|soda|beer|ale|lager|cider|smoothies?|cordial|latte|iced|coffee|tea|energy|sprite|fanta|solo|mountain dew|gatorade|powerade|red bull|monster|v|tonic|ginger beer|shakes?|barista|sparkling|cappuccino|mocha|chai|up (and|&) go|nectar|sunkist|schweppes|kirks|wine|prosecco|seltzer|iced tea|mineral|flavoured milk|oak|dare|big m|punch|refresher|electrolyte|hydration|breaka|vodka|premix'), word('bread|sauce|cake|salad|jelly|tuna|chicken|rice|yoghurt|yogurt|soup|potatoes|cereal|chestnuts?|in (spring ?)?water|in .*juice|beans|peaches|pears|pineapple (slices|pieces)|tomatoes|prawns?|salmon|fish'), 0, 130, { glass: 250 }, 'drink'],

  [word('rice|quinoa|couscous|noodles?|pasta|spaghetti|penne|fettuccine|macaroni|spirals|fusilli|gnocchi|udon|vermicelli|linguine|lasagne sheets|barley|ravioli|tortellini|risoni|hokkien|rigatoni|farfalle|shells'), word('salad|meal|chicken|beef|pork|with|bowl|curry|fried|vinegar|bolognese|carbonara|bake|milk|risotto'), 0, 240, { cup: 160, bowl: 220 }],
  [word('rice|quinoa|couscous|noodles?|pasta|spaghetti|penne|fettuccine|macaroni|spirals|fusilli|vermicelli|linguine|barley|risoni|rigatoni|farfalle|shells|spaghettini|lentils?|chick ?peas?|beans'), word('chips|crackers?|snacks?|puffs|crisps|bites'), 280, 480, { 'dry cup': 100 }],
  [word('tofu|tempeh|seitan'), null, 60, 350, { slice: 60 }, 'block', 300],

  [word('apples?|oranges?|pears?|peach(es)?|nectarines?|bananas?|mandarins?|mango(es)?'), word('.*(chips|puree|sauce|pie|dried|squeez.*|pouch|with|and|&|custard|drink|flavour(ed)?|berry|crumble|pieces|diced|frozen|slices).*'), 30, 100, { piece: 150 }],
  [word('avocados?|avo'), word('chicken|sandwich|salad|roll|handroll|wrap|dip|oil|smashed'), 100, 230, { avocado: 140, tbsp: 20 }],
  [word('salad|slaw|coleslaw|tabouli|spinach|rocket|lettuce|kale|leaves|leaf'), word('dressing|pasta sauce|pie|dip'), 0, 60, { handful: 30, cup: 40 }],
  [word('salads?|slaw|coleslaw|tabouli|tabbouleh'), word('dressing'), 0, 300, { cup: 150, tbsp: 25 }, 'tub'],
  [word('sandwich(es)?|toasties?|panini'), null, 130, 350, { sandwich: 180 }],
  [word('vegetables?|veg|veggies|broccoli|broccolini|cauliflower|carrots?|peas|corn|beans|zucchini|pumpkin|mushrooms?|capsicum|stir ?fry|berries|blueberries|strawberries|raspberries|grapes|cherries|mango|pineapple|melon|watermelon|edamame|beetroot|potato(es)?|onions?|cabbage|asparagus|eggplant|celery|cucumbers?|tomato(es)?'), word('with|sauce|pie|curry|meal|chicken|beef|burger|juice|soup|bake|lasagne'), 0, 150, { cup: 140, handful: 60 }],
  [word('mince'), null, 80, 350, { handful: 125 }],
  [word('meals?|lasagne|lasagna|curry|bowl|risotto|bolognese|casserole|stew|stroganoff|carbonara|butter chicken|korma|tikka|masala|biryani|pad thai|stir ?fry|fried rice|nasi goreng|moussaka|dahl|dal|paella|cannelloni|shepherds?|cottage pie|lean cuisine|youfoodz|my muscle chef|with .*'), word('paste|sauce|kit|snack'), 40, 260, { plate: 350 }, 'meal'],
];

const CONTAINERS = ['tin', 'can', 'bottle', 'carton', 'jar', 'tub', 'loaf', 'pizza', 'block', 'meal', 'pack', 'small can'];
export const isContainer = (unit) => CONTAINERS.includes(unit);
// Sizes that come in whole numbers, so "serving 76 g" on bread means two 38 g slices.
const COUNTED = new Set(['slice', 'biscuit', 'cracker', 'cake', 'stick', 'piece', 'muffin', 'crumpet', 'bagel', 'wrap', 'roll', 'bun', 'sausage', 'rasher', 'patty', 'nugget', 'ball', 'egg', 'square', 'bar', 'finger', 'fillet', 'pie', 'tart', 'ice cream', 'scoop', 'donut', 'croissant', 'hash brown', 'sausage roll', 'spring roll', 'scone']);

// Adds everyday sizes to { serving, pack, g ... }. The most natural size comes first, and grams last.
export function household({ name, kcal, units }) {
  const text = name.toLowerCase().replace(/['’]/g, '');
  const rule = RULES.find(([yes, no, low, high]) => kcal >= low && kcal <= high && yes.test(text) && !(no && no.test(text)));
  const { g: _, serving, pack, ...label } = units;
  const [, , , , usual = {}, holder, holds] = rule ?? [];
  const sizes = {};

  for (const [unit, typical] of Object.entries(usual)) {
    // A label size for the same thing replaces the typical one; so does an even share of the label's serving.
    const n = COUNTED.has(unit) && serving ? Math.round(serving / typical) : 0;
    const share = n >= 1 && n <= 12 ? serving / n : 0;
    sizes[unit] = label[unit] ?? (share > typical * 0.6 && share < typical * 1.6 ? Math.round(share * 10) / 10 : typical);
  }
  const whole = {};
  // Beans and lentils are labelled drained, and about 60% of the tin is beans.
  const drained = holder === 'tin' && usual.cup === 170 ? 0.6 : 1;
  if (holder === 'drink') {
    if (pack >= 150) whole[[250, 330, 355, 375].includes(pack) ? 'can' : 'bottle'] = pack;
    else Object.assign(whole, { can: 375, bottle: 600 });
  } else if (holder === 'tin') {
    whole.tin = Math.round((pack && pack <= 850 ? pack : holds) * drained);
    if (!pack && holds >= 400) whole['small tin'] = Math.round((drained < 1 ? 125 : 220) * drained);
  } else if (pack) whole[holder && !(holder === 'loaf' && pack < 300) ? holder : 'pack'] = pack;
  else if (holds) whole[holder] = holds;
  if (pack > 850 && holder === 'tin') whole.pack = pack;

  // Something usually finished in one go comes before spoonfuls and cups of it.
  const single = holder === 'tin' || (holder === 'drink' && pack && pack <= 600) || (holder === 'tub' && (pack ?? holds) <= 200 && usual.cup) || holder === 'meal' && pack && pack <= 600;
  // The label's own piece ("1 patty") is the best guide of all.
  const { cup, tbsp, tsp, ...pieces } = label;
  const spoons = Object.fromEntries(Object.entries({ cup, tbsp, tsp }).filter(([, n]) => n));
  const out = single ? { ...pieces, ...whole, ...sizes } : { ...pieces, ...sizes, ...whole };
  Object.assign(out, Object.fromEntries(Object.entries(spoons).filter(([u]) => !(u in out))));
  if (!rule && !Object.keys(pieces).length) {
    // Nothing known about it: the label's serving, or the whole pack if that's a sensible amount to eat.
    if (serving) return { serving, ...out, g: 1 };
    return pack && pack <= 500 ? { ...out, g: 1 } : { serve: 100, ...out, g: 1 };
  }
  if (serving && !Object.values(pieces).includes(serving)) out.serving = serving;
  if (!Object.keys(out).length) out.serve = 100;
  return { ...out, g: 1 };
}
