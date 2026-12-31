// Typical values per 100 g, for food as eaten: [name, kcal, protein g, { unit: grams }, cooked?]
// Cooked foods are listed without added fat; the cooking method adds that. The first unit is the default.
import { household, isContainer } from './sizes.js';

const G = { g: 1 };
const cup = (g) => ({ cup: g, ...G });
const spoon = (tbsp) => ({ tbsp, tsp: tbsp / 4, ...G }); // Australian tablespoon: 20 ml, 4 teaspoons

const FOOD = {
  'Meat and fish': [
    ['Chicken breast', 165, 31, { breast: 170, ...G }, 1], ['Chicken thigh', 200, 25, { thigh: 110, ...G }, 1], ['Chicken drumstick', 175, 27, { drumstick: 60, ...G }, 1],
    ['Chicken wings', 255, 24, { wing: 35, ...G }, 1], ['Turkey breast', 147, 30, { serve: 120, ...G }, 1], ['Beef mince, lean', 200, 27, { serve: 120, ...G }, 1],
    ['Beef mince, regular', 255, 25, { serve: 120, ...G }, 1], ['Beef steak', 205, 29, { steak: 200, ...G }, 1], ['Beef burger patty', 245, 24, { patty: 110, ...G }, 1],
    ['Lamb chop', 260, 26, { chop: 85, ...G }, 1], ['Roast lamb', 230, 27, { serve: 120, ...G }, 1], ['Pork chop', 210, 28, { chop: 140, ...G }, 1], ['Pulled pork', 230, 24, { serve: 120, ...G }],
    ['Sausage', 270, 15, { sausage: 75, ...G }, 1], ['Bacon', 270, 25, { rasher: 30, ...G }, 1], ['Ham', 115, 19, { slice: 25, ...G }],
    ['Salmon', 206, 22, { fillet: 150, ...G }, 1], ['White fish', 110, 23, { fillet: 150, ...G }, 1], ['Tuna, canned', 110, 25, { 'small can': 70, ...G }], ['Prawns', 99, 22, { prawn: 12, ...G }, 1],
    ['Crab', 90, 19, { serve: 100, ...G }, 1], ['Squid', 105, 18, { serve: 120, ...G }, 1], ['Octopus', 140, 26, { serve: 120, ...G }, 1], ['Mussels', 150, 22, { mussel: 8, ...G }, 1], ['Clams', 130, 22, { serve: 100, ...G }, 1],
    ['Scallops', 110, 20, { scallop: 25, ...G }, 1], ['Lobster', 95, 20, { serve: 120, ...G }, 1], ['Oysters', 80, 9.5, { oyster: 14, ...G }], ['Smoked salmon', 170, 22, { slice: 20, ...G }], ['Sardines', 205, 24, { tin: 85, ...G }],
    ['Anchovies', 210, 28, { fillet: 4, ...G }], ['Roast beef', 190, 29, { serve: 120, ...G }, 1], ['Roast pork', 240, 27, { serve: 120, ...G }, 1], ['Roast duck', 300, 21, { serve: 120, ...G }, 1], ['Beef brisket', 250, 29, { serve: 150, ...G }, 1],
    ['Pork belly', 430, 18, { serve: 120, ...G }, 1], ['Pork ribs', 320, 25, { serve: 200, ...G }, 1], ['Lamb shank', 220, 28, { shank: 220, ...G }, 1], ['Veal', 170, 30, { serve: 120, ...G }, 1], ['Kangaroo', 130, 28, { serve: 150, ...G }, 1],
    ['Pork mince', 255, 25, { serve: 120, ...G }, 1], ['Chicken mince', 190, 24, { serve: 120, ...G }, 1], ['Lamb mince', 270, 25, { serve: 120, ...G }, 1], ['Corned beef', 200, 25, { slice: 45, ...G }], ['Barbecue pork', 230, 24, { serve: 130, ...G }],
    ['Chorizo', 400, 22, { serve: 60, ...G }], ['Salami', 400, 22, { slice: 10, ...G }], ['Prosciutto', 230, 27, { slice: 15, ...G }],
  ],
  'Eggs, tofu and beans': [
    ['Egg', 147, 12.5, { egg: 52, ...G }, 1], ['Egg white', 52, 11, { 'egg white': 33, ...G }, 1], ['Tofu, firm', 144, 15, { serve: 120, ...G }, 1], ['Tempeh', 195, 20, { serve: 100, ...G }, 1],
    ['Baked beans', 90, 5, { tin: 420, 'small can': 220, ...cup(260) }], ['Chickpeas', 139, 7.5, { tin: 240, ...cup(165) }], ['Lentils', 116, 9, { tin: 240, ...cup(200) }], ['Black beans', 130, 8.8, { tin: 240, ...cup(170) }], ['Kidney beans', 125, 8.5, { tin: 240, ...cup(175) }], ['Edamame', 121, 12, cup(155)],
  ],
  'Rice, bread and grains': [
    ['White rice', 130, 2.7, { serve: 180, ...cup(160) }], ['Brown rice', 122, 2.7, { serve: 180, ...cup(195) }], ['Pasta', 157, 5.8, { serve: 220, ...cup(145) }], ['Egg noodles', 138, 4.5, { serve: 200, ...cup(160) }],
    ['Rice noodles', 108, 1.8, { serve: 200, ...cup(175) }], ['Quinoa', 120, 4.4, { serve: 160, ...cup(185) }], ['Couscous', 112, 3.8, { serve: 160, ...cup(155) }],
    ['White bread', 265, 9, { slice: 35, ...G }], ['Sourdough bread', 260, 9, { slice: 50, ...G }], ['Multigrain bread', 260, 10, { slice: 38, ...G }], ['Rye bread', 240, 8.5, { slice: 40, ...G }], ['Raisin toast', 280, 8, { slice: 35, ...G }], ['Wholemeal bread', 247, 11, { slice: 35, ...G }], ['Bread roll', 270, 9, { roll: 65, ...G }], ['Wrap', 300, 8, { wrap: 60, ...G }], ['Bagel', 265, 10, { bagel: 95, ...G }],
    ['English muffin', 225, 9, { muffin: 60, ...G }], ['Rolled oats, dry', 380, 13, cup(90)], ['Wheat biscuit cereal', 355, 12, { biscuit: 17, ...G }], ['Flake cereal', 370, 7, cup(30)], ['Muesli', 370, 10, cup(110)], ['Granola', 450, 10, cup(110)],
    ['Udon noodles', 110, 3, { serve: 220, ...G }], ['Soba noodles', 100, 5, { serve: 200, ...G }], ['Pita bread', 270, 9, { pita: 65, ...G }], ['Soft tortilla', 300, 8, { tortilla: 30, ...G }], ['Focaccia', 280, 8, { piece: 90, ...G }],
    ['Roti', 320, 7, { piece: 80, ...G }], ['Bao bun', 250, 7, { bun: 40, ...G }], ['Injera', 150, 4.5, { piece: 150, ...G }], ['Crumpet', 190, 6, { crumpet: 50, ...G }], ['Instant noodles', 440, 9.5, { packet: 85, ...G }],
  ],
  'Potatoes and vegetables': [
    ['Potato', 87, 2, { potato: 170, ...cup(150) }, 1], ['Sweet potato', 90, 2, { 'sweet potato': 200, ...cup(200) }, 1], ['Mashed potato', 110, 2, { serve: 200, ...cup(210) }], ['Hot chips', 290, 3.5, { serve: 150, ...G }],
    ['Asparagus', 22, 2.4, { spear: 16, ...G }, 1], ['Avocado', 160, 2, { avocado: 140, ...G }], ['Beetroot', 44, 1.7, { beetroot: 80, ...cup(170) }, 1], ['Broccoli', 35, 2.5, cup(90), 1], ['Cabbage', 25, 1.3, cup(80), 1],
    ['Capsicum', 28, 1, { capsicum: 150, ...cup(145) }, 1], ['Carrot', 41, 0.9, { carrot: 70, ...cup(130) }, 1], ['Cauliflower', 25, 2, cup(110), 1], ['Corn', 96, 3.4, { cob: 100, ...cup(155) }, 1], ['Cucumber', 15, 0.7, { cucumber: 300, ...cup(120) }],
    ['Eggplant', 30, 1, { eggplant: 300, ...cup(95) }, 1], ['Green beans', 31, 1.8, cup(110), 1], ['Mixed vegetables', 50, 2.5, cup(140), 1], ['Mushrooms', 25, 3, cup(80), 1], ['Onion', 40, 1.1, { onion: 110, ...cup(160) }, 1],
    ['Peas', 81, 5.4, cup(150), 1], ['Pumpkin', 45, 1.3, cup(200), 1], ['Salad leaves', 16, 1.3, cup(40)], ['Spinach', 23, 2.9, cup(30), 1], ['Tomato', 18, 0.9, { tomato: 120, ...cup(180) }, 1], ['Zucchini', 17, 1.2, { zucchini: 200, ...cup(125) }, 1],
    ['Kimchi', 20, 1.5, { serve: 50, ...G }], ['Olives', 150, 1, { olive: 5, ...G }], ['Sun-dried tomatoes', 210, 5, { serve: 25, ...G }],
  ],
  Fruit: [
    ['Apple', 52, 0.3, { apple: 180, ...G }], ['Banana', 89, 1.1, { banana: 118, ...G }], ['Berries', 50, 0.8, cup(145)], ['Grapes', 69, 0.7, cup(150)], ['Kiwi fruit', 61, 1.1, { kiwi: 70, ...G }], ['Mango', 60, 0.8, { mango: 200, ...cup(165) }],
    ['Pineapple', 50, 0.5, cup(165)],
    ['Orange', 47, 0.9, { orange: 140, ...G }], ['Pear', 57, 0.4, { pear: 175, ...G }], ['Strawberries', 32, 0.7, cup(150)], ['Watermelon', 30, 0.6, cup(150)],
  ],
  'Dairy and alternatives': [
    ['Ricotta', 150, 9.5, cup(250)], ['Brie', 340, 20, { serve: 30, ...G }], ['Paneer', 300, 19, { serve: 80, ...G }, 1], ['Custard', 100, 3.3, cup(260)],

    ['Milk, full cream', 62, 3.3, cup(255)], ['Milk, skim', 36, 3.5, cup(255)], ['Soy milk', 45, 3.3, cup(255)], ['Almond milk', 18, 0.6, cup(255)], ['Oat milk', 48, 1, cup(255)],
    ['Greek yoghurt', 97, 9, { 'small tub': 170, ...cup(260) }], ['High-protein yoghurt', 62, 10, { 'small tub': 160, ...cup(260) }], ['Flavoured yoghurt', 95, 4, { 'small tub': 160, ...cup(260) }],
    ['Cheddar cheese', 403, 24, { slice: 20, ...G }], ['Cottage cheese', 98, 11, cup(220)], ['Feta', 265, 14, { serve: 30, ...G }], ['Halloumi', 320, 22, { slice: 30, ...G }, 1], ['Mozzarella', 290, 22, { serve: 30, ...G }], ['Parmesan', 400, 36, spoon(8)], ['Ice cream', 207, 3.5, { scoop: 65, ...G }],
  ],
  'Nuts, snacks and protein': [
    ['Almonds', 590, 21, { handful: 30, ...G }], ['Cashews', 570, 18, { handful: 30, ...G }], ['Peanuts', 575, 26, { handful: 30, ...G }], ['Walnuts', 655, 15, { handful: 30, ...G }], ['Peanut butter', 595, 24, spoon(20)], ['Chia seeds', 486, 17, spoon(13)],
    ['Protein powder', 390, 78, { scoop: 30, ...G }], ['Protein bar', 360, 33, { bar: 60, ...G }], ['Muesli bar', 430, 7, { bar: 32, ...G }], ['Chocolate', 540, 7, { square: 10, ...G }], ['Biscuit', 480, 6, { biscuit: 14, ...G }], ['Potato crisps', 530, 6.5, { 'small packet': 45, ...G }],
    ['Rice cake', 385, 8, { cake: 9, ...G }], ['Cracker', 440, 9, { cracker: 5, ...G }], ['Popcorn', 480, 9, cup(10)], ['Beef jerky', 290, 42, { serve: 25, ...G }], ['Bliss ball', 420, 9, { ball: 30, ...G }],
    ['Dried fruit', 290, 2.5, { handful: 30, ...G }], ['Lollies', 340, 3, { handful: 30, ...G }],
  ],
  'Prepared dishes': [
    ['Chicken schnitzel', 245, 19, { schnitzel: 180, ...G }], ['Roast chicken', 215, 26, { serve: 130, ...G }], ['Meatballs', 230, 16, { meatball: 30, ...G }], ['Battered fish', 230, 14, { piece: 150, ...G }], ['Fish fingers', 215, 13, { finger: 25, ...G }], ['Falafel', 300, 12, { ball: 28, ...G }],
    ['Lasagne', 140, 8, { serve: 350, ...G }], ['Mac and cheese', 170, 7, { serve: 300, ...G }], ['Gnocchi', 160, 4, { serve: 250, ...G }], ['Risotto', 145, 4, { serve: 350, ...G }], ['Fried rice', 170, 5.5, { serve: 300, ...cup(160) }], ['Pad thai', 165, 8, { serve: 400, ...G }],
    ['Pho', 60, 4.5, { bowl: 700, ...G }], ['Ramen', 95, 5, { bowl: 600, ...G }], ['Laksa', 105, 5.5, { bowl: 600, ...G }], ['Pumpkin soup', 55, 1.2, { bowl: 350, ...G }], ['Chicken noodle soup', 45, 3, { bowl: 350, ...G }],
    ['Dumplings', 200, 9, { dumpling: 22, ...G }], ['Kebab', 205, 11, { kebab: 380, ...G }], ['Burrito', 190, 9, { burrito: 400, ...G }], ['Banh mi', 215, 11, { roll: 280, ...G }], ['Sausage roll', 290, 9, { 'sausage roll': 120, ...G }], ['Quiche', 240, 9, { slice: 150, ...G }],
    ['Coleslaw', 120, 1.3, { serve: 120, ...G }], ['Potato salad', 140, 2, { serve: 150, ...G }], ['Hash brown', 220, 2.5, { 'hash brown': 60, ...G }], ['Naan', 290, 9, { piece: 90, ...G }], ['Taco shell', 470, 7, { shell: 13, ...G }], ['Corn chips', 490, 6.5, { handful: 25, ...G }],
    ['Pancake', 225, 6.5, { pancake: 60, ...G }], ['Croissant', 405, 8.5, { croissant: 60, ...G }], ['Acai bowl', 130, 2, { bowl: 400, ...G }],
    ['Salmon and avocado sushi roll', 165, 5.5, { roll: 110, piece: 20, ...G }], ['Teriyaki chicken sushi roll', 160, 7, { roll: 110, piece: 20, ...G }], ['Crispy chicken sushi roll', 195, 7, { roll: 110, piece: 20, ...G }], ['Teriyaki beef sushi roll', 165, 6.5, { roll: 110, piece: 20, ...G }], ['Tuna mayo sushi roll', 170, 7, { roll: 110, piece: 20, ...G }],
    ['Spicy tuna sushi roll', 155, 7.5, { roll: 110, piece: 20, ...G }], ['Salmon sushi roll', 150, 7, { roll: 110, piece: 20, ...G }], ['California sushi roll', 145, 4.5, { roll: 110, piece: 20, ...G }], ['Prawn tempura sushi roll', 185, 5.5, { roll: 110, piece: 20, ...G }], ['Avocado sushi roll', 150, 2.7, { roll: 110, piece: 20, ...G }],
    ['Cucumber sushi roll', 118, 2.5, { roll: 110, piece: 20, ...G }], ['Vegetable sushi roll', 130, 2.7, { roll: 110, piece: 20, ...G }], ['Salmon nigiri', 165, 8.5, { piece: 35, ...G }], ['Tuna nigiri', 145, 10, { piece: 35, ...G }], ['Prawn nigiri', 140, 8, { piece: 35, ...G }],
    ['Inari', 190, 5.5, { piece: 50, ...G }], ['Salmon sashimi', 200, 20, { slice: 15, ...G }], ['Tuna sashimi', 115, 25, { slice: 15, ...G }], ['Onigiri', 160, 4, { onigiri: 110, ...G }], ['Karaage chicken', 250, 18, { piece: 35, ...G }],
    ['Tempura prawns', 240, 10, { prawn: 28, ...G }], ['Tempura vegetables', 220, 3, { piece: 28, ...G }], ['Okonomiyaki', 180, 7.5, { serve: 300, ...G }], ['Takoyaki', 190, 7, { ball: 28, ...G }], ['Miso soup', 18, 1.3, { bowl: 250, ...G }],
    ['Crumbed pork cutlet', 265, 20, { cutlet: 160, ...G }], ['Sweet and sour pork', 210, 9, { serve: 300, ...G }], ['Honey chicken', 250, 11, { serve: 250, ...G }], ['Mapo tofu', 130, 9, { serve: 300, ...G }], ['Chow mein', 150, 7.5, { serve: 350, ...G }],
    ['Singapore noodles', 150, 7, { serve: 350, ...G }], ['Peking duck pancake', 220, 11, { pancake: 70, ...G }], ['Prawn dumplings', 165, 8, { dumpling: 25, ...G }], ['Soup dumplings', 215, 9.5, { dumpling: 25, ...G }], ['Pork bun', 240, 8, { bun: 80, ...G }],
    ['Spring roll', 240, 5, { roll: 50, ...G }], ['Dim sim', 215, 9, { 'dim sim': 50, ...G }], ['Wonton soup', 50, 3.8, { bowl: 500, ...G }], ['Congee', 45, 1.5, { bowl: 400, ...G }], ['Hot and sour soup', 40, 3, { bowl: 350, ...G }],
    ['Pad see ew', 165, 8, { serve: 400, ...G }], ['Drunken noodles', 165, 8, { serve: 400, ...G }], ['Tom yum soup', 35, 2, { bowl: 450, ...G }], ['Tom kha soup', 80, 6, { bowl: 450, ...G }], ['Larb', 140, 16, { serve: 200, ...G }],
    ['Green papaya salad', 65, 2, { serve: 200, ...G }], ['Thai fish cake', 190, 12, { cake: 40, ...G }], ['Chicken skewer', 180, 24, { skewer: 50, ...G }], ['Curry puff', 300, 6, { puff: 50, ...G }], ['Rice paper roll', 115, 6, { roll: 90, ...G }],
    ['Banh xeo', 200, 7, { serve: 250, ...G }], ['Mee goreng', 165, 7, { serve: 350, ...G }], ['Nasi lemak', 190, 8, { plate: 400, ...G }], ['Char kway teow', 185, 8, { serve: 380, ...G }], ['Hainanese chicken rice', 165, 10, { plate: 420, ...G }],
    ['Bibimbap', 135, 6.5, { bowl: 500, ...G }], ['Bulgogi', 195, 18, { serve: 150, ...G }], ['Korean fried chicken', 280, 17, { piece: 60, ...G }], ['Japchae', 150, 4.5, { serve: 300, ...G }], ['Kimbap', 160, 5, { roll: 220, ...G }],
    ['Tteokbokki', 165, 4, { serve: 300, ...G }], ['Kimchi pancake', 175, 5, { serve: 200, ...G }], ['Biryani', 165, 8, { serve: 350, ...G }], ['Tandoori chicken', 165, 25, { piece: 110, ...G }], ['Palak paneer', 150, 7, { serve: 250, ...G }],
    ['Masala dosa', 170, 4, { dosa: 250, ...G }], ['Idli', 135, 4.5, { idli: 45, ...G }], ['Samosa', 270, 5, { samosa: 80, ...G }], ['Pakora', 270, 7, { piece: 35, ...G }], ['Quesadilla', 270, 14, { quesadilla: 200, ...G }],
    ['Enchilada', 165, 9.5, { enchilada: 160, ...G }], ['Refried beans', 95, 5.5, { serve: 125, ...G }], ['Empanada', 280, 9, { empanada: 110, ...G }], ['Cheese bread ball', 330, 7.5, { ball: 25, ...G }], ['Coxinha', 250, 10, { coxinha: 90, ...G }],
    ['Chicken souvlaki wrap', 195, 13, { wrap: 330, ...G }], ['Lamb souvlaki wrap', 215, 12, { wrap: 330, ...G }], ['Chicken kebab', 190, 12.5, { kebab: 380, ...G }], ['Halal snack pack', 225, 10, { serve: 550, ...G }], ['Lamb kofta', 235, 18, { kofta: 60, ...G }],
    ['Moussaka', 150, 7.5, { serve: 350, ...G }], ['Spanakopita', 255, 8, { piece: 130, ...G }], ['Tabbouleh', 120, 2.5, { serve: 120, ...G }], ['Dolmades', 150, 2.5, { piece: 30, ...G }], ['Shakshuka', 85, 5.5, { serve: 300, ...G }],
    ['Pide', 250, 12, { pide: 280, ...G }], ['Gozleme', 235, 10, { gozleme: 230, ...G }], ['Pierogi', 195, 6, { pierogi: 35, ...G }], ['Garlic bread', 340, 8, { slice: 30, ...G }], ['Calzone', 255, 11, { calzone: 330, ...G }],
    ['Arancini', 210, 6, { ball: 70, ...G }], ['Vegetable lasagne', 120, 5.5, { serve: 350, ...G }], ['Ravioli', 185, 8.5, { serve: 250, ...G }], ['Tortellini', 205, 9, { serve: 250, ...G }], ['Cannelloni', 140, 7, { serve: 350, ...G }],
    ['Cheeseburger', 265, 14, { burger: 200, ...G }], ['Hot dog', 270, 10, { 'hot dog': 120, ...G }], ['Chicken nuggets', 280, 15, { nugget: 18, ...G }], ['Chicken Kiev', 255, 15, { kiev: 175, ...G }], ['Chicken pie', 245, 9, { pie: 180, ...G }],
    ['Pastie', 265, 7, { pastie: 175, ...G }], ['Party pie', 260, 8, { pie: 45, ...G }], ['Veggie patty', 190, 9, { patty: 100, ...G }], ['Rissole', 220, 18, { rissole: 80, ...G }], ['Beef Wellington', 270, 14, { slice: 220, ...G }],
    ['Salt and pepper squid', 220, 14, { serve: 180, ...G }], ['Crab cake', 210, 14, { cake: 90, ...G }], ['Zucchini slice', 190, 10, { slice: 130, ...G }], ['Corn fritter', 200, 6, { fritter: 60, ...G }], ['Potato wedges', 210, 3, { serve: 150, ...G }],
    ['Sweet potato chips', 230, 2.2, { serve: 150, ...G }], ['Onion rings', 330, 4.5, { ring: 15, ...G }], ['Potato cake', 250, 3, { cake: 80, ...G }], ['Potato bake', 145, 3.5, { serve: 200, ...G }], ['Mozzarella stick', 300, 13, { stick: 28, ...G }],
    ['Chicken and corn soup', 50, 3.5, { bowl: 350, ...G }], ['Tomato soup', 55, 1.2, { bowl: 350, ...G }], ['Minestrone', 45, 2, { bowl: 350, ...G }], ['Potato and leek soup', 65, 1.5, { bowl: 350, ...G }], ['Pea and ham soup', 65, 4.8, { bowl: 350, ...G }],
    ['Lentil soup', 65, 4, { bowl: 350, ...G }], ['Mushroom soup', 70, 1.7, { bowl: 350, ...G }], ['Beef and vegetable soup', 50, 4, { bowl: 350, ...G }], ['Seafood chowder', 85, 5, { bowl: 350, ...G }], ['Breakfast burrito', 215, 11, { burrito: 260, ...G }],
    ['Bircher muesli', 140, 5, { bowl: 250, ...G }], ['Waffle', 300, 7, { waffle: 75, ...G }], ['French toast', 230, 8.5, { slice: 75, ...G }], ['Crepe', 200, 7, { crepe: 70, ...G }],
  ],
  'Desserts and baking': [
    ['Apple pie', 250, 2.5, { slice: 140, ...G }], ['Apple crumble', 210, 2, { serve: 180, ...G }], ['Baklava', 430, 6, { piece: 50, ...G }], ['Banana bread', 330, 5, { slice: 90, ...G }], ['Blueberry muffin', 375, 5.5, { muffin: 110, ...G }],
    ['Brigadeiro', 400, 6, { piece: 18, ...G }], ['Brownie', 430, 5.5, { brownie: 70, ...G }], ['Cannoli', 350, 7, { cannoli: 80, ...G }], ['Carrot cake', 390, 4.5, { slice: 100, ...G }], ['Cheesecake', 330, 6, { slice: 120, ...G }],
    ['Chocolate biscuit', 500, 5, { biscuit: 18, ...G }], ['Chocolate cake', 380, 5, { slice: 90, ...G }], ['Chocolate mousse', 290, 4.5, { serve: 100, ...G }], ['Churros', 400, 5, { churro: 35, ...G }], ['Cookie', 480, 5.5, { cookie: 50, ...G }],
    ['Creme brulee', 290, 4.5, { serve: 120, ...G }], ['Custard tart', 290, 5, { tart: 60, ...G }], ['Doughnut', 410, 6, { doughnut: 65, ...G }], ['Fruit salad', 52, 0.7, cup(165)], ['Gelato', 200, 3.5, { scoop: 70, ...G }],
    ['Gulab jamun', 320, 5, { piece: 45, ...G }], ['Lamington', 330, 4.5, { lamington: 70, ...G }], ['Mango sticky rice', 180, 2.5, { serve: 250, ...G }], ['Mochi ice cream', 235, 3, { piece: 40, ...G }], ['Panna cotta', 260, 3, { serve: 130, ...G }],
    ['Pavlova', 260, 3, { slice: 110, ...G }], ['Rice pudding', 130, 3.5, { serve: 200, ...G }], ['Scone', 345, 7.5, { scone: 70, ...G }], ['Sticky date pudding', 330, 3.5, { serve: 150, ...G }], ['Tiramisu', 290, 5, { serve: 130, ...G }],
  ],
  'Takeaway and drinks': [
    ['Pizza', 265, 11, { slice: 105, pizza: 840, ...G }], ['Hamburger', 250, 13, { burger: 220, ...G }], ['Meat pie', 240, 8.5, { pie: 175, ...G }], ['Sushi roll', 145, 5.5, { roll: 110, piece: 20, ...G }], ['Fried chicken', 270, 22, { piece: 110, ...G }],
    ['Flat white or latte', 55, 3, cup(240)], ['Orange juice', 45, 0.7, { glass: 250, ...G }], ['Soft drink', 42, 0, { can: 375, ...G }], ['Beer', 43, 0.5, { can: 375, ...G }], ['Wine', 83, 0.1, { glass: 150, ...G }],
    ['Margherita pizza', 245, 11, { slice: 105, pizza: 840, ...G }], ['Pepperoni pizza', 285, 12, { slice: 105, pizza: 840, ...G }], ['Hawaiian pizza', 245, 11.5, { slice: 105, pizza: 840, ...G }], ['Meat lovers pizza', 285, 13.5, { slice: 105, pizza: 840, ...G }], ['Supreme pizza', 255, 11.5, { slice: 105, pizza: 840, ...G }],
    ['Barbecue chicken pizza', 250, 13, { slice: 105, pizza: 840, ...G }], ['Vegetarian pizza', 230, 9.5, { slice: 105, pizza: 840, ...G }], ['Prawn pizza', 235, 12, { slice: 105, pizza: 840, ...G }], ['Fruit smoothie', 65, 2, { glass: 400, ...G }], ['Milkshake', 110, 3.5, { glass: 400, ...G }],
    ['Iced coffee', 75, 3.2, { glass: 400, ...G }], ['Hot chocolate', 80, 3.5, cup(240)], ['Chai latte', 75, 3, cup(240)], ['Bubble tea', 75, 0.6, cup( 500)], ['Spirits', 210, 0, { shot: 30, ...G }],
  ],
};
const EXTRA = {
  'Oils and spreads': [['Olive oil', 884, 0, spoon(18)], ['Vegetable oil', 884, 0, spoon(18)], ['Butter', 717, 0.9, spoon(18)], ['Cream cheese', 340, 6, spoon(20)], ['Honey', 304, 0.3, spoon(28)], ['Jam', 260, 0.4, spoon(26)], ['Maple syrup', 260, 0, spoon(26)], ['Yeast spread', 190, 25, { tsp: 5, ...G }], ['Sugar', 387, 0, { tsp: 4, ...G }], ['Chocolate spread', 540, 6, spoon(20)]],
  Sauces: [
    ['Aioli', 680, 1, spoon(19)], ['Barbecue sauce', 170, 0.8, spoon(23)], ['Coconut milk', 190, 1.9, { ...cup(250), tin: 400, g: 1 }], ['Cream', 340, 2, { ...spoon(20), ...cup(250) }], ['Creamy pasta sauce', 170, 2.5, cup(250)], ['Curry sauce', 120, 2, cup(250)], ['Creamy curry sauce', 150, 2.5, cup(250)], ['Hollandaise', 480, 2.5, spoon(20)], ['Gravy', 45, 1, { ...spoon(20), ...cup(250) }], ['Guacamole', 155, 2, spoon(20)],
    ['Hummus', 240, 7.5, spoon(20)], ['Mayonnaise', 680, 1, spoon(19)], ['Mustard', 80, 4, spoon(20)], ['Oyster sauce', 90, 1.5, spoon(23)], ['Pesto', 460, 5, spoon(20)], ['Baba ganoush', 150, 2.5, spoon(20)], ['Hoisin sauce', 220, 3.3, spoon(24)], ['Raita', 60, 3.5, spoon(20)], ['Satay sauce', 230, 7, spoon(22)], ['Tartare sauce', 400, 1, spoon(20)], ['Salad dressing', 300, 0.5, spoon(20)], ['Salsa', 35, 1.5, spoon(20)], ['Sour cream', 195, 2.5, spoon(20)],
    ['Soy sauce', 55, 8, spoon(22)], ['Sriracha', 93, 2, spoon(22)], ['Sweet chilli sauce', 200, 0.5, spoon(24)], ['Tahini', 600, 17, spoon(20)], ['Teriyaki sauce', 100, 5, spoon(23)], ['Tomato pasta sauce', 55, 1.6, cup(250)], ['Tomato sauce', 110, 1.2, spoon(22)], ['Tzatziki', 100, 4, spoon(20)], ['Vinegar', 40, 0, spoon(20)],
  ],
  'Herbs and flavours': [['Dried herbs', 270, 10, { tsp: 1 }], ['Fresh herbs', 25, 2.5, { tbsp: 3, ...G }], ['Spices', 300, 13, { tsp: 2.5 }], ['Garlic', 149, 6.4, { clove: 4, ...G }], ['Ginger', 80, 1.8, { tsp: 3, ...G }], ['Chilli', 40, 2, { chilli: 15, ...G }], ['Lemon juice', 25, 0.4, spoon(20)], ['Salt and pepper', 0, 0, { pinch: 1 }]],
};

const list = (groups, kind) => Object.entries(groups).flatMap(([group, rows]) => rows.map(([name, kcal, protein, units, cooked]) => ({
  id: name.toLowerCase().replace(/[^a-z]+/g, '-'), name, group, kind, kcal, protein, units, cooked: Boolean(cooked),
})));
export const FOODS = new Map([...list(FOOD, 'food'), ...list(EXTRA, 'extra')].map((f) => [f.id, f]));

// Other names people search for.
const ALSO = {
  courgette: 'zucchini', aubergine: 'eggplant', shrimp: 'prawns', pepper: 'capsicum', yogurt: 'yoghurt', fries: 'hot chips', ketchup: 'tomato sauce', bbq: 'barbecue', vegemite: 'yeast spread', marmite: 'yeast spread',
  basil: 'herbs', parsley: 'herbs', coriander: 'herbs', rosemary: 'herbs', thyme: 'herbs', oregano: 'herbs', dill: 'herbs', mint: 'herbs', chives: 'herbs', paprika: 'spices', cumin: 'spices', turmeric: 'spices', cinnamon: 'spices',
  whey: 'protein powder', tortilla: 'wrap', toast: 'bread', ground: 'mince', oatmeal: 'oats', porridge: 'oats', cod: 'white fish', barramundi: 'white fish', snapper: 'white fish', coke: 'soft drink', cappuccino: 'latte', weetbix: 'wheat biscuit', lasagna: 'lasagne', gyoza: 'dumplings', lettuce: 'salad', rocket: 'salad', yam: 'sweet potato',
};
const stem = (w) => (w.length > 5 ? w.replace(/(ies|es|s|y)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w);
export function findFoods(text, kind) {
  const words = text.toLowerCase().split(/[^a-z]+/).filter(Boolean);
  const list = [...FOODS.values()].filter((f) => f.kind === kind);
  const by = (label) => list.filter((f) => words.every((w) => label(f).toLowerCase().includes(ALSO[w] ?? stem(w))));
  const named = by((f) => f.name);
  return named.length ? named : by((f) => f.group);
}

// --- The full lists: everyday foods (FSANZ) and supermarket products (Open Food Facts). See data/LICENSE.md. ---

const plain = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').replace(/yogh?urt/g, 'yoghurt');
// Words are matched from their start; joining across hyphens lets "weetbix" find Weet-Bix.
const indexed = (name) => {
  const text = plain(name);
  const joined = text.includes('-') ? ` ${text.replace(/-/g, '').replace(/[^a-z0-9.%]+/g, ' ')}` : '';
  return ` ${text.replace(/[^a-z0-9.%]+/g, ' ')}${joined} `;
};
export const nameOf = (row) => row.slice(0, row.indexOf('\t'));
export const indexNames = (names) => names.map(indexed);
export function parseList(text) {
  const rows = text.split('\n').filter(Boolean);
  return { rows, index: indexNames(rows.map(nameOf)) };
}
export function readRow(row, kind = 'food') {
  const [name, kcal, protein, ...rest] = row.split('\t');
  const units = {};
  let cooked = false;
  for (const r of rest) {
    if (r === '+') { cooked = true; continue; }
    const at = r.lastIndexOf('=');
    units[r.slice(0, at)] = Number(r.slice(at + 1));
  }
  return { name, kind, kcal: Number(kcal), protein: Number(protein), units: { ...units, g: 1 }, cooked };
}
const NICK = { coke: 'coca cola', maccas: 'mcdonalds', woolies: 'woolworths', shrimp: 'prawn', zucchinis: 'zucchini', courgette: 'zucchini', aubergine: 'eggplant', cilantro: 'coriander', ketchup: 'tomato sauce', arugula: 'rocket', garbanzo: 'chickpea', bbq: 'barbecue' };

// Every word must match. Whole words count for more, then a match at the start; ties go to the shorter name, then the list's own order.
// skip: names to leave out, because they've been edited or deleted.
export function searchList({ rows, index }, text, limit = 40, skip = new Set()) {
  const words = plain(text).replace(/-/g, ' ').split(/[^a-z0-9.%]+/).filter(Boolean);
  if (!words.length) return { total: 0, hits: [] };
  const tests = words.map((w) => [w, ...(NICK[w] ? [NICK[w]] : []), ...(stem(w) !== w ? [stem(w)] : [])]);
  const found = [];
  for (let i = 0; i < index.length; i++) {
    const s = index[i];
    let score = 0;
    for (const options of tests) {
      let best = 0;
      for (const w of options) {
        if (s.includes(` ${w} `) || s.includes(` ${w}s `)) { best = s.startsWith(` ${w}`) ? 3 : 2; break; }
        if (!best && s.includes(` ${w}`)) best = 1;
      }
      if (!best) { score = 0; break; }
      score += best;
    }
    if (score && !(skip.size && skip.has(nameOf(rows[i])))) found.push([score, s.split(' ').length, i]);
  }
  found.sort((a, b) => b[0] - a[0] || a[1] - b[1] || a[2] - b[2]);
  return { total: found.length, hits: found.slice(0, limit).map((x) => x[2]) };
}

export const lists = { state: 'idle', foods: null, products: null };
let loading = null;
export function loadLists() {
  if (lists.state === 'ready') return Promise.resolve();
  lists.state = 'loading';
  loading ??= Promise.all(['foods', 'products'].map(async (name) => {
    const res = await fetch(`data/${name}.txt`);
    if (!res.ok) throw new Error(name);
    lists[name] = parseList(await res.text());
  })).then(() => { lists.state = 'ready'; }, () => { lists.state = 'failed'; }).finally(() => { loading = null; });
  return loading;
}

export const SERVES = { small: ['Small', 0.75], average: ['Average', 1], large: ['Large', 1.3] };
// Extra kcal per 100 g, from the oil or fat each method usually adds.
export const COOKING = {
  none: ['Not cooked', 0], steamed: ['Steamed, boiled or poached', 0], microwaved: ['Microwaved', 0], grilled: ['Grilled or barbecued', 10], airfried: ['Air fried', 10],
  baked: ['Baked or roasted', 20], slow: ['Slow cooked', 10], fried: ['Pan fried or stir-fried', 35], deepfried: ['Deep fried', 90],
};
// Measured units stay the same size; pieces and serves vary with the serve size.
const MEASURED = new Set(['g', 'small tin', 'dry cup', 'cup', 'tbsp', 'tsp', 'can', 'small can', 'small tub', 'small packet', 'scoop', 'bar', 'pinch', 'serving', 'pack']);
const FATS = new Set(['olive-oil', 'vegetable-oil', 'butter']);
// Foods from the full lists are copied into the meal, so it stays the same if the lists change.
export const foodOf = (part) => {
  const item = part.item;
  // Meals saved when only grams were offered get everyday sizes too.
  return item && Object.keys(item.units).join() === 'g' ? { ...item, units: household(item) } : item ?? FOODS.get(part.food);
};
const isFat = (p) => FATS.has(p.food) || /^(oil|butter|ghee|margarine|dripping)\b|\b(oil|butter|ghee)$/i.test(p.item && !/(peanut|nut|almond|cashew) butter/i.test(p.item.name) ? p.item.name : '');

export const grams = (part, serve) => {
  const f = foodOf(part);
  const size = f?.kind === 'food' && !MEASURED.has(part.unit) && !isContainer(part.unit) ? SERVES[serve]?.[1] ?? 1 : 1;
  return (f?.units[part.unit] ?? 0) * (Number(part.qty) || 0) * size;
};

// parts: [{ food, qty, unit }] from the table above, [{ item, qty, unit }] from the full lists, or [{ name, kcal, protein }] typed in by the user.
export function estimate(parts, serve = 'average', cook = 'none') {
  // If the cooking oil is listed, don't count it twice. Deep frying soaks up more than anyone lists.
  const listedFat = parts.some(isFat);
  const added = listedFat && cook !== 'deepfried' ? 0 : COOKING[cook]?.[1] ?? 0;
  const each = parts.map((p) => {
    if (!p.food && !p.item) return { kcal: Number(p.kcal) || 0, protein: Number(p.protein) || 0 };
    const f = foodOf(p);
    if (!f) return { kcal: 0, protein: 0 };
    const g = grams(p, serve) / 100;
    return { kcal: g * (f.kcal + (f.cooked ? added : 0)), protein: g * f.protein };
  });
  const sum = (key) => each.reduce((n, x) => n + x[key], 0);
  return { each, kcal: Math.round(sum('kcal') / 5) * 5, protein: Math.round(sum('protein')) };
}

// Up: quarters to 1, then whole numbers, as two slices is more common than one and a half. Down: halves, then quarters.
export function step(qty, up) {
  const n = Number(qty) || 0;
  const next = up ? (n < 1 ? n + 0.25 : Math.floor(n + 0.01) + 1) : n - (n <= 1 ? 0.25 : 0.5);
  return Math.min(50, Math.max(0.25, Math.round(next * 4) / 4));
}
export const quantity = (n) => {
  const whole = Math.floor(n);
  const part = { 25: '¼', 33: '⅓', 50: '½', 67: '⅔', 75: '¾' }[Math.round((n - whole) * 100)] ?? '';
  return part ? `${whole || ''}${part}` : String(n);
};
