// Common meals, made up of the foods in foods.js so each part can be changed after adding it.
// One a line: name | parts | other words people search for. A part is "food-id amount unit"; without a unit, the food's first one.
// Each group is [title, words that find everything in it, meals].
import { FOODS } from './foods.js';

const GROUPS = [
  ['Sushi and Japanese', 'japanese', `
Teriyaki chicken sushi, 2 rolls | teriyaki-chicken-sushi-roll 2, soy-sauce 2 tsp | hand roll
Salmon and avocado sushi, 2 rolls | salmon-and-avocado-sushi-roll 2, soy-sauce 2 tsp | hand roll
Crispy chicken sushi, 2 rolls | crispy-chicken-sushi-roll 2, soy-sauce 2 tsp | hand roll katsu schnitzel
Cooked tuna sushi, 2 rolls | tuna-mayo-sushi-roll 2, soy-sauce 2 tsp | hand roll mayo
Spicy tuna sushi, 2 rolls | spicy-tuna-sushi-roll 2, soy-sauce 2 tsp | hand roll raw
Fresh salmon sushi, 2 rolls | salmon-sushi-roll 2, soy-sauce 2 tsp | hand roll raw
California roll sushi, 2 rolls | california-sushi-roll 2, soy-sauce 2 tsp | hand roll crab
Prawn tempura sushi, 2 rolls | prawn-tempura-sushi-roll 2, soy-sauce 2 tsp | hand roll shrimp
Avocado sushi, 2 rolls | avocado-sushi-roll 2, soy-sauce 2 tsp | hand roll vegetarian vegan
Cucumber sushi, 2 rolls | cucumber-sushi-roll 2, soy-sauce 2 tsp | hand roll vegetarian vegan kappa
Vegetable sushi, 2 rolls | vegetable-sushi-roll 2, soy-sauce 2 tsp | hand roll vegetarian vegan
Teriyaki beef sushi, 2 rolls | teriyaki-beef-sushi-roll 2, soy-sauce 2 tsp | hand roll
Mixed sushi, 2 rolls | sushi-roll 2, soy-sauce 2 tsp | hand roll
Sushi pack, 8 small pieces | sushi-roll 8 piece, soy-sauce 2 tsp | maki
Salmon nigiri, 6 pieces | salmon-nigiri 6, soy-sauce 2 tsp | sushi
Tuna nigiri, 6 pieces | tuna-nigiri 6, soy-sauce 2 tsp | sushi
Prawn nigiri, 6 pieces | prawn-nigiri 6, soy-sauce 2 tsp | sushi
Mixed nigiri, 6 pieces | salmon-nigiri 2, tuna-nigiri 2, prawn-nigiri 2, soy-sauce 2 tsp | sushi platter
Inari sushi, 3 pieces | inari 3, soy-sauce 1 tsp | tofu pocket vegetarian
Salmon sashimi, 10 slices | salmon-sashimi 10, soy-sauce 2 tsp | raw fish sushi
Tuna sashimi, 10 slices | tuna-sashimi 10, soy-sauce 2 tsp | raw fish sushi
Sashimi and rice bowl | salmon-sashimi 6, tuna-sashimi 4, white-rice 1.25, soy-sauce 2 tsp | chirashi donburi don
Salmon rice bowl | salmon 0.75, white-rice 1, edamame 0.5, avocado 0.25, cucumber 0.25, soy-sauce 1, mayonnaise 2 tsp | sushi bowl don
Onigiri | onigiri 2 | rice ball
Teriyaki chicken and rice | chicken-thigh 1.25, teriyaki-sauce 2, white-rice 1.25, broccoli 0.5 | donburi don bento
Teriyaki salmon and rice | salmon 1, teriyaki-sauce 2, white-rice 1, broccoli 0.5 | donburi bento
Chicken katsu and rice | chicken-schnitzel 1, white-rice 1.25, cabbage 1, barbecue-sauce 1 | tonkatsu cutlet
Chicken katsu curry | chicken-schnitzel 1, curry-sauce 0.75, white-rice 1.25 | cutlet
Pork katsu and rice | crumbed-pork-cutlet 1, white-rice 1.25, cabbage 1, barbecue-sauce 1 | tonkatsu
Katsudon | crumbed-pork-cutlet 0.75, egg 1, onion 0.25, white-rice 1.25, soy-sauce 1 | pork egg bowl donburi
Chicken and egg rice bowl | chicken-thigh 1, egg 2, onion 0.25, white-rice 1.25, soy-sauce 1 | oyakodon donburi don
Beef rice bowl | beef-steak 0.75, onion 0.5, white-rice 1.25, soy-sauce 1, sugar 1 | gyudon donburi don
Karaage chicken and rice | karaage-chicken 5, white-rice 1, cabbage 1, mayonnaise 1 | fried
Karaage chicken | karaage-chicken 6, mayonnaise 1 | fried snack
Ramen | ramen 1 | noodle soup
Tonkotsu ramen with pork and egg | ramen 1, pork-belly 0.5, egg 1 | noodle soup chashu
Chicken ramen with egg | ramen 1, chicken-thigh 0.5, egg 1 | noodle soup
Miso ramen, vegetarian | ramen 1, tofu-firm 0.75, corn 0.25 cup | noodle soup vegan
Yakisoba | egg-noodles 1.25, chicken-thigh 0.75, cabbage 1, vegetable-oil 1, barbecue-sauce 1.5 | fried noodles
Yaki udon with chicken | udon-noodles 1.25, chicken-thigh 0.75, cabbage 1, vegetable-oil 1, soy-sauce 1 | fried noodles
Udon noodle soup with beef | udon-noodles 1.25, beef-steak 0.5, spinach 1, soy-sauce 1 | niku
Udon noodle soup with prawn tempura | udon-noodles 1.25, tempura-prawns 2, soy-sauce 1 | shrimp
Cold soba noodles | soba-noodles 1.25, soy-sauce 1.5 | zaru buckwheat
Prawn tempura and rice | tempura-prawns 4, tempura-vegetables 2, white-rice 1.25, soy-sauce 1 | shrimp tendon
Okonomiyaki | okonomiyaki 1 | cabbage pancake
Takoyaki, 6 | takoyaki 6 | octopus balls
Gyoza, 8 | dumplings 8, soy-sauce 2 tsp | potstickers dumplings
Miso soup | miso-soup 1 | side
Chicken bento box | teriyaki-chicken-sushi-roll 0.5, chicken-thigh 1, white-rice 0.75, dumplings 2, salad-leaves 1, teriyaki-sauce 1 | lunch
Poke bowl, salmon | salmon-sashimi 8, white-rice 1, edamame 0.5, avocado 0.25, cucumber 0.25, soy-sauce 1, mayonnaise 1 | hawaiian raw
Poke bowl, tuna | tuna-sashimi 8, white-rice 1, edamame 0.5, avocado 0.25, cucumber 0.25, soy-sauce 1, mayonnaise 1 | hawaiian raw
Poke bowl, chicken | chicken-breast 0.75, white-rice 1, edamame 0.5, avocado 0.25, cucumber 0.25, soy-sauce 1, mayonnaise 1 | hawaiian
Poke bowl, tofu | tofu-firm 1, white-rice 1, edamame 0.5, avocado 0.25, cucumber 0.25, soy-sauce 1 | hawaiian vegetarian vegan`],

  ['Pasta', 'italian pasta', `
Crab aglio e olio | pasta 1.25, crab 1, olive-oil 1.5, garlic 2, chilli 0.5, fresh-herbs 1 | spaghetti linguine seafood oglio garlic chilli
Prawn aglio e olio | pasta 1.25, prawns 10, olive-oil 1.5, garlic 2, chilli 0.5, fresh-herbs 1 | spaghetti linguine seafood oglio garlic shrimp
Aglio e olio | pasta 1.25, olive-oil 1.5, garlic 2, chilli 0.5, fresh-herbs 1, parmesan 1 | spaghetti oglio garlic oil vegetarian
Sausage pasta | pasta 1.25, sausage 1.5, tomato-pasta-sauce 0.5, olive-oil 2 tsp, parmesan 1 | ragu penne rigatoni
Creamy sausage pasta | pasta 1.25, sausage 1.5, creamy-pasta-sauce 0.5, spinach 1, parmesan 1 | penne rigatoni cream
Sausage and broccoli orecchiette | pasta 1.25, sausage 1.25, broccoli 1, olive-oil 1, garlic 1, parmesan 1 | broccolini
Spaghetti bolognese | pasta 1.25, beef-mince-regular 1, tomato-pasta-sauce 0.5, parmesan 1 | spag bol bolognaise mince ragu
Turkey bolognese | pasta 1.25, turkey-breast 1, tomato-pasta-sauce 0.5, parmesan 1 | spag bol mince lean
Lentil bolognese | pasta 1.25, lentils 0.75 cup, tomato-pasta-sauce 0.5, parmesan 1 | spag bol vegetarian
Spaghetti and meatballs | pasta 1.25, meatballs 5, tomato-pasta-sauce 0.5, parmesan 1 | meatball
Slow-cooked beef ragu pappardelle | pasta 1.25, beef-brisket 0.75, tomato-pasta-sauce 0.5, parmesan 1, olive-oil 1 tsp | brisket cheek
Lamb ragu pasta | pasta 1.25, roast-lamb 1, tomato-pasta-sauce 0.5, parmesan 1 | pappardelle
Duck ragu pasta | pasta 1.25, roast-duck 0.75, tomato-pasta-sauce 0.5, parmesan 1 | pappardelle
Carbonara | pasta 1.25, bacon 2, egg 1, parmesan 2, cream 2 | spaghetti bacon creamy
Cacio e pepe | pasta 1.25, parmesan 4, butter 1 | cheese pepper spaghetti
Amatriciana | pasta 1.25, bacon 2, tomato-pasta-sauce 0.5, chilli 0.25, parmesan 1 | bucatini guanciale
Arrabbiata | pasta 1.25, tomato-pasta-sauce 0.75, chilli 0.5, olive-oil 2 tsp, parmesan 1 | penne spicy vegetarian
Puttanesca | pasta 1.25, tomato-pasta-sauce 0.5, anchovies 4, olives 8, olive-oil 1 | spaghetti olives capers
Penne alla vodka | pasta 1.25, tomato-pasta-sauce 0.5, cream 3, parmesan 1 | rigatoni pink sauce
Chicken alla vodka pasta | pasta 1.25, chicken-breast 0.75, tomato-pasta-sauce 0.5, cream 3, parmesan 1 | penne rigatoni pink sauce
Fettuccine Alfredo | pasta 1.25, creamy-pasta-sauce 0.5, parmesan 2 | cream cheese
Chicken Alfredo | pasta 1.25, chicken-breast 0.75, creamy-pasta-sauce 0.5, parmesan 2 | fettuccine
Creamy chicken pasta | pasta 1.25, chicken-breast 0.75, creamy-pasta-sauce 0.5, mushrooms 0.5, parmesan 1 | fettuccine
Boscaiola | pasta 1.25, bacon 2, mushrooms 1, creamy-pasta-sauce 0.5, parmesan 1 | fettuccine bacon mushroom
Creamy mushroom pasta | pasta 1.25, mushrooms 1.5, creamy-pasta-sauce 0.5, parmesan 1 | funghi vegetarian
Marry me chicken pasta | pasta 1.25, chicken-breast 0.75, cream 4, sun-dried-tomatoes 1, parmesan 1 | tuscan creamy
Cajun chicken pasta | pasta 1.25, chicken-breast 0.75, creamy-pasta-sauce 0.5, capsicum 0.5, spices 1 | creamy spicy
Chicken pesto pasta | pasta 1.25, chicken-breast 0.75, pesto 2, parmesan 1 | basil
Pesto pasta | pasta 1.25, pesto 2.5, parmesan 1 | basil vegetarian genovese
Tuna pasta | pasta 1.25, tuna-canned 1.5, tomato-pasta-sauce 0.5, olive-oil 1 tsp | 
Tuna mornay | pasta 1, tuna-canned 1.5, creamy-pasta-sauce 0.5, cheddar-cheese 1, peas 0.25 | bake casserole
Pasta with tomato sauce | pasta 1.25, tomato-pasta-sauce 0.75, parmesan 1 | napoli napoletana pomodoro vegetarian
Pasta with butter and cheese | pasta 1.25, butter 1, parmesan 2 | plain kids
Prawn pasta | pasta 1.25, prawns 10, olive-oil 1, garlic 1, tomato 0.5 | seafood linguine shrimp
Creamy garlic prawn pasta | pasta 1.25, prawns 10, cream 4, butter 2 tsp, garlic 2, parmesan 1 | seafood linguine shrimp
Seafood marinara pasta | pasta 1.25, prawns 5, mussels 6, squid 0.5, tomato-pasta-sauce 0.5, olive-oil 2 tsp | spaghetti linguine
Clam pasta | pasta 1.25, clams 1, olive-oil 1, garlic 2, wine 0.25 | vongole spaghetti pipis linguine
Crab linguine with tomato | pasta 1.25, crab 1, tomato 1, olive-oil 1, garlic 1, chilli 0.5 | spaghetti seafood
Lobster pasta | pasta 1.25, lobster 1, tomato-pasta-sauce 0.25, cream 2, butter 1 | linguine seafood
Scallop pasta | pasta 1.25, scallops 5, olive-oil 1, butter 2 tsp, garlic 1 | linguine seafood
Smoked salmon pasta | pasta 1.25, smoked-salmon 4, cream 4, spinach 1 | creamy fettuccine
Chorizo and prawn pasta | pasta 1.25, chorizo 0.75, prawns 6, tomato-pasta-sauce 0.5, olive-oil 1 tsp | seafood
Lasagne | lasagne 1.25 | lasagna beef
Lasagne and salad | lasagne 1, salad-leaves 1, salad-dressing 1 | lasagna beef
Vegetable lasagne | vegetable-lasagne 1.25 | lasagna vegetarian spinach ricotta
Pasta bake with chicken | pasta 1.25, chicken-breast 0.75, tomato-pasta-sauce 0.5, mozzarella 1.5 | cheesy
Baked ziti | pasta 1.25, beef-mince-regular 0.5, tomato-pasta-sauce 0.5, mozzarella 1.5, ricotta 0.25 | pasta bake cheesy
Mac and cheese | mac-and-cheese 1.25 | macaroni
Mac and cheese with bacon | mac-and-cheese 1.25, bacon 2 | macaroni
Spinach and ricotta ravioli | ravioli 1, tomato-pasta-sauce 0.5, parmesan 1 | vegetarian
Beef ravioli | ravioli 1.25, tomato-pasta-sauce 0.5, parmesan 1 | meat
Tortellini in cream sauce | tortellini 1, creamy-pasta-sauce 0.5, parmesan 1 | 
Spinach and ricotta cannelloni | cannelloni 1.25 | vegetarian
Gnocchi with tomato sauce | gnocchi 1, tomato-pasta-sauce 0.5, parmesan 1 | napoli vegetarian
Gnocchi with pesto | gnocchi 1, pesto 2, parmesan 1 | vegetarian
Gnocchi with beef ragu | gnocchi 1, beef-brisket 0.75, tomato-pasta-sauce 0.5, parmesan 1 | 
Gnocchi with four cheese sauce | gnocchi 1, creamy-pasta-sauce 0.5, parmesan 2, mozzarella 0.5 | gorgonzola quattro formaggi vegetarian
Pumpkin and sage gnocchi | gnocchi 1, pumpkin 0.75, butter 1.5, parmesan 1 | burnt butter vegetarian
Pasta salad | pasta 1, mayonnaise 1.5, ham 1, capsicum 0.25, corn 0.25 cup | cold`],

  ['Pizza and other Italian', 'italian', `
Margherita pizza, 3 slices | margherita-pizza 3 | cheese tomato vegetarian takeaway
Pepperoni pizza, 3 slices | pepperoni-pizza 3 | salami takeaway
Hawaiian pizza, 3 slices | hawaiian-pizza 3 | ham pineapple takeaway
Meat lovers pizza, 3 slices | meat-lovers-pizza 3 | takeaway
Supreme pizza, 3 slices | supreme-pizza 3 | the lot takeaway
Barbecue chicken pizza, 3 slices | barbecue-chicken-pizza 3 | bbq takeaway
Vegetarian pizza, 3 slices | vegetarian-pizza 3 | veggie takeaway
Prawn pizza, 3 slices | prawn-pizza 3 | garlic seafood shrimp takeaway
Prosciutto and rocket pizza, 3 slices | margherita-pizza 3, prosciutto 2, salad-leaves 0.5 | takeaway
Pizza, 3 slices | pizza 3 | takeaway
Whole woodfired pizza | margherita-pizza 4 | personal italian restaurant neapolitan
Calzone | calzone 1 | folded pizza
Garlic bread, 3 slices | garlic-bread 3 | side
Bruschetta | sourdough-bread 2, tomato 1, olive-oil 1, garlic 0.5 | starter
Arancini, 3 | arancini 3, tomato-pasta-sauce 0.25 | rice balls risotto
Mushroom risotto | risotto 1, mushrooms 0.5, parmesan 1 | rice vegetarian
Chicken and mushroom risotto | risotto 1, chicken-breast 0.5, mushrooms 0.5, parmesan 1 | rice
Prawn risotto | risotto 1, prawns 8, parmesan 1 | rice seafood shrimp
Seafood risotto | risotto 1, prawns 5, mussels 5, squid 0.5 | rice marinara
Pumpkin risotto | risotto 1, pumpkin 0.5, parmesan 1 | rice vegetarian
Chicken cacciatore | chicken-thigh 1.5, tomato-pasta-sauce 0.75, mushrooms 0.5, olive-oil 2 tsp | stew hunter
Chicken marsala | chicken-breast 1, mushrooms 1, wine 0.5, butter 1, mashed-potato 1 | 
Veal scaloppine and vegetables | veal 1.25, mushrooms 0.5, cream 3, butter 2 tsp, mixed-vegetables 1 | 
Saltimbocca | veal 1.25, prosciutto 2, butter 1, mixed-vegetables 1 | 
Osso buco with risotto | veal 1.5, tomato-pasta-sauce 0.25, risotto 0.75, olive-oil 2 tsp | milanese shank
Eggplant parmigiana | eggplant 1, tomato-pasta-sauce 0.75, mozzarella 2, parmesan 2, olive-oil 2 | melanzane parma vegetarian
Caprese salad | mozzarella 3, tomato 1.5, olive-oil 1, fresh-herbs 1 | tomato basil vegetarian
Antipasto plate | salami 5, prosciutto 2, mozzarella 1, olives 6, focaccia 1 | charcuterie grazing cheese board`],

  ['Pub meals and burgers', 'pub', `
Chicken parma, chips and salad | chicken-schnitzel 1, ham 2, mozzarella 1.5, tomato-pasta-sauce 0.25, hot-chips 1, salad-leaves 1, salad-dressing 1 | parmi parmy parmigiana schnitty
Chicken parma, no sides | chicken-schnitzel 1, ham 2, mozzarella 1.5, tomato-pasta-sauce 0.25 | parmi parmy parmigiana schnitty
Chicken schnitzel, chips and salad | chicken-schnitzel 1, hot-chips 1, salad-leaves 1, salad-dressing 1, gravy 0.25 cup | schnitty
Chicken schnitzel, mash and vegetables | chicken-schnitzel 1, mashed-potato 1, mixed-vegetables 1, gravy 0.25 cup | schnitty
Pork schnitzel and potato salad | crumbed-pork-cutlet 1, potato-salad 1 | german
Steak, chips and salad | beef-steak 1.25, hot-chips 1, salad-leaves 1, salad-dressing 1, olive-oil 2 tsp | frites fries porterhouse rump scotch
Steak with mushroom sauce and chips | beef-steak 1.25, mushrooms 0.5, cream 2, hot-chips 1, olive-oil 1 tsp | fries
Steak sandwich and chips | sourdough-bread 2, beef-steak 0.5, onion 0.25, salad-leaves 0.5, cheddar-cheese 1, aioli 1, hot-chips 1 | sanga
Surf and turf with chips | beef-steak 1, prawns 6, cream 2, garlic 1, hot-chips 1 | reef and beef steak
Beef burger and chips | hamburger 1, hot-chips 1 | hamburger fries
Beef burger | hamburger 1 | hamburger
Cheeseburger | cheeseburger 1 | beef
Cheeseburger and chips | cheeseburger 1, hot-chips 1 | beef fries
Double cheeseburger | bread-roll 1, beef-burger-patty 2, cheddar-cheese 2, tomato-sauce 1 | beef smash
Bacon cheeseburger | cheeseburger 1, bacon 2 | beef
Burger with the lot | cheeseburger 1, bacon 1, egg 1, beetroot 0.25 | aussie works
Chicken burger and chips | bread-roll 1, chicken-schnitzel 0.75, salad-leaves 0.5, mayonnaise 1, hot-chips 1 | fries schnitzel
Grilled chicken burger | bread-roll 1, chicken-breast 0.75, salad-leaves 0.5, tomato 0.25, mayonnaise 1 | 
Fried chicken burger | bread-roll 1, fried-chicken 1.25, salad-leaves 0.5, mayonnaise 1.5 | spicy southern
Fish burger | bread-roll 1, battered-fish 0.75, salad-leaves 0.5, tartare-sauce 1 | 
Pulled pork burger | bread-roll 1, pulled-pork 1, coleslaw 0.5, barbecue-sauce 1 | slider
Lamb burger | bread-roll 1, roast-lamb 0.75, salad-leaves 0.5, tzatziki 1 | 
Veggie burger | bread-roll 1, veggie-patty 1, salad-leaves 0.5, tomato 0.25, mayonnaise 1 | vegetarian vegan
Halloumi burger | bread-roll 1, halloumi 3, salad-leaves 0.5, tomato 0.25, aioli 1 | vegetarian
Mushroom burger | bread-roll 1, mushrooms 1.5, cheddar-cheese 1, salad-leaves 0.5, aioli 1 | vegetarian
Fish and chips | battered-fish 1, hot-chips 1.5, tomato-sauce 1 | seafood takeaway
Grilled fish, chips and salad | white-fish 1, hot-chips 1, salad-leaves 1, salad-dressing 1, olive-oil 2 tsp | barramundi seafood
Salt and pepper squid, chips and salad | salt-and-pepper-squid 1, hot-chips 1, salad-leaves 1, aioli 1 | calamari seafood
Bangers and mash | sausage 2, mashed-potato 1, peas 0.5, gravy 0.25 cup | sausages
Steak and kidney pie, mash and peas | meat-pie 1, mashed-potato 1, peas 0.5, gravy 0.25 cup | beef guinness
Beef and Guinness pie with chips | meat-pie 1, hot-chips 1 | steak
Ploughman’s lunch | sourdough-bread 2, cheddar-cheese 2, ham 2, salad-leaves 0.5, butter 1 tsp | ploughmans cheese board
Pork ribs and chips | pork-ribs 1, barbecue-sauce 2, hot-chips 1 | bbq barbecue
Beef ribs and slaw | beef-brisket 1.5, barbecue-sauce 2, coleslaw 1 | bbq barbecue short
Smoked brisket with slaw and mac and cheese | beef-brisket 1, barbecue-sauce 1, coleslaw 1, mac-and-cheese 0.5 | bbq barbecue american
Buffalo wings, 8 | chicken-wings 8, butter 1, sriracha 1 | hot spicy american
Barbecue wings, 8 | chicken-wings 8, barbecue-sauce 2 | bbq chicken
Loaded fries | hot-chips 1.5, cheddar-cheese 2, bacon 1, sour-cream 1 | chips cheese
Wedges with sour cream and sweet chilli | potato-wedges 1.5, sour-cream 2, sweet-chilli-sauce 1 | potato
Halloumi fries | halloumi 4, vegetable-oil 1, tzatziki 1 | chips starter`],

  ['Takeaway and fast food', 'takeaway fast food', `
Kebab, mixed | kebab 1 | doner yiros hsp
Chicken kebab | chicken-kebab 1 | doner yiros shawarma
Lamb kebab | kebab 1 | doner yiros
Halal snack pack | halal-snack-pack 1 | hsp chips kebab meat
Fried chicken and chips | fried-chicken 2, hot-chips 1 | kfc fries
Fried chicken, 3 pieces | fried-chicken 3 | kfc
Charcoal chicken, chips and salad | roast-chicken 1.5, hot-chips 1, coleslaw 1 | quarter nandos red rooster
Peri-peri chicken and rice | roast-chicken 1.5, white-rice 1, sriracha 1, coleslaw 0.5 | nandos portuguese piri
Portuguese chicken burger | bread-roll 1, chicken-breast 0.75, salad-leaves 0.5, mayonnaise 1, sriracha 1 | nandos oporto bondi peri
Chicken nuggets and chips | chicken-nuggets 10, hot-chips 0.75, sweet-chilli-sauce 1 | mcdonalds maccas fries
Chicken nuggets, 10 | chicken-nuggets 10, barbecue-sauce 1 | mcdonalds maccas
Big fast-food burger meal | cheeseburger 1.25, hot-chips 0.75, soft-drink 1 | mcdonalds maccas hungry jacks burger king fries combo
Small cheeseburger | cheeseburger 0.5 | mcdonalds maccas
Hot chips, large | hot-chips 2, tomato-sauce 1 | fries
Hot dog | hot-dog 1, tomato-sauce 1, mustard 1 tsp | frankfurt american
Chilli cheese dog | hot-dog 1, beef-mince-regular 0.25, cheddar-cheese 1 | american
Sausage in bread | sausage 1, white-bread 1, onion 0.25, tomato-sauce 1 | snag sizzle bunnings bbq barbecue
Corn dog | hot-dog 1 | dagwood dog pluto pup
Meat pie and sauce | meat-pie 1, tomato-sauce 1.5 | aussie footy bakery
Chicken pie | chicken-pie 1 | bakery
Sausage roll and sauce | sausage-roll 1, tomato-sauce 1 | bakery
Cornish pastie | pastie 1, tomato-sauce 1 | pasty bakery
Spinach and feta roll | spanakopita 1 | bakery triangle vegetarian
Cheese and bacon roll | bread-roll 1.25, cheddar-cheese 1, bacon 0.5 | bakery
Foot-long sub, chicken | bread-roll 2.5, chicken-breast 0.75, cheddar-cheese 2, salad-leaves 1, mayonnaise 1 | subway sandwich
Six-inch sub, chicken | bread-roll 1.25, chicken-breast 0.5, cheddar-cheese 1, salad-leaves 1, mayonnaise 2 tsp | subway sandwich
Six-inch sub, meatball | bread-roll 1.25, meatballs 4, tomato-pasta-sauce 0.25, cheddar-cheese 1 | subway sandwich
Fried dim sims, 4 | dim-sim 4, vegetable-oil 1, soy-sauce 1 | dimmies
Potato cakes, 2 | potato-cake 2 | scallops fish shop`],

  ['Chinese', 'chinese asian', `
Fried rice | fried-rice 1.25 | egg special
Fried rice with chicken | fried-rice 1, chicken-breast 0.5 | special
Fried rice with prawns | fried-rice 1, prawns 8 | special shrimp
Sweet and sour pork and rice | sweet-and-sour-pork 1, white-rice 1 | 
Sweet and sour chicken and rice | honey-chicken 0.75, pineapple 0.25, capsicum 0.25, white-rice 1 | 
Honey chicken and rice | honey-chicken 1, white-rice 1 | 
Lemon chicken and rice | honey-chicken 1, lemon-juice 1, white-rice 1 | 
Orange chicken and rice | honey-chicken 1, white-rice 1 | general tso panda
Kung pao chicken and rice | chicken-breast 1, capsicum 0.5, peanuts 0.5, soy-sauce 1, sugar 1, vegetable-oil 1, white-rice 1 | gong bao spicy
Cashew chicken and rice | chicken-breast 1, cashews 0.75, mixed-vegetables 0.5, oyster-sauce 1, vegetable-oil 2 tsp, white-rice 1 | 
Beef and black bean with rice | beef-steak 0.75, capsicum 0.5, onion 0.25, oyster-sauce 1.5, vegetable-oil 1, white-rice 1 | 
Beef and broccoli with rice | beef-steak 0.75, broccoli 1.5, oyster-sauce 1.5, vegetable-oil 1, white-rice 1 | 
Mongolian beef and rice | beef-steak 0.75, onion 0.5, soy-sauce 1, sugar 2, vegetable-oil 1, white-rice 1 | 
Mongolian lamb and rice | roast-lamb 1, onion 0.5, soy-sauce 1, sugar 2, vegetable-oil 1, white-rice 1 | 
Sichuan beef and rice | beef-steak 0.75, chilli 1, mixed-vegetables 0.5, soy-sauce 1, vegetable-oil 1.5, white-rice 1 | szechuan spicy
Mapo tofu and rice | mapo-tofu 1, white-rice 1 | sichuan spicy
Chicken stir-fry and rice | chicken-breast 1, mixed-vegetables 1, oyster-sauce 1, soy-sauce 1, vegetable-oil 2 tsp, white-rice 1 | stirfry vegetables
Prawn stir-fry and rice | prawns 10, mixed-vegetables 1, oyster-sauce 1, soy-sauce 1, vegetable-oil 2 tsp, white-rice 1 | stirfry shrimp
Beef stir-fry and noodles | beef-steak 0.75, mixed-vegetables 1, oyster-sauce 1, soy-sauce 1, vegetable-oil 2 tsp, egg-noodles 1 | stirfry hokkien
Tofu stir-fry and rice | tofu-firm 1.25, mixed-vegetables 1, soy-sauce 1, vegetable-oil 2 tsp, white-rice 1 | vegan vegetarian stirfry
Chicken chow mein | chow-mein 1.25 | noodles
Beef chow mein | chow-mein 1.25 | noodles
Beef hor fun | rice-noodles 1.5, beef-steak 0.5, vegetable-oil 1.5, soy-sauce 1 | ho fun chow fun flat noodles
Singapore noodles | singapore-noodles 1.25 | curry vermicelli
Salt and pepper chicken and rice | karaage-chicken 5, chilli 0.5, white-rice 1 | 
Barbecue pork and rice | barbecue-pork 1, white-rice 1.25, cabbage 0.5 | char siu bbq roast
Crispy pork belly and rice | pork-belly 1, white-rice 1.25, cabbage 0.5 | siu yuk roast
Roast duck and rice | roast-duck 1.25, white-rice 1.25, cabbage 0.5 | cantonese
Peking duck pancakes, 4 | peking-duck-pancake 4 | 
Soy chicken and rice | roast-chicken 1.25, soy-sauce 1, white-rice 1.25 | cantonese
Dumplings, 10 | dumplings 10, soy-sauce 1 | potstickers gyoza
Prawn dumplings, 6 | prawn-dumplings 6, soy-sauce 2 tsp | har gow dim sum yum cha
Soup dumplings, 8 | soup-dumplings 8, soy-sauce 2 tsp | xiao long bao
Pork buns, 2 | pork-bun 2 | bao char siu bbq steamed yum cha dim sum
Bao with pork belly, 2 | bao-bun 2, pork-belly 0.75, cucumber 0.25, hoisin-sauce 1 | gua bao taiwanese
Bao with fried chicken, 2 | bao-bun 2, karaage-chicken 3, mayonnaise 1 | gua bao
Yum cha plate | prawn-dumplings 3, dumplings 4, pork-bun 1, spring-roll 1 | dim sum
Spring rolls, 4 | spring-roll 4, sweet-chilli-sauce 1 | starter
Steamed dim sims, 4 | dim-sim 4, soy-sauce 2 tsp | dimmies
San choy bow | pork-mince 1, mushrooms 0.5, oyster-sauce 1, vegetable-oil 2 tsp, salad-leaves 1 | sang choi bao lettuce cups
Wonton soup | wonton-soup 1 | 
Wonton noodle soup | wonton-soup 1, egg-noodles 0.75 | 
Beef noodle soup | beef-brisket 0.75, egg-noodles 1, spinach 1, soy-sauce 1 | taiwanese lanzhou
Dan dan noodles | egg-noodles 1.25, pork-mince 0.5, tahini 1, vegetable-oil 1, soy-sauce 1 | sichuan spicy
Hot pot, mixed | beef-steak 0.75, prawns 5, tofu-firm 0.5, mushrooms 1, cabbage 2, egg-noodles 0.75, tahini 1 | steamboat shabu
Congee with pork | congee 1.25, pork-mince 0.5 | jook rice porridge
Hot and sour soup | hot-and-sour-soup 1 | 
Steamed fish with ginger and rice | white-fish 1.25, ginger 2, soy-sauce 1, vegetable-oil 2 tsp, white-rice 1 | shallot
Tomato and egg with rice | egg 3, tomato 2, vegetable-oil 1, sugar 1, white-rice 1.25 | scrambled`],

  ['Thai, Vietnamese and South-East Asian', 'asian', `
Pad thai | pad-thai 1 | thai noodles
Pad thai with chicken | pad-thai 1, chicken-breast 0.5 | noodles
Pad thai with prawns | pad-thai 1, prawns 6 | noodles shrimp
Pad see ew | pad-see-ew 1 | thai flat noodles soy
Drunken noodles | drunken-noodles 1 | thai pad kee mao spicy
Thai green curry and rice | chicken-thigh 1.25, creamy-curry-sauce 0.75, green-beans 0.5, white-rice 1.25 | chicken coconut
Thai red curry and rice | chicken-thigh 1.25, creamy-curry-sauce 0.75, capsicum 0.25, white-rice 1.25 | chicken coconut
Thai red duck curry and rice | roast-duck 1, creamy-curry-sauce 0.75, white-rice 1.25 | 
Panang curry and rice | beef-steak 0.75, creamy-curry-sauce 0.75, white-rice 1.25 | thai beef peanut
Massaman beef curry and rice | beef-brisket 0.75, creamy-curry-sauce 0.75, potato 0.5, peanuts 0.25, white-rice 1.25 | thai
Thai basil chicken and rice | chicken-mince 1.25, chilli 0.5, oyster-sauce 1, vegetable-oil 1, egg 1, white-rice 1.25 | pad krapow gra pow kaprow
Thai basil pork and rice | pork-mince 1.25, chilli 0.5, oyster-sauce 1, vegetable-oil 1, egg 1, white-rice 1.25 | pad krapow gra pow kaprow
Thai cashew chicken and rice | chicken-thigh 1.25, cashews 0.75, onion 0.25, oyster-sauce 1, vegetable-oil 2 tsp, white-rice 1.25 | 
Pineapple fried rice | fried-rice 1.25, pineapple 0.25, cashews 0.5 | thai
Tom yum soup with prawns | tom-yum-soup 1, prawns 6 | thai shrimp goong
Tom kha chicken soup | tom-kha-soup 1 | thai coconut gai
Thai beef salad | beef-steak 0.75, salad-leaves 2, cucumber 0.5, chilli 0.5, lemon-juice 1, peanuts 0.5 | yum nua
Larb with rice | larb 1, white-rice 1 | thai laab chicken pork mince salad
Green papaya salad | green-papaya-salad 1 | thai som tum
Thai fish cakes, 4 | thai-fish-cake 4, sweet-chilli-sauce 1 | starter
Satay chicken and rice | chicken-skewer 4, satay-sauce 3, white-rice 1 | skewers peanut malaysian indonesian
Satay chicken skewers, 4 | chicken-skewer 4, satay-sauce 3 | thai peanut
Curry puffs, 3 | curry-puff 3 | thai malaysian
Mango sticky rice | mango-sticky-rice 1 | thai dessert
Pho, beef | pho 1 | vietnamese noodle soup bo
Pho, chicken | pho 1 | vietnamese noodle soup ga
Bun bo Hue | pho 1, pork-mince 0.25, vegetable-oil 1 tsp | vietnamese spicy noodle soup
Banh mi | banh-mi 1 | vietnamese pork roll
Banh mi with crispy pork | banh-mi 1, pork-belly 0.25 | vietnamese roll belly
Banh mi with chicken | bread-roll 1.75, chicken-thigh 0.75, cucumber 0.25, carrot 0.25, mayonnaise 1 | vietnamese roll
Rice paper rolls, 3 prawn | rice-paper-roll 3, hoisin-sauce 1 | vietnamese fresh summer rolls shrimp
Vermicelli bowl with pork | rice-noodles 1, pork-chop 1, spring-roll 1, salad-leaves 1, peanuts 0.25, sweet-chilli-sauce 1 | vietnamese bun thit nuong noodle salad
Vermicelli bowl with lemongrass chicken | rice-noodles 1, chicken-thigh 1.25, salad-leaves 1, peanuts 0.25, sweet-chilli-sauce 1 | vietnamese bun ga noodle salad
Broken rice with pork chop | white-rice 1.25, pork-chop 1, egg 1, cucumber 0.25 | vietnamese com tam
Vietnamese crispy pancake | banh-xeo 1 | banh xeo
Bo luc lac with rice | beef-steak 1, oyster-sauce 1, vegetable-oil 1, tomato 0.5, white-rice 1 | vietnamese shaking beef
Laksa | laksa 1 | malaysian noodle soup curry
Laksa with chicken | laksa 1, chicken-breast 0.5 | malaysian noodle soup curry
Laksa with prawns | laksa 1, prawns 6 | malaysian noodle soup curry seafood shrimp
Nasi goreng | fried-rice 1.25, egg 1 | indonesian malaysian
Mee goreng | mee-goreng 1.25 | malaysian indonesian noodles mi
Nasi lemak | nasi-lemak 1 | malaysian coconut rice
Char kway teow | char-kway-teow 1 | malaysian flat noodles
Hainanese chicken rice | hainanese-chicken-rice 1 | malaysian singapore
Beef rendang and rice | beef-brisket 1, coconut-milk 0.25, spices 1, white-rice 1.25 | malaysian indonesian curry
Roti canai with curry | roti 2, curry-sauce 0.5 | malaysian paratha
Malaysian chicken curry and roti | chicken-thigh 1.25, creamy-curry-sauce 0.5, roti 1 | 
Gado gado | tofu-firm 0.75, egg 1, potato 0.5, green-beans 0.5, satay-sauce 3 | indonesian vegetarian salad
Chicken adobo and rice | chicken-thigh 1.5, soy-sauce 1.5, vinegar 1, vegetable-oil 2 tsp, white-rice 1.25 | filipino
Sisig and rice | pork-belly 0.75, egg 1, onion 0.25, white-rice 1.25 | filipino
Pancit | singapore-noodles 1.25 | filipino noodles
Lumpia, 5 | spring-roll 5, sweet-chilli-sauce 1 | filipino spring rolls`],

  ['Korean', 'korean asian', `
Bibimbap with beef | bibimbap 1 | rice bowl
Bibimbap with tofu | bibimbap 0.75, tofu-firm 0.75 | rice bowl vegetarian
Beef bulgogi and rice | bulgogi 1, white-rice 1.25, kimchi 1 | 
Korean barbecue plate | beef-steak 0.75, pork-belly 0.5, white-rice 1, kimchi 1, salad-leaves 1 | bbq
Korean fried chicken, 5 pieces | korean-fried-chicken 5 | kfc
Korean fried chicken and rice | korean-fried-chicken 4, white-rice 1, kimchi 1 | 
Kimchi fried rice with egg | fried-rice 1.25, kimchi 1.5, egg 1 | bokkeumbap
Kimchi stew with pork and rice | pork-belly 0.5, tofu-firm 0.5, kimchi 3, white-rice 1 | jjigae
Soft tofu stew and rice | tofu-firm 1.25, egg 1, kimchi 1, vegetable-oil 1 tsp, white-rice 1 | sundubu jjigae
Japchae | japchae 1.25 | glass noodles
Kimbap | kimbap 1 | gimbap roll
Spicy rice cakes | tteokbokki 1 | tteokbokki
Kimchi pancake | kimchi-pancake 1 | jeon seafood
Korean corn dog | hot-dog 1, mozzarella 1 | cheese
Spicy pork and rice | pork-mince 1.25, kimchi 1, sriracha 1, vegetable-oil 1, white-rice 1 | jeyuk
Instant noodles with egg | instant-noodles 1, egg 1 | ramyun ramyeon shin mi goreng
Instant noodles | instant-noodles 1 | ramyun ramen shin indomie maggi`],

  ['Indian and Sri Lankan', 'indian curry', `
Butter chicken and rice | chicken-thigh 1.25, creamy-curry-sauce 0.75, white-rice 1.25 | makhani
Butter chicken, rice and naan | chicken-thigh 1.25, creamy-curry-sauce 0.75, white-rice 1, naan 1 | makhani
Chicken tikka masala and rice | chicken-breast 1, creamy-curry-sauce 0.75, white-rice 1.25 | 
Chicken korma and rice | chicken-breast 1, creamy-curry-sauce 0.75, cashews 0.25, white-rice 1.25 | mild
Chicken curry and rice | chicken-thigh 1.25, curry-sauce 0.75, white-rice 1.25 | madras jalfrezi
Beef vindaloo and rice | beef-brisket 0.75, curry-sauce 0.75, white-rice 1.25 | spicy
Beef curry and rice | beef-steak 0.75, curry-sauce 0.75, white-rice 1.25 | madras
Lamb rogan josh and rice | roast-lamb 1.25, curry-sauce 0.75, white-rice 1.25 | 
Lamb korma and rice | roast-lamb 1.25, creamy-curry-sauce 0.75, white-rice 1.25 | 
Lamb saag and rice | roast-lamb 1.25, curry-sauce 0.5, spinach 2, white-rice 1.25 | spinach palak
Goat curry and rice | roast-lamb 1.25, curry-sauce 0.75, white-rice 1.25 | mutton
Fish curry and rice | white-fish 1, creamy-curry-sauce 0.5, white-rice 1.25 | goan
Prawn curry and rice | prawns 10, creamy-curry-sauce 0.75, white-rice 1.25 | malabar shrimp
Chicken biryani | biryani 1.25 | rice
Lamb biryani | biryani 1.25 | rice goat
Vegetable biryani | biryani 1 | rice vegetarian
Tandoori chicken and salad | tandoori-chicken 2, salad-leaves 1, raita 2 | 
Tandoori chicken and naan | tandoori-chicken 2, naan 1, raita 2 | 
Lentil dahl and rice | lentils 1 cup, curry-sauce 0.5, white-rice 1 | dal dhal vegetarian vegan
Dal makhani and naan | lentils 1 cup, creamy-curry-sauce 0.5, naan 1 | dahl dhal black vegetarian
Chickpea curry and rice | chickpeas 1 cup, curry-sauce 0.75, white-rice 1 | chana masala chole vegetarian vegan
Palak paneer and rice | palak-paneer 1, white-rice 1.25 | saag spinach vegetarian
Paneer butter masala and rice | paneer 1.25, creamy-curry-sauce 0.75, white-rice 1 | shahi makhani vegetarian
Potato and cauliflower curry with roti | potato 1, cauliflower 1, vegetable-oil 1, roti 1 | aloo gobi vegetarian vegan
Pumpkin curry and rice | pumpkin 1, chickpeas 0.5 cup, creamy-curry-sauce 0.5, white-rice 1 | vegetarian vegan
Masala dosa | masala-dosa 1 | south indian vegetarian
Idli with sambar | idli 3, lentils 0.5 cup | south indian vegetarian
Samosas, 2 | samosa 2, sweet-chilli-sauce 1 | snack
Onion bhaji, 4 | pakora 4 | pakora vegetable
Pav bhaji | bread-roll 2, potato 1, mixed-vegetables 0.5, butter 1 | street food vegetarian
Garlic naan | naan 1, butter 2 tsp | bread
Kottu roti with chicken | roti 1.5, chicken-thigh 0.75, egg 1, mixed-vegetables 0.5, vegetable-oil 1 | sri lankan
Sri Lankan curry plate | chicken-thigh 1, curry-sauce 0.5, lentils 0.5 cup, green-beans 0.5, white-rice 1.25 | rice and
Egg curry and rice | egg 2, curry-sauce 0.75, white-rice 1.25 | vegetarian`],

  ['Mexican and Latin American', 'mexican', `
Tacos, 3 beef | taco-shell 3, beef-mince-regular 0.75, cheddar-cheese 1, salad-leaves 0.5, salsa 2, sour-cream 1 | hard shell mince
Soft tacos, 3 chicken | soft-tortilla 3, chicken-thigh 1, salad-leaves 0.5, salsa 2, sour-cream 1 | 
Fish tacos, 3 | soft-tortilla 3, battered-fish 1, cabbage 1, mayonnaise 1, salsa 1 | baja
Grilled fish tacos, 3 | soft-tortilla 3, white-fish 1, cabbage 1, avocado 0.25, salsa 1 | 
Prawn tacos, 3 | soft-tortilla 3, prawns 9, cabbage 1, mayonnaise 1, salsa 1 | shrimp
Pulled pork tacos, 3 | soft-tortilla 3, pulled-pork 1, onion 0.25, salsa 2 | carnitas al pastor
Beef birria tacos, 3 | soft-tortilla 3, beef-brisket 0.75, mozzarella 2, vegetable-oil 2 tsp | quesabirria
Cauliflower tacos, 3 | soft-tortilla 3, cauliflower 1.5, vegetable-oil 1, mayonnaise 1, salsa 1 | vegetarian
Burrito, beef | burrito 1 | guzman gomez gyg
Burrito, chicken | burrito 1 | guzman gomez gyg
Bean and cheese burrito | wrap 1.5, refried-beans 1.5, white-rice 0.5, cheddar-cheese 2, salsa 2 | vegetarian
Burrito bowl, chicken | chicken-thigh 1, white-rice 1, black-beans 0.5 cup, corn 0.25 cup, salsa 2, guacamole 2, cheddar-cheese 1 | guzman gomez gyg
Burrito bowl, beef | beef-brisket 0.75, white-rice 1, black-beans 0.5 cup, corn 0.25 cup, salsa 2, guacamole 2, cheddar-cheese 1 | guzman gomez gyg
Burrito bowl, vegetarian | black-beans 1 cup, white-rice 1, corn 0.25 cup, salsa 2, guacamole 3, cheddar-cheese 1 | guzman gomez gyg
Nachos with beef | corn-chips 3, beef-mince-regular 0.75, salsa 3, cheddar-cheese 2, sour-cream 2, guacamole 2 | corn chips
Nachos with beans | corn-chips 3, kidney-beans 0.5 cup, salsa 3, cheddar-cheese 2, sour-cream 2, guacamole 2 | corn chips vegetarian
Chicken quesadilla | quesadilla 1 | cheese
Cheese quesadilla | wrap 1, cheddar-cheese 3 | vegetarian
Chicken enchiladas, 2 | enchilada 2 | 
Beef enchiladas, 2 | enchilada 2 | 
Chicken fajitas | soft-tortilla 3, chicken-breast 0.75, capsicum 0.5, onion 0.5, vegetable-oil 2 tsp, sour-cream 1, guacamole 1 | 
Beef fajitas | soft-tortilla 3, beef-steak 0.5, capsicum 0.5, onion 0.5, vegetable-oil 2 tsp, sour-cream 1, guacamole 1 | steak
Chilli con carne and rice | beef-mince-regular 1, kidney-beans 0.5 cup, tomato-pasta-sauce 0.5, white-rice 1 | beans mince
Vegetarian chilli and rice | kidney-beans 0.75 cup, black-beans 0.5 cup, tomato-pasta-sauce 0.5, white-rice 1 | vegan beans
Corn chips and guacamole | corn-chips 2, guacamole 3 | dip snack
Elote corn cobs, 2 | corn 2, mayonnaise 1, parmesan 1 | street
Empanadas, 2 | empanada 2 | argentinian
Steak with chimichurri and potato | beef-steak 1.25, olive-oil 1, fresh-herbs 2, potato 1 | argentinian asado
Feijoada and rice | black-beans 1 cup, sausage 0.75, bacon 1, white-rice 1 | brazilian bean stew
Picanha, rice and beans | beef-steak 1, white-rice 1, black-beans 0.5 cup | brazilian barbecue bbq churrasco
Pao de queijo, 4 | cheese-bread-ball 4 | brazilian cheese bread
Coxinha, 2 | coxinha 2 | brazilian chicken
Arroz con pollo | chicken-thigh 1.25, white-rice 1.25, peas 0.25, olive-oil 2 tsp | latin chicken rice
Ceviche | white-fish 0.75, onion 0.25, lemon-juice 2, avocado 0.25, corn 0.25 cup | peruvian raw fish
Lomo saltado | beef-steak 0.75, hot-chips 0.5, onion 0.5, tomato 0.5, soy-sauce 1, vegetable-oil 1, white-rice 1 | peruvian beef`],

  ['Greek and Middle Eastern', 'mediterranean', `
Chicken souvlaki wrap | chicken-souvlaki-wrap 1 | greek gyros yiros
Lamb souvlaki wrap | lamb-souvlaki-wrap 1 | greek gyros yiros
Chicken souvlaki plate | chicken-skewer 4, pita-bread 1, salad-leaves 1, feta 1, tzatziki 2, hot-chips 0.5 | greek gyros yiros
Lamb kofta with rice and salad | lamb-kofta 3, white-rice 1, salad-leaves 1, tzatziki 2 | kebab turkish
Lamb kofta with pita and hummus | lamb-kofta 3, pita-bread 1, hummus 2, salad-leaves 1 | kebab turkish lebanese
Chicken shawarma plate | chicken-thigh 1.5, white-rice 1, hummus 2, salad-leaves 1, aioli 2 tsp | lebanese
Chicken shawarma wrap | pita-bread 1.25, chicken-thigh 1.25, salad-leaves 0.5, aioli 1 | lebanese
Mixed grill with rice | lamb-kofta 1, chicken-skewer 2, lamb-chop 1, white-rice 1, salad-leaves 1 | lebanese turkish kebab
Falafel wrap | wrap 1, falafel 4, salad-leaves 1, tomato 0.5, hummus 2 | lebanese vegetarian vegan
Falafel plate | falafel 5, hummus 3, tabbouleh 1, pita-bread 1 | lebanese vegetarian vegan
Moussaka | moussaka 1.25 | greek eggplant lamb
Spanakopita and salad | spanakopita 1.5, salad-leaves 1, feta 0.5, olive-oil 2 tsp | greek spinach pie vegetarian
Greek salad | salad-leaves 1.5, tomato 1, cucumber 0.5, feta 2, olives 6, olive-oil 1 | vegetarian
Greek salad with chicken | chicken-breast 0.75, salad-leaves 1.5, tomato 1, cucumber 0.5, feta 1.5, olive-oil 1 | 
Greek lemon chicken and potatoes | chicken-thigh 1.5, potato 1.25, olive-oil 1, lemon-juice 1 | 
Slow-cooked lamb with potatoes | roast-lamb 1.5, potato 1.25, olive-oil 1 | greek kleftiko
Grilled octopus and salad | octopus 1.25, salad-leaves 1, potato 0.5, olive-oil 1 | greek seafood
Dolmades, 5 | dolmades 5, tzatziki 1 | greek vine leaves
Hummus and pita | hummus 4, pita-bread 1 | lebanese dip snack
Dips and bread | hummus 2, tzatziki 2, baba-ganoush 2, pita-bread 1.5 | mezze starter
Shakshuka with bread | shakshuka 1.25, sourdough-bread 1 | eggs breakfast
Turkish pide | pide 1 | gozleme pizza
Spinach and feta gozleme | gozleme 1 | turkish vegetarian
Lamb gozleme | gozleme 1 | turkish mince
Turkish eggs | egg 2, greek-yoghurt 0.75, butter 1, sourdough-bread 1 | cilbir breakfast
Lamb tagine with couscous | roast-lamb 1.25, carrot 1, chickpeas 0.25 cup, tomato-pasta-sauce 0.25, couscous 1 | moroccan
Chicken tagine with couscous | chicken-thigh 1.5, carrot 1, chickpeas 0.25 cup, olives 5, couscous 1 | moroccan
Moroccan chicken and couscous salad | chicken-breast 0.75, couscous 1, mixed-vegetables 0.5, olive-oil 2 tsp | 
Mansaf | roast-lamb 1.5, white-rice 1.25, greek-yoghurt 0.75, almonds 0.5 | jordanian lamb rice
Persian kebab and rice | lamb-kofta 3, white-rice 1.5, tomato 1, butter 2 tsp | koobideh iranian`],

  ['European and African', '', `
Beef stroganoff and rice | beef-steak 0.75, mushrooms 0.75, sour-cream 3, butter 2 tsp, white-rice 1 | russian
Beef stroganoff and pasta | beef-steak 0.75, mushrooms 0.75, sour-cream 3, butter 2 tsp, pasta 1 | russian
Beef goulash and mash | beef-brisket 1, tomato-pasta-sauce 0.25, capsicum 0.5, mashed-potato 1 | hungarian stew
Beef bourguignon and mash | beef-brisket 1, bacon 1, mushrooms 0.5, wine 0.5, mashed-potato 1 | french stew
Coq au vin | chicken-thigh 1.5, bacon 1, mushrooms 0.5, wine 0.5, mashed-potato 1 | french chicken
Duck confit with potatoes | roast-duck 1.5, potato 1, green-beans 0.5, olive-oil 2 tsp | french
Steak frites | beef-steak 1, hot-chips 1, butter 1 | french chips
Steak tartare | beef-mince-lean 1, egg 0.5, olive-oil 2 tsp, sourdough-bread 1 | french raw
Croque monsieur | white-bread 2, ham 2, mozzarella 1.5, butter 1, creamy-pasta-sauce 0.25 | french toastie
Croque madame | white-bread 2, ham 2, mozzarella 1.5, butter 1, creamy-pasta-sauce 0.25, egg 1 | french toastie
French onion soup with cheese toast | onion 1.5, butter 1, white-bread 1, mozzarella 1 | 
Ratatouille | eggplant 0.5, zucchini 0.5, capsicum 0.5, tomato 1, olive-oil 1 | french vegetarian vegan
Mussels and chips | mussels 25, wine 0.5, butter 1, hot-chips 1 | moules frites belgian
Savoury crepe with ham and cheese | crepe 2, ham 2, mozzarella 1.5 | french galette
Seafood paella | white-rice 1.5, prawns 6, mussels 6, squid 0.5, olive-oil 1, peas 0.25 | spanish
Chicken and chorizo paella | white-rice 1.5, chicken-thigh 1, chorizo 0.75, olive-oil 2 tsp, peas 0.25 | spanish
Spanish omelette | egg 3, potato 1, olive-oil 1.5, onion 0.25 | tortilla
Tapas plate | chorizo 0.75, prawns 5, olives 6, sourdough-bread 1, olive-oil 1 | spanish
Garlic prawns with bread | prawns 12, olive-oil 1.5, garlic 3, sourdough-bread 1.5 | gambas spanish shrimp
Patatas bravas | potato 1.25, olive-oil 1.5, aioli 1, salsa 2 | spanish vegetarian
Bratwurst with sauerkraut and mash | sausage 2, cabbage 1, mashed-potato 1, mustard 1 | german sausage
Currywurst and chips | sausage 1.5, tomato-sauce 3, spices 1, hot-chips 1 | german
Pierogi, 8 | pierogi 8, sour-cream 2, butter 2 tsp | polish dumplings
Swedish meatballs and mash | meatballs 7, gravy 0.25 cup, cream 1, mashed-potato 1, jam 1 | ikea
Portuguese grilled fish and potatoes | white-fish 1.25, potato 1.25, olive-oil 1.5 | bacalhau
Cheese fondue with bread | mozzarella 4, wine 0.25, sourdough-bread 3 | swiss
Jollof rice with chicken | white-rice 1.5, tomato-pasta-sauce 0.25, vegetable-oil 1, chicken-thigh 1.25 | african nigerian ghanaian
Ethiopian platter with injera | injera 1.5, lentils 0.75 cup, beef-brisket 0.5, spinach 2, butter 1 | african wat
Bobotie and rice | beef-mince-regular 1, egg 0.5, white-bread 0.5, white-rice 1 | south african
Jerk chicken with rice and peas | chicken-thigh 1.5, white-rice 1, kidney-beans 0.25 cup, coconut-milk 0.25 | jamaican caribbean`],

  ['Seafood', 'seafood fish', `
Salmon, rice and broccoli | salmon 1, white-rice 1, broccoli 1, olive-oil 1 tsp | meal prep
Salmon, potato and greens | salmon 1, potato 1, green-beans 1, olive-oil 2 tsp | vegetables
Salmon and salad | salmon 1, salad-leaves 2, avocado 0.25, salad-dressing 1 | low carb
Salmon with creamy garlic sauce and mash | salmon 1, cream 3, garlic 1, spinach 1, mashed-potato 1 | tuscan
Honey soy salmon and rice | salmon 1, honey 2 tsp, soy-sauce 1, white-rice 1, broccoli 0.5 | 
Miso salmon and rice | salmon 1, soy-sauce 1, sugar 1, white-rice 1, spinach 1 | japanese
Barramundi with vegetables | white-fish 1.25, potato 1, green-beans 1, olive-oil 1 | grilled
Grilled fish and salad | white-fish 1.25, salad-leaves 2, olive-oil 1, lemon-juice 1 | snapper low carb
Fish and rice with vegetables | white-fish 1, white-rice 1, mixed-vegetables 1, olive-oil 2 tsp | basa cod meal prep
Seared tuna steak and salad | tuna-sashimi 11, salad-leaves 2, olive-oil 1, soy-sauce 2 tsp | 
Fish fingers, chips and peas | fish-fingers 5, hot-chips 1, peas 0.5, tomato-sauce 1 | kids
Fish pie | white-fish 0.75, prawns 4, creamy-pasta-sauce 0.25, mashed-potato 1.25, cheddar-cheese 0.5 | 
Tuna patties and salad | tuna-canned 1.5, potato 0.75, egg 0.5, olive-oil 1, salad-leaves 1 | rissoles fish cakes
Crumbed calamari and salad | salt-and-pepper-squid 1, salad-leaves 1, tartare-sauce 1 | squid rings
Garlic prawns and rice | prawns 12, cream 3, garlic 2, butter 2 tsp, white-rice 1 | creamy shrimp
Chilli crab with rice | crab 1.5, sweet-chilli-sauce 2, egg 0.5, vegetable-oil 1, white-rice 1.25 | singapore
Crab cakes, 2 | crab-cake 2, salad-leaves 1, tartare-sauce 1 | american
Seafood boil | prawns 10, crab 0.75, sausage 0.5, corn 1, potato 0.75, butter 1.5 | cajun
Prawn cocktail | prawns 8, salad-leaves 1, mayonnaise 1.5, tomato-sauce 2 tsp | shrimp starter
Lobster roll | bread-roll 1, lobster 1, mayonnaise 1.5 | american
Lobster with garlic butter | lobster 1.5, butter 1.5, garlic 1, salad-leaves 1 | tail
Oysters, 12 | oysters 12, lemon-juice 1 | natural raw dozen
Scallops with butter, 6 | scallops 6, butter 1, garlic 1 | starter
Prawn skewers and salad | prawns 12, olive-oil 2 tsp, salad-leaves 1.5, lemon-juice 1 | shrimp bbq
Sardines on toast | sardines 1, sourdough-bread 2 | tinned
Kedgeree | white-fish 0.75, white-rice 1.25, egg 1, butter 2 tsp, spices 1 | smoked fish curry`],

  ['Chicken dinners', '', `
Chicken breast, rice and broccoli | chicken-breast 1, white-rice 1, broccoli 1.5, olive-oil 2 tsp | meal prep
Chicken breast and sweet potato | chicken-breast 1, sweet-potato 1, green-beans 1, olive-oil 2 tsp | meal prep
Chicken thighs, rice and vegetables | chicken-thigh 1.5, white-rice 1, mixed-vegetables 1 | meal prep
Honey soy chicken and rice | chicken-thigh 1.5, honey 2 tsp, soy-sauce 1, white-rice 1, broccoli 0.5 | 
Roast chicken and vegetables | roast-chicken 1.25, potato 1, pumpkin 0.5, green-beans 0.5, gravy 0.25 cup, olive-oil 2 tsp | sunday roast
Roast chicken and salad | roast-chicken 1.25, salad-leaves 2, salad-dressing 1 | bbq cooked chook
Chicken Kiev and vegetables | chicken-kiev 1, mashed-potato 0.75, mixed-vegetables 1 | garlic
Creamy garlic chicken and mash | chicken-breast 1, cream 4, garlic 2, mashed-potato 1, green-beans 0.5 | tuscan
Apricot chicken and rice | chicken-thigh 1.25, jam 1.5, onion 0.25, white-rice 1.25 | 
Chicken casserole and mash | chicken-thigh 1.25, mixed-vegetables 1, gravy 0.5 cup, mashed-potato 1 | stew
Chicken and leek pie with vegetables | chicken-pie 1, mixed-vegetables 1 | pot pie
Chicken drumsticks and salad | chicken-drumstick 3, salad-leaves 1.5, salad-dressing 1 | baked
Chicken skewers and salad | chicken-skewer 4, salad-leaves 1.5, tzatziki 2 | bbq
Chicken tray bake with potatoes | chicken-thigh 1.5, potato 1.25, capsicum 0.5, olive-oil 1 | sheet pan
Chicken cordon bleu | chicken-schnitzel 1, ham 1, mozzarella 1, mixed-vegetables 1 | 
Lemon pepper chicken with quinoa | chicken-breast 1, quinoa 1, spinach 1, olive-oil 2 tsp | meal prep healthy
Chicken fried rice, homemade | white-rice 1.25, chicken-breast 0.75, egg 1, peas 0.25, soy-sauce 1, vegetable-oil 2 tsp | 
Turkey breast with vegetables | turkey-breast 1.5, potato 1, mixed-vegetables 1, gravy 0.25 cup | roast christmas thanksgiving
Duck breast with vegetables | roast-duck 1.25, potato 1, mixed-vegetables 1 | `],

  ['Beef, lamb and pork dinners', '', `
Steak, potato and vegetables | beef-steak 1, potato 1, mixed-vegetables 1, olive-oil 2 tsp | meat and three veg
Steak and salad | beef-steak 1.25, salad-leaves 2, olive-oil 1 | low carb
Steak, rice and vegetables | beef-steak 1, white-rice 1, broccoli 1, olive-oil 1 tsp | meal prep
Steak and eggs | beef-steak 1, egg 2, butter 2 tsp | low carb
Beef mince and rice bowl | beef-mince-lean 1.25, white-rice 1, mixed-vegetables 0.5, soy-sauce 1 | meal prep ground
Roast beef and vegetables | roast-beef 1.25, potato 1, pumpkin 0.5, peas 0.5, gravy 0.25 cup, olive-oil 2 tsp | sunday roast
Roast lamb and vegetables | roast-lamb 1.25, potato 1, pumpkin 0.5, peas 0.5, gravy 0.25 cup, olive-oil 2 tsp | sunday roast
Roast pork and vegetables | roast-pork 1.25, potato 1, pumpkin 0.5, green-beans 0.5, gravy 0.25 cup, olive-oil 2 tsp | sunday crackling
Lamb chops, mash and peas | lamb-chop 2, mashed-potato 1, peas 0.5 | cutlets
Lamb cutlets and salad | lamb-chop 2, salad-leaves 2, feta 1, salad-dressing 1 | 
Lamb shank and mash | lamb-shank 1, mashed-potato 1, mixed-vegetables 0.5, gravy 0.25 cup | slow cooked
Pork chop, mash and vegetables | pork-chop 1, mashed-potato 1, mixed-vegetables 1, olive-oil 1 tsp | 
Pork belly with vegetables | pork-belly 1, mashed-potato 1, green-beans 1 | crackling
Pulled pork, rice and slaw | pulled-pork 1.25, white-rice 1, coleslaw 0.5, barbecue-sauce 1 | 
Shepherd’s pie | lamb-mince 1, mashed-potato 1, mixed-vegetables 0.5, gravy 0.25 cup | lamb
Cottage pie | beef-mince-regular 1, mashed-potato 1, mixed-vegetables 0.5, gravy 0.25 cup, cheddar-cheese 0.5 | beef shepherds
Beef casserole and mash | beef-brisket 1, mixed-vegetables 1, gravy 0.5 cup, mashed-potato 1 | stew slow cooked
Irish stew | roast-lamb 1.25, potato 1, carrot 1, gravy 0.5 cup | lamb
Meatloaf and mash | rissole 2, mashed-potato 1, peas 0.5, tomato-sauce 1 | american
Rissoles, mash and vegetables | rissole 2, mashed-potato 1, mixed-vegetables 1, gravy 0.25 cup | 
Meatballs, mash and gravy | meatballs 6, mashed-potato 1, peas 0.5, gravy 0.25 cup | 
Sausages, mash and vegetables | sausage 2, mashed-potato 1, mixed-vegetables 1 | bbq snags
Curried sausages and rice | sausage 1.75, curry-sauce 0.5, peas 0.25, white-rice 1 | 
Savoury mince on toast | beef-mince-regular 1, mixed-vegetables 0.5, gravy 0.25 cup, white-bread 2 | 
Corned beef, potato and cabbage | corned-beef 3, potato 1, cabbage 1, creamy-pasta-sauce 0.25 | silverside
Beef Wellington and vegetables | beef-wellington 1, potato 0.5, green-beans 1 | 
Stuffed capsicums, 2 | capsicum 2, beef-mince-regular 0.75, white-rice 0.5, mozzarella 1 | peppers
Barbecue plate | sausage 1, beef-steak 0.5, bread-roll 1, coleslaw 1, potato-salad 1 | bbq aussie
Christmas lunch | ham 4, turkey-breast 0.75, potato 1.25, pumpkin 0.5, green-beans 0.5, gravy 0.25 cup | roast
Kangaroo steak and vegetables | kangaroo 1.25, sweet-potato 0.75, green-beans 1, olive-oil 2 tsp | roo`],

  ['Vegetarian and vegan', 'vegetarian meatless', `
Tofu, rice and vegetables | tofu-firm 1.25, white-rice 1, broccoli 1, soy-sauce 1, vegetable-oil 1 tsp | vegan
Tempeh stir-fry and rice | tempeh 1.25, mixed-vegetables 1, soy-sauce 1, vegetable-oil 2 tsp, white-rice 1 | vegan stirfry
Buddha bowl | quinoa 1, chickpeas 0.5 cup, sweet-potato 0.5, avocado 0.5, spinach 1, tahini 1 | vegan nourish
Vegetable stir-fry and noodles | mixed-vegetables 2, egg-noodles 1.25, soy-sauce 1, vegetable-oil 1 | stirfry
Veggie patties and salad | veggie-patty 2, salad-leaves 1.5, hummus 1 | 
Halloumi and roast vegetable salad | halloumi 3, pumpkin 0.5, capsicum 0.5, salad-leaves 1.5, olive-oil 2 tsp | grilled
Baked potato with beans and cheese | potato 1.5, baked-beans 0.5 cup, cheddar-cheese 1 | jacket spud
Baked potato with sour cream | potato 1.5, sour-cream 2, butter 2 tsp | jacket spud
Loaded sweet potato with black beans | sweet-potato 1.5, black-beans 0.5 cup, guacamole 2, sour-cream 1 | baked jacket
Zucchini slice and salad | zucchini-slice 1.5, salad-leaves 1 | egg bake
Vegetable frittata | egg 3, spinach 1, capsicum 0.25, feta 1, olive-oil 1 tsp | omelette
Lentil shepherd’s pie | lentils 1 cup, mashed-potato 1.25, mixed-vegetables 0.5, tomato-pasta-sauce 0.25 | shepherds vegan
Stuffed mushrooms, 4 | mushrooms 2, ricotta 0.25, parmesan 2, olive-oil 1 tsp | 
Vegetable curry and rice | mixed-vegetables 1.5, chickpeas 0.5 cup, creamy-curry-sauce 0.5, white-rice 1 | vegan
Beans and rice | black-beans 1 cup, white-rice 1.25, salsa 2, olive-oil 1 tsp | vegan
Roast vegetables and hummus | pumpkin 0.75, sweet-potato 0.5, capsicum 0.5, olive-oil 1, hummus 2 | vegan
Cauliflower steak with tahini | cauliflower 3, olive-oil 1, tahini 1, chickpeas 0.5 cup | vegan
Bean chilli with corn chips | kidney-beans 1 cup, tomato-pasta-sauce 0.5, corn-chips 1.5, sour-cream 1 | mexican`],

  ['Soups', 'soup', `
Chicken noodle soup | chicken-noodle-soup 1.25 | 
Chicken and corn soup | chicken-and-corn-soup 1.25 | chinese sweetcorn
Pumpkin soup and bread | pumpkin-soup 1, sourdough-bread 1, butter 1 tsp | vegetarian
Tomato soup and toastie | tomato-soup 1, white-bread 2, cheddar-cheese 1.5, butter 2 tsp | grilled cheese sandwich vegetarian
Minestrone and bread | minestrone 1.25, sourdough-bread 1 | vegetarian vegetable italian
Vegetable soup | minestrone 1.25 | vegetarian vegan
Potato and leek soup with bread | potato-and-leek-soup 1.25, sourdough-bread 1 | vegetarian
Pea and ham soup | pea-and-ham-soup 1.25 | split
Lentil soup and bread | lentil-soup 1.25, sourdough-bread 1 | vegetarian vegan
Broccoli and cheddar soup | potato-and-leek-soup 1, broccoli 1, cheddar-cheese 1 | vegetarian
Mushroom soup and bread | mushroom-soup 1.25, sourdough-bread 1 | cream vegetarian
Beef and vegetable soup | beef-and-vegetable-soup 1.5 | barley
Seafood chowder and bread | seafood-chowder 1.25, sourdough-bread 1 | clam
Mexican chicken tortilla soup | tomato-soup 1, chicken-breast 0.5, corn-chips 1, avocado 0.25 | `],

  ['Salads and bowls', 'salad healthy', `
Chicken Caesar salad | chicken-breast 0.75, salad-leaves 2, bacon 1, egg 1, parmesan 2, salad-dressing 2 | ceasar
Caesar salad | salad-leaves 2, bacon 1, egg 1, parmesan 2, white-bread 0.5, salad-dressing 2 | ceasar
Chicken salad | chicken-breast 1, salad-leaves 2, tomato 1, cucumber 0.5, salad-dressing 1 | garden
Chicken and avocado salad | chicken-breast 0.75, avocado 0.5, salad-leaves 2, tomato 0.5, olive-oil 2 tsp | 
Cobb salad | chicken-breast 0.75, bacon 2, egg 1, avocado 0.25, salad-leaves 2, tomato 0.5, salad-dressing 1 | american
Tuna salad | tuna-canned 1.5, salad-leaves 2, tomato 1, cucumber 0.5, olive-oil 2 tsp | 
Tuna and bean salad | tuna-canned 1.5, kidney-beans 0.5 cup, tomato 0.5, onion 0.25, olive-oil 2 tsp | 
Niçoise salad | tuna-canned 1.5, egg 1, potato 0.75, green-beans 0.5, olives 6, olive-oil 1 | nicoise french tuna
Garden salad | salad-leaves 2, tomato 1, cucumber 0.25, salad-dressing 1 | side vegetarian
Steak salad | beef-steak 0.75, salad-leaves 2, tomato 1, feta 1, olive-oil 2 tsp | beef
Lamb and feta salad | roast-lamb 1, salad-leaves 2, feta 1, cucumber 0.5, olive-oil 2 tsp | greek
Prawn and avocado salad | prawns 10, avocado 0.5, salad-leaves 2, salad-dressing 1 | shrimp mango
Smoked salmon salad | smoked-salmon 4, avocado 0.5, salad-leaves 2, olive-oil 2 tsp | 
Egg and potato salad | potato 1.25, egg 2, mayonnaise 1.5 | 
Pumpkin, feta and spinach salad | pumpkin 1, feta 1.5, spinach 2, walnuts 0.5, olive-oil 2 tsp | roast vegetarian
Beetroot and goat’s cheese salad | beetroot 2, feta 1.5, walnuts 0.75, salad-leaves 2, olive-oil 2 tsp | goats vegetarian
Quinoa salad with chickpeas | quinoa 1, chickpeas 0.5 cup, cucumber 0.25, tomato 0.5, feta 1, olive-oil 2 tsp | vegetarian
Lentil and feta salad | lentils 1 cup, feta 1, tomato 0.5, spinach 1, olive-oil 2 tsp | vegetarian
Tabbouleh and chicken | tabbouleh 1.5, chicken-breast 0.75 | lebanese
Waldorf salad | apple 0.75, walnuts 0.75, salad-leaves 1.5, mayonnaise 1.5 | vegetarian
Asian chicken noodle salad | rice-noodles 1, chicken-breast 0.75, cabbage 1, carrot 0.5, peanuts 0.25, sweet-chilli-sauce 1 | crunchy
Chicken and quinoa bowl | chicken-breast 0.75, quinoa 1, avocado 0.25, spinach 1, salad-dressing 1 | meal prep nourish
Chicken and brown rice bowl | chicken-breast 1, brown-rice 1, broccoli 1, avocado 0.25, soy-sauce 2 tsp | meal prep
Cottage cheese bowl | cottage-cheese 1, tomato 1, cucumber 0.25, avocado 0.25 | high protein`],

  ['Sandwiches, wraps and toasties', 'sandwich lunch', `
Ham and cheese sandwich | white-bread 2, ham 2, cheddar-cheese 1, butter 2 tsp | sanga
Ham and cheese toastie | white-bread 2, ham 2, cheddar-cheese 2, butter 2 tsp | toasted jaffle
Cheese toastie | white-bread 2, cheddar-cheese 2, butter 1 | grilled jaffle vegetarian
Tomato and cheese toastie | white-bread 2, cheddar-cheese 2, tomato 0.5, butter 2 tsp | jaffle vegetarian
Baked bean jaffle | white-bread 2, baked-beans 0.5 cup, cheddar-cheese 1, butter 2 tsp | toastie vegetarian
Ham, cheese and tomato croissant | croissant 1.25, ham 1, cheddar-cheese 1, tomato 0.25 | 
Chicken and salad sandwich | multigrain-bread 2, chicken-breast 0.5, salad-leaves 0.5, tomato 0.5, mayonnaise 1 | sanga
Chicken schnitzel roll | bread-roll 1.5, chicken-schnitzel 0.75, salad-leaves 0.5, mayonnaise 1 | schnitty
Chicken, avocado and mayo sandwich | multigrain-bread 2, chicken-breast 0.5, avocado 0.25, mayonnaise 2 tsp | 
Turkey and cranberry sandwich | multigrain-bread 2, turkey-breast 0.75, jam 2 tsp, mozzarella 0.5 | brie
Tuna sandwich | multigrain-bread 2, tuna-canned 1.25, mayonnaise 1, salad-leaves 0.5 | mayo sanga
Tuna melt | white-bread 2, tuna-canned 1.25, mayonnaise 1, cheddar-cheese 1.5 | toastie
Egg and lettuce sandwich | white-bread 2, egg 2, mayonnaise 1, salad-leaves 0.25 | salad mayo sanga
BLT | white-bread 2, bacon 3, salad-leaves 0.5, tomato 0.5, mayonnaise 1 | bacon lettuce tomato
Club sandwich | white-bread 3, chicken-breast 0.5, bacon 2, tomato 0.5, salad-leaves 0.5, mayonnaise 1.5 | 
Reuben sandwich | rye-bread 2, corned-beef 2.5, mozzarella 1, cabbage 0.5, mayonnaise 1 | pastrami
Roast beef sandwich | sourdough-bread 2, roast-beef 0.75, salad-leaves 0.5, mustard 1 | 
Philly cheesesteak | bread-roll 1.5, beef-steak 0.5, onion 0.5, capsicum 0.25, mozzarella 1.5, vegetable-oil 2 tsp | american
Meatball sub | bread-roll 1.5, meatballs 5, tomato-pasta-sauce 0.25, mozzarella 1 | 
Salad sandwich | multigrain-bread 2, salad-leaves 1, tomato 0.5, beetroot 0.5, cheddar-cheese 1, butter 1 tsp | vegetarian
Italian deli roll | bread-roll 1.5, salami 4, ham 1, mozzarella 1, salad-leaves 0.5, olive-oil 1 tsp | sub panini mortadella
Caprese panini | focaccia 1.25, mozzarella 2, tomato 0.5, pesto 1 | italian vegetarian
Chicken pesto focaccia | focaccia 1.25, chicken-breast 0.5, pesto 1, mozzarella 1 | panini
Smoked salmon bagel | bagel 1, smoked-salmon 3, cream-cheese 1.5 | lox
Cream cheese bagel | bagel 1, cream-cheese 2 | vegetarian
Chicken wrap | wrap 1, chicken-breast 0.75, salad-leaves 1, cheddar-cheese 1, mayonnaise 1 | 
Chicken Caesar wrap | wrap 1, chicken-breast 0.75, bacon 1, salad-leaves 1, parmesan 1, salad-dressing 1.5 | ceasar
Crispy chicken wrap | wrap 1, chicken-schnitzel 0.75, salad-leaves 1, mayonnaise 1 | sweet chilli snack
Turkey wrap | wrap 1, turkey-breast 0.75, salad-leaves 1, avocado 0.25, cream-cheese 2 tsp | 
Tuna wrap | wrap 1, tuna-canned 1.25, salad-leaves 1, mayonnaise 1 | 
Hummus and roast vegetable wrap | wrap 1, hummus 2, capsicum 0.5, eggplant 0.25, spinach 1, feta 0.5 | vegetarian
Avocado and cheese sandwich | multigrain-bread 2, avocado 0.5, cheddar-cheese 1 | vegetarian
Peanut butter and jam sandwich | white-bread 2, peanut-butter 1.5, jam 1 | pbj jelly
Vegemite and cheese sandwich | white-bread 2, yeast-spread 1, cheddar-cheese 1, butter 2 tsp | vegetarian
Quiche and salad | quiche 1, salad-leaves 1, salad-dressing 1 | egg bacon lorraine`],

  ['Breakfast', 'breakfast brekkie', `
Bacon and eggs on toast | bacon 2, egg 2, sourdough-bread 2, butter 2 tsp | fried
Big breakfast | bacon 2, egg 2, sausage 1, hash-brown 1, tomato 0.5, mushrooms 0.5, sourdough-bread 2, butter 2 tsp | full english
Vegetarian big breakfast | egg 2, halloumi 2, hash-brown 1, mushrooms 0.5, avocado 0.25, sourdough-bread 1 | 
Eggs on toast | egg 2, sourdough-bread 2, butter 2 tsp | poached fried
Scrambled eggs on toast | egg 3, milk-full-cream 0.25, sourdough-bread 2, butter 1 | 
Chilli scrambled eggs on toast | egg 3, chilli 0.5, feta 1, sourdough-bread 2, olive-oil 1 | folded
Boiled eggs and toast | egg 2, white-bread 2, butter 2 tsp | soldiers soft
Boiled eggs, 2 | egg 2 | hard snack
Avocado toast | sourdough-bread 2, avocado 0.5, feta 0.5 | avo smashed
Avocado toast with eggs | sourdough-bread 2, avocado 0.5, egg 2 | avo smashed poached
Smoked salmon and eggs on toast | smoked-salmon 3, egg 2, sourdough-bread 1, avocado 0.25 | 
Eggs Benedict | english-muffin 1, ham 2, egg 2, hollandaise 2 | benny
Eggs Florentine | english-muffin 1, spinach 2, egg 2, hollandaise 2 | benny vegetarian
Eggs Royale | english-muffin 1, smoked-salmon 3, egg 2, hollandaise 2 | benny salmon
Bacon and egg roll | bread-roll 1, bacon 2, egg 1, barbecue-sauce 1 | burger
Bacon and egg muffin | english-muffin 1, bacon 1, egg 1, cheddar-cheese 1 | mcmuffin mcdonalds maccas
Sausage and egg muffin | english-muffin 1, sausage 0.75, egg 1, cheddar-cheese 1 | mcmuffin mcdonalds maccas
Breakfast burrito | breakfast-burrito 1 | wrap egg
Breakfast wrap, bacon and egg | wrap 1, bacon 2, egg 2, spinach 1, barbecue-sauce 1 | 
Cheese and ham omelette | egg 3, ham 2, cheddar-cheese 1, butter 2 tsp | omelet
Mushroom and cheese omelette | egg 3, mushrooms 0.5, cheddar-cheese 1, butter 2 tsp | omelet vegetarian
Spinach and feta omelette | egg 3, spinach 1, feta 1, olive-oil 1 tsp | omelet vegetarian
Egg white omelette | egg-white 5, spinach 1, tomato 0.5, feta 0.5 | omelet low
Baked beans on toast | baked-beans 1 cup, wholemeal-bread 2, butter 2 tsp | 
Mushrooms on toast | mushrooms 1.5, butter 1, sourdough-bread 2 | vegetarian
Corn fritters with bacon | corn-fritter 3, bacon 2, avocado 0.25 | 
Hash browns, 2 | hash-brown 2 | side
Porridge with banana | rolled-oats-dry 0.5, milk-full-cream 1, banana 1, honey 2 tsp | oats oatmeal
Porridge with berries | rolled-oats-dry 0.5, milk-full-cream 1, berries 0.5, honey 1 tsp | oats oatmeal
Porridge with water | rolled-oats-dry 0.75 | oats oatmeal plain
Protein oats | rolled-oats-dry 0.5, milk-skim 1, protein-powder 1, berries 0.5 | proats oatmeal porridge
Overnight oats | rolled-oats-dry 0.5, greek-yoghurt 0.5, milk-full-cream 0.5, chia-seeds 1, berries 0.5, honey 1 tsp | bircher
Bircher muesli | bircher-muesli 1 | oats
Weet-Bix and milk | wheat-biscuit-cereal 3, milk-full-cream 0.75 | weetbix cereal
Weet-Bix with banana and honey | wheat-biscuit-cereal 3, milk-full-cream 0.75, banana 1, honey 1 tsp | weetbix cereal
Corn flakes and milk | flake-cereal 1.5, milk-full-cream 0.75 | cereal cornflakes
Granola and milk | granola 0.5, milk-full-cream 0.75 | cereal
Muesli, yoghurt and berries | muesli 0.5, greek-yoghurt 1, berries 0.5 | granola yogurt
Yoghurt with fruit and honey | greek-yoghurt 1, berries 0.5, honey 2 tsp | yogurt
High-protein yoghurt with berries | high-protein-yoghurt 1, berries 0.5 | yogurt chobani yopro
Chia pudding | chia-seeds 3, almond-milk 0.75, berries 0.5, maple-syrup 2 tsp | vegan
Peanut butter toast | wholemeal-bread 2, peanut-butter 2 | pb
Peanut butter and banana toast | wholemeal-bread 2, peanut-butter 2, banana 1 | pb
Vegemite toast | white-bread 2, yeast-spread 1, butter 2 tsp | marmite
Jam toast | white-bread 2, jam 1, butter 2 tsp | 
Honey toast | white-bread 2, honey 1, butter 2 tsp | 
Cheese on toast | white-bread 2, cheddar-cheese 2 | 
Ricotta and honey toast | sourdough-bread 2, ricotta 0.25, honey 2 tsp | 
Raisin toast with butter | raisin-toast 2, butter 2 tsp | fruit
Crumpets with honey | crumpet 2, butter 2 tsp, honey 1 | 
Pancakes with maple syrup | pancake 3, maple-syrup 2, butter 1 tsp | hotcakes
Pancakes with bacon | pancake 3, bacon 2, maple-syrup 1.5 | hotcakes american
Protein pancakes | egg 2, banana 1, rolled-oats-dry 0.25, protein-powder 1 | 
Waffles with ice cream | waffle 2, ice-cream 1, maple-syrup 1 | 
French toast with maple syrup | french-toast 2, maple-syrup 1.5, berries 0.5 | 
Croissant with jam | croissant 1, jam 1 | french
Ham and cheese croissant | croissant 1, ham 1, cheddar-cheese 1 | 
Banana bread with butter | banana-bread 1, butter 2 tsp | cafe
Blueberry muffin | blueberry-muffin 1 | cafe
Acai bowl | acai-bowl 1 | granola`],

  ['Snacks and sides', 'snack', `
Apple and peanut butter | apple 1, peanut-butter 1 | 
Banana | banana 1 | fruit
Fruit salad | fruit-salad 1.5 | 
Cheese and crackers | cheddar-cheese 2, cracker 6 | 
Hummus with carrot sticks | hummus 3, carrot 1 | dip vegetarian
Rice cakes with peanut butter | rice-cake 2, peanut-butter 1 | 
Rice cakes with avocado | rice-cake 2, avocado 0.25 | 
Rice cakes with tuna | rice-cake 3, tuna-canned 1 | 
Tuna and crackers | tuna-canned 1, cracker 6 | 
Handful of mixed nuts | almonds 0.5, cashews 0.5 | trail
Trail mix | almonds 0.5, cashews 0.5, dried-fruit 0.5, chocolate 1 | scroggin
Protein bar | protein-bar 1 | 
Muesli bar | muesli-bar 1 | 
Beef jerky | beef-jerky 1.5 | biltong
Popcorn | popcorn 3 | cinema movie
Potato crisps | potato-crisps 1 | chips packet
Bliss balls, 2 | bliss-ball 2 | protein balls
Edamame | edamame 1 | japanese vegan
Yoghurt tub | flavoured-yoghurt 1 | yogurt
Hot chips, small | hot-chips 0.75 | fries
Sweet potato chips | sweet-potato-chips 1 | fries
Onion rings, 8 | onion-rings 8 | 
Mozzarella sticks, 5 | mozzarella-stick 5, tomato-pasta-sauce 0.25 | cheese
Party pies, 3 | party-pie 3, tomato-sauce 1 | mini
Cheese board | cheddar-cheese 2, brie 1, cracker 8, grapes 0.5 | grazing platter
Creamy potato bake | potato-bake 1 | gratin side
Mashed potato | mashed-potato 1 | side
Coleslaw | coleslaw 1 | side
Potato salad | potato-salad 1 | side`],

  ['Desserts and sweets', 'dessert sweet cake', `
Ice cream, 2 scoops | ice-cream 2 | 
Gelato, 2 scoops | gelato 2 | italian
Banana split | banana 1, ice-cream 2, chocolate 2, cream 1 | sundae
Apple pie and ice cream | apple-pie 1, ice-cream 1 | 
Apple crumble and custard | apple-crumble 1, custard 0.5 | 
Sticky date pudding and ice cream | sticky-date-pudding 1, ice-cream 1 | toffee
Chocolate cake | chocolate-cake 1 | mud
Carrot cake | carrot-cake 1 | 
Cheesecake | cheesecake 1 | 
Tiramisu | tiramisu 1 | italian
Pavlova | pavlova 1 | meringue
Chocolate brownie | brownie 1 | 
Brownie and ice cream | brownie 1, ice-cream 1 | 
Chocolate mousse | chocolate-mousse 1 | french
Lamington | lamington 1 | 
Doughnut | doughnut 1 | donut
Scones with jam and cream, 2 | scone 2, jam 1, cream 2 | devonshire tea
Chocolate chip cookie, large | cookie 1 | biscuit cafe subway
Chocolate biscuits, 2 | chocolate-biscuit 2 | tim tams
Portuguese custard tart | custard-tart 1 | pastel de nata
Churros with chocolate, 3 | churros 3, chocolate 2 | spanish mexican
Baklava, 2 | baklava 2 | greek turkish
Cannoli | cannoli 1 | italian
Panna cotta | panna-cotta 1 | italian
Crème brûlée | creme-brulee 1 | french custard
Crepe with chocolate spread | crepe 1, chocolate-spread 2 | nutella french
Gulab jamun, 2 | gulab-jamun 2 | indian
Mochi ice cream, 3 | mochi-ice-cream 3 | japanese
Brigadeiro, 3 | brigadeiro 3 | brazilian
Rice pudding | rice-pudding 1 | 
Chocolate, 6 squares | chocolate 6 | block
Chocolate bar | chocolate 4.5 | snickers mars
Lollies, small handful | lollies 1 | candy sweets gummies`],

  ['Shakes and drinks', 'drink', `
Protein shake with milk | protein-powder 1, milk-full-cream 1 | whey
Protein shake with skim milk | protein-powder 1, milk-skim 1 | whey
Protein shake with water | protein-powder 1 | whey
Double protein shake with milk | protein-powder 2, milk-full-cream 1.25 | whey
Banana protein smoothie | protein-powder 1, milk-full-cream 1, banana 1, peanut-butter 1 | shake whey
Berry protein smoothie | protein-powder 1, milk-skim 1, berries 1 | shake whey
Mass gainer shake | protein-powder 1.5, milk-full-cream 1.5, banana 1, rolled-oats-dry 0.5, peanut-butter 2 | bulking whey
Green smoothie | spinach 2, banana 1, almond-milk 1, apple 0.5 | 
Fruit smoothie | fruit-smoothie 1 | boost juice
Mango smoothie | mango 1, greek-yoghurt 0.5, milk-full-cream 0.75 | lassi
Milkshake | milkshake 1 | chocolate vanilla
Iced coffee | iced-coffee 1 | 
Latte or flat white | flat-white-or-latte 1 | coffee cappuccino
Hot chocolate | hot-chocolate 1 | milo cocoa
Chai latte | chai-latte 1 | 
Bubble tea | bubble-tea 1 | boba milk tea
Orange juice | orange-juice 1 | 
Soft drink, can | soft-drink 1 | coke cola soda
Beer, can or stubby | beer 1 | alcohol
Beer, pint | beer 1.5 | alcohol schooner
Glass of wine | wine 1 | alcohol red white
Spirit and mixer | spirits 1, soft-drink 0.5 | alcohol vodka gin rum whisky coke
Espresso martini | spirits 1.5, sugar 3 | alcohol cocktail
Margarita | spirits 2, sugar 2 | alcohol cocktail`],
];

const readPart = (text) => {
  const [food, qty, ...unit] = text.trim().split(' ');
  return { food, qty: Number(qty), unit: unit.join(' ') || Object.keys(FOODS.get(food)?.units ?? {})[0] };
};
export const COMMON_MEALS = GROUPS.flatMap(([group, tags, rows]) => rows.trim().split('\n').map((row) => {
  const [name, parts, also] = row.split('|').map((s) => s.trim());
  return { name, group, also: `${also} ${tags}`, parts: parts.split(',').map(readPart) };
}));

const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').replace(/yogurt/g, 'yoghurt').replace(/[^a-z0-9]+/g, ' ');
const LINKS = new Set(['a', 'an', 'and', 'with', 'the', 'of', 'on', 'or', 'some', 'e', 'in']);
const wordsOf = (text) => plain(text).split(' ').filter((w) => w && !LINKS.has(w)).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w));
const labels = new Map(COMMON_MEALS.map((m) => [m, { name: ` ${plain(m.name)} `, all: ` ${plain(`${m.name} ${m.also}`)} ` }]));

// Every word must start a word of the meal's name or other names. Whole words come before part words, and the name before other names.
export function findMeals(text) {
  const words = wordsOf(text);
  const starts = (label) => words.every((w) => label.includes(` ${w}`));
  const whole = (label) => words.every((w) => label.includes(` ${w} `) || label.includes(` ${w}s `));
  const rank = (m) => { const l = labels.get(m); return whole(l.name) ? 0 : whole(l.all) ? 1 : starts(l.name) ? 2 : 3; };
  return COMMON_MEALS.filter((m) => starts(labels.get(m).all)).map((m) => [m, rank(m)]).sort((a, b) => a[1] - b[1]).map(([m]) => m);
}
// For when nothing matches every word: the meals that match the most, if that's at least half.
export function closeMeals(text, limit = 8) {
  const words = wordsOf(text);
  const scored = COMMON_MEALS.map((m) => [m, words.filter((w) => labels.get(m).all.includes(` ${w}`)).length]);
  const best = Math.max(...scored.map(([, n]) => n));
  return best > 0 && best >= words.length / 2 ? scored.filter(([, n]) => n === best).slice(0, limit).map(([m]) => m) : [];
}
