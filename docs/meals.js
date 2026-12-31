// Common meals, made up of the foods in foods.js so each part can be changed after adding it.
// [name, parts, other words people search for]. A part is "food-id amount unit"; without a unit, the food's first one.
import { FOODS } from './foods.js';

const MEALS = {
  'Pub meals and takeaway': [
    ['Chicken parma, chips and salad', 'chicken-schnitzel 1, ham 2, mozzarella 1.5, tomato-pasta-sauce 0.25, hot-chips 1, salad-leaves 1, salad-dressing 1', 'parmi parmy parmigiana parmesan schnitty pub'],
    ['Chicken parma, no sides', 'chicken-schnitzel 1, ham 2, mozzarella 1.5, tomato-pasta-sauce 0.25', 'parmi parmy parmigiana parmesan schnitty pub'],
    ['Chicken schnitzel, chips and salad', 'chicken-schnitzel 1, hot-chips 1, salad-leaves 1, salad-dressing 1, gravy 0.25 cup', 'schnitty schnitzel pub'],
    ['Steak, chips and salad', 'beef-steak 1.25, hot-chips 1, salad-leaves 1, salad-dressing 1, olive-oil 2 tsp', 'pub steak frites fries'],
    ['Fish and chips', 'battered-fish 1, hot-chips 1.5, tomato-sauce 1', 'battered seafood takeaway'],
    ['Burger and chips', 'hamburger 1, hot-chips 1', 'hamburger cheeseburger beef fries'],
    ['Chicken burger and chips', 'bread-roll 1, chicken-schnitzel 0.75, salad-leaves 0.5, mayonnaise 1, hot-chips 1', 'fries'],
    ['Pizza, 3 slices', 'pizza 3', 'takeaway margherita pepperoni'],
    ['Kebab', 'kebab 1', 'doner souvlaki gyros yiros takeaway'],
    ['Fried chicken and chips', 'fried-chicken 2, hot-chips 1', 'kfc takeaway fries'],
    ['Charcoal chicken, chips and salad', 'roast-chicken 1.5, hot-chips 1, coleslaw 1', 'quarter chicken nandos peri takeaway'],
    ['Bangers and mash', 'sausage 2, mashed-potato 1, peas 0.5, gravy 0.25 cup', 'sausages mash'],
    ['Nachos with beef', 'corn-chips 3, beef-mince-regular 0.75, salsa 3, cheddar-cheese 2, sour-cream 2, guacamole 2', 'mexican corn chips'],
    ['Meat pie and sauce', 'meat-pie 1, tomato-sauce 1.5', 'aussie footy'],
    ['Sausage in bread', 'sausage 1, white-bread 1, onion 0.25, tomato-sauce 1', 'snag sizzle bunnings bbq barbecue'],
  ],
  Pasta: [
    ['Sausage pasta', 'pasta 1.25, sausage 1.5, tomato-pasta-sauce 0.5, olive-oil 2 tsp, parmesan 1', 'ragu penne rigatoni'],
    ['Creamy sausage pasta', 'pasta 1.25, sausage 1.5, creamy-pasta-sauce 0.5, spinach 1, parmesan 1', 'penne rigatoni cream'],
    ['Spaghetti bolognese', 'pasta 1.25, beef-mince-regular 1, tomato-pasta-sauce 0.5, parmesan 1', 'spag bol bolognaise mince ragu'],
    ['Spaghetti and meatballs', 'pasta 1.25, meatballs 5, tomato-pasta-sauce 0.5, parmesan 1', 'meatball'],
    ['Carbonara', 'pasta 1.25, bacon 2, egg 1, parmesan 2, cream 2', 'spaghetti bacon creamy'],
    ['Creamy chicken pasta', 'pasta 1.25, chicken-breast 0.75, creamy-pasta-sauce 0.5, mushrooms 0.5, parmesan 1', 'alfredo fettuccine boscaiola'],
    ['Chicken pesto pasta', 'pasta 1.25, chicken-breast 0.75, pesto 2, parmesan 1', 'basil'],
    ['Tuna pasta', 'pasta 1.25, tuna-canned 1.5, tomato-pasta-sauce 0.5, olive-oil 1 tsp', 'mornay bake'],
    ['Pasta with tomato sauce', 'pasta 1.25, tomato-pasta-sauce 0.75, parmesan 1', 'napoli napoletana vegetarian'],
    ['Prawn pasta', 'pasta 1.25, prawns 10, olive-oil 1, garlic 1, tomato 0.5', 'seafood linguine marinara'],
    ['Lasagne and salad', 'lasagne 1, salad-leaves 1, salad-dressing 1', 'lasagna beef'],
    ['Mac and cheese', 'mac-and-cheese 1.25', 'macaroni'],
    ['Gnocchi with tomato sauce', 'gnocchi 1, tomato-pasta-sauce 0.5, parmesan 1', 'napoli'],
    ['Mushroom risotto', 'risotto 1, mushrooms 0.5, parmesan 1', 'rice vegetarian'],
  ],
  'Curries, rice and noodles': [
    ['Butter chicken and rice', 'chicken-thigh 1.25, creamy-curry-sauce 0.75, white-rice 1.25', 'indian curry tikka masala'],
    ['Butter chicken, rice and naan', 'chicken-thigh 1.25, creamy-curry-sauce 0.75, white-rice 1, naan 1', 'indian curry tikka masala'],
    ['Thai green curry and rice', 'chicken-thigh 1.25, creamy-curry-sauce 0.75, green-beans 0.5, white-rice 1.25', 'red curry chicken coconut'],
    ['Beef curry and rice', 'beef-steak 0.75, curry-sauce 0.75, white-rice 1.25', 'massaman rendang'],
    ['Lentil dahl and rice', 'lentils 1 cup, curry-sauce 0.5, white-rice 1', 'dal dhal vegetarian vegan curry'],
    ['Chicken stir-fry and rice', 'chicken-breast 1, mixed-vegetables 1, oyster-sauce 1, soy-sauce 1, vegetable-oil 2 tsp, white-rice 1', 'stirfry stir fry vegetables'],
    ['Beef stir-fry and noodles', 'beef-steak 0.75, mixed-vegetables 1, oyster-sauce 1, soy-sauce 1, vegetable-oil 2 tsp, egg-noodles 1', 'stirfry stir fry hokkien'],
    ['Fried rice', 'fried-rice 1.25', 'nasi goreng chinese egg'],
    ['Pad thai', 'pad-thai 1', 'noodles chicken prawn'],
    ['Teriyaki chicken and rice', 'chicken-thigh 1.25, teriyaki-sauce 2, white-rice 1.25, broccoli 0.5', 'japanese donburi'],
    ['Salmon rice bowl', 'salmon 0.75, white-rice 1, edamame 0.5, avocado 0.25, cucumber 0.25, soy-sauce 1, mayonnaise 2 tsp', 'poke sushi bowl'],
    ['Sushi, 2 rolls', 'sushi-roll 2, soy-sauce 2 tsp', 'japanese hand roll'],
    ['Dumplings, 10', 'dumplings 10, soy-sauce 1', 'gyoza potstickers'],
    ['Pho', 'pho 1', 'vietnamese beef noodle soup'], ['Ramen', 'ramen 1', 'japanese noodle soup'], ['Laksa', 'laksa 1', 'malaysian noodle soup curry'],
  ],
  'Home-style dinners': [
    ['Chicken breast, rice and broccoli', 'chicken-breast 1, white-rice 1, broccoli 1.5, olive-oil 2 tsp', 'meal prep gym bro'],
    ['Steak, potato and vegetables', 'beef-steak 1, potato 1, mixed-vegetables 1, olive-oil 2 tsp', 'meat and three veg'],
    ['Salmon, potato and greens', 'salmon 1, potato 1, green-beans 1, olive-oil 2 tsp', 'fish vegetables'],
    ['Roast chicken and vegetables', 'roast-chicken 1.25, potato 1, pumpkin 0.5, green-beans 0.5, gravy 0.25 cup, olive-oil 2 tsp', 'sunday roast'],
    ['Roast lamb and vegetables', 'roast-lamb 1.25, potato 1, pumpkin 0.5, peas 0.5, gravy 0.25 cup, olive-oil 2 tsp', 'sunday roast'],
    ['Lamb chops, mash and peas', 'lamb-chop 2, mashed-potato 1, peas 0.5', 'cutlets'],
    ['Pork chop, mash and vegetables', 'pork-chop 1, mashed-potato 1, mixed-vegetables 1, olive-oil 1 tsp', ''],
    ['Tacos, 3', 'taco-shell 3, beef-mince-regular 0.75, cheddar-cheese 1, salad-leaves 0.5, salsa 2, sour-cream 1', 'mexican beef'],
    ['Burrito', 'burrito 1', 'mexican guzman beef chicken'],
    ['Burrito bowl', 'chicken-thigh 1, white-rice 1, black-beans 0.5 cup, corn 0.25 cup, salsa 2, guacamole 2, cheddar-cheese 1', 'mexican guzman chicken'],
    ['Chilli con carne and rice', 'beef-mince-regular 1, kidney-beans 0.5 cup, tomato-pasta-sauce 0.5, white-rice 1', 'mexican beans mince'],
    ['Shepherd’s pie', 'beef-mince-regular 1, mashed-potato 1, mixed-vegetables 0.5, gravy 0.25 cup, cheddar-cheese 0.5', 'cottage pie shepherds lamb'],
    ['Beef casserole and mash', 'beef-steak 0.75, mixed-vegetables 1, gravy 0.5 cup, mashed-potato 1', 'stew slow cooked'],
    ['Fish fingers, chips and peas', 'fish-fingers 5, hot-chips 1, peas 0.5, tomato-sauce 1', ''],
    ['Tofu stir-fry and rice', 'tofu-firm 1.25, mixed-vegetables 1, soy-sauce 1, vegetable-oil 2 tsp, white-rice 1', 'vegan vegetarian stirfry stir fry'],
    ['Pumpkin soup and bread', 'pumpkin-soup 1, sourdough-bread 1, butter 1 tsp', 'vegetarian'],
    ['Chicken noodle soup', 'chicken-noodle-soup 1.25', ''],
  ],
  'Lunch and salads': [
    ['Ham and cheese sandwich', 'white-bread 2, ham 2, cheddar-cheese 1, butter 2 tsp', 'sanga'],
    ['Ham and cheese toastie', 'white-bread 2, ham 2, cheddar-cheese 2, butter 2 tsp', 'toasted sandwich jaffle'],
    ['Chicken and salad sandwich', 'multigrain-bread 2, chicken-breast 0.5, salad-leaves 0.5, tomato 0.5, mayonnaise 1', 'sanga'],
    ['Tuna sandwich', 'multigrain-bread 2, tuna-canned 1.25, mayonnaise 1, salad-leaves 0.5', 'sanga'],
    ['BLT', 'white-bread 2, bacon 3, salad-leaves 0.5, tomato 0.5, mayonnaise 1', 'bacon lettuce tomato sandwich'],
    ['Chicken wrap', 'wrap 1, chicken-breast 0.75, salad-leaves 1, cheddar-cheese 1, mayonnaise 1', 'tortilla'],
    ['Falafel wrap', 'wrap 1, falafel 4, salad-leaves 1, tomato 0.5, hummus 2', 'vegetarian vegan'],
    ['Banh mi', 'banh-mi 1', 'vietnamese pork roll'],
    ['Chicken Caesar salad', 'chicken-breast 0.75, salad-leaves 2, bacon 1, egg 1, parmesan 2, salad-dressing 2', 'ceasar'],
    ['Greek salad with chicken', 'chicken-breast 0.75, salad-leaves 1.5, tomato 1, cucumber 0.5, feta 1.5, olive-oil 1', 'feta'],
    ['Tuna salad', 'tuna-canned 1.5, salad-leaves 2, tomato 1, cucumber 0.5, olive-oil 2 tsp', ''],
    ['Baked potato with beans and cheese', 'potato 1.5, baked-beans 0.5 cup, cheddar-cheese 1', 'jacket spud'],
    ['Sausage roll and sauce', 'sausage-roll 1, tomato-sauce 1', ''],
    ['Quiche and salad', 'quiche 1, salad-leaves 1, salad-dressing 1', 'egg bacon lorraine'],
  ],
  Breakfast: [
    ['Bacon and eggs on toast', 'bacon 2, egg 2, sourdough-bread 2, butter 2 tsp', 'fried eggs'],
    ['Big breakfast', 'bacon 2, egg 2, sausage 1, hash-brown 1, tomato 0.5, mushrooms 0.5, sourdough-bread 2, butter 2 tsp', 'full english'],
    ['Eggs on toast', 'egg 2, sourdough-bread 2, butter 2 tsp', 'poached fried'],
    ['Scrambled eggs on toast', 'egg 3, milk-full-cream 0.25, sourdough-bread 2, butter 1', ''],
    ['Avocado toast', 'sourdough-bread 2, avocado 0.5, feta 0.5', 'avo smashed'],
    ['Avocado toast with eggs', 'sourdough-bread 2, avocado 0.5, egg 2', 'avo smashed poached'],
    ['Eggs Benedict', 'english-muffin 1, ham 2, egg 2, hollandaise 2', 'benny'],
    ['Bacon and egg roll', 'bread-roll 1, bacon 2, egg 1, barbecue-sauce 1', 'brekkie burger'],
    ['Cheese and ham omelette', 'egg 3, ham 2, cheddar-cheese 1, butter 2 tsp', 'omelet'],
    ['Baked beans on toast', 'baked-beans 1 cup, wholemeal-bread 2, butter 2 tsp', ''],
    ['Porridge with banana', 'rolled-oats-dry 0.5, milk-full-cream 1, banana 1, honey 2 tsp', 'oats oatmeal'],
    ['Weet-Bix and milk', 'wheat-biscuit-cereal 3, milk-full-cream 0.75', 'weetbix cereal'],
    ['Muesli, yoghurt and berries', 'muesli 0.5, greek-yoghurt 1, berries 0.5', 'granola yogurt'],
    ['Peanut butter toast', 'wholemeal-bread 2, peanut-butter 2', 'pb'], ['Vegemite toast', 'white-bread 2, yeast-spread 1, butter 2 tsp', 'marmite'],
    ['Pancakes with maple syrup', 'pancake 3, maple-syrup 2, butter 1 tsp', 'hotcakes'],
    ['Acai bowl', 'acai-bowl 1', 'smoothie granola'],
    ['Protein shake with milk', 'protein-powder 1, milk-full-cream 1', 'whey'], ['Protein shake with water', 'protein-powder 1', 'whey'],
    ['Banana protein smoothie', 'protein-powder 1, milk-full-cream 1, banana 1, peanut-butter 1', 'shake whey'],
  ],
};

const readPart = (text) => {
  const [food, qty, ...unit] = text.trim().split(' ');
  return { food, qty: Number(qty), unit: unit.join(' ') || Object.keys(FOODS.get(food).units)[0] };
};
export const COMMON_MEALS = Object.entries(MEALS).flatMap(([group, rows]) => rows.map(([name, parts, also]) => ({ name, group, also, parts: parts.split(',').map(readPart) })));

const plain = (text) => text.toLowerCase().replace(/['’]/g, '').replace(/yogurt/g, 'yoghurt').replace(/[^a-z0-9]+/g, ' ');
const LINKS = new Set(['a', 'an', 'and', 'with', 'the', 'of', 'on', 'or', 'some']);
// Every word must start a word of the meal's name, group or other names. Matches on the name itself come first.
export function findMeals(text) {
  const words = plain(text).split(' ').filter((w) => w && !LINKS.has(w)).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w));
  const has = (label) => words.every((w) => ` ${plain(label)}`.includes(` ${w}`));
  const found = COMMON_MEALS.filter((m) => has(`${m.name} ${m.also} ${m.group}`));
  return [...found.filter((m) => has(m.name)), ...found.filter((m) => !has(m.name))];
}
