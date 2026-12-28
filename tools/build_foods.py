"""Builds docs/data/foods.txt and docs/data/products.txt, the searchable food lists.

  python3 tools/build_foods.py AFCD.csv HEADER.tsv PRODUCTS.tsv

AFCD.csv      Australian Food Composition Database, Release 3, nutrient profiles per 100 g (FSANZ)
HEADER.tsv    first line of the Open Food Facts export (en.openfoodfacts.org.products.csv)
PRODUCTS.tsv  its lines that contain "en:australia"

Each output line is: name, kcal and protein per 100 g (or 100 ml), then "unit=grams" pairs, separated by tabs.
"""
import csv
import re
import sys
from collections import defaultdict
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'docs' / 'data'


def num(text):
    try:
        n = float(text)
    except (TypeError, ValueError):
        return None
    return n if 0 <= n < 100000 else None


def short(n, places=1):
    return f'{n:.{places}f}'.rstrip('0').rstrip('.') if places else str(round(n))


def line(name, kcal, protein, units):
    return '\t'.join([name, short(kcal, 0), short(protein), *(f'{u}={short(g, 1)}' for u, g in units)])


# --- Everyday foods -------------------------------------------------------------

DRY = re.compile(r'\b(powder|granules|dry|dried|uncooked|base)\b')
# Typical amounts by food group (first digits of the classification). Rules are tried in order: (pattern or None, units).
UNITS = {
    '112': [(r'powder|granules|dry|mix, with', [('tsp', 2), ('tbsp', 7)]), (None, [('cup', 250)])],
    '115': [(r'base', [('tbsp', 24)]), (None, [('glass', 250)])],
    '116': [(None, [('can', 375), ('glass', 250)])],
    '117': [(None, [('can', 250)])],
    '119': [(r'^beverage base|cocoa', [('tbsp', 10), ('tsp', 3)]), (None, [('cup', 250)])],
    '11': [(None, [('glass', 250), ('cup', 250)])],
    '121': [(r'boiled|cooked, |steamed', [('cup', 170)]), (None, [('cup', 150), ('tbsp', 12)])],
    '122': [(r'crumbs', [('cup', 110), ('tbsp', 9)]), (r'roll', [('roll', 65)]), (None, [('slice', 35)])],
    '123': [(r'roll|bun', [('roll', 65)]), (r'flat|tortilla|naan|pita', [('piece', 60)]), (None, [('slice', 35)])],
    '124': [(r'boiled|cooked', [('cup', 160), ('serve', 200)]), (None, [('serve', 75)])],
    '125': [(None, [('serve', 40)])],
    '126': [(r'^porridge', [('cup', 260)]), (None, [('serve', 40)])],
    '131': [(None, [('biscuit', 14)])],
    '132': [(r'cake', [('piece', 10)]), (None, [('biscuit', 6)])],
    '133': [(r'muffin|cupcake', [('piece', 100)]), (None, [('slice', 75)])],
    '134': [(r'croissant', [('piece', 60)]), (r'pastry, (puff|short|filo)', [('sheet', 170)]), (r'pie', [('pie', 175)]), (None, [('piece', 110)])],
    '135': [(r'pizza', [('slice', 105)]), (r'dry', [('serve', 60)]), (None, [('serve', 220), ('cup', 200)])],
    '136': [(None, [('piece', 60)])],
    '14': [(None, [('tbsp', 18), ('tsp', 4.5)])],
    '151': [(None, [('fillet', 150)])],
    '152': [(r'prawn', [('prawn', 12), ('serve', 100)]), (None, [('serve', 100)])],
    '153': [(None, [('serve', 120)])],
    '154': [(None, [('small can', 70), ('serve', 100)])],
    '155': [(r'paste', [('tsp', 6)]), (r'finger', [('finger', 25)]), (None, [('piece', 120)])],
    '161': [(r'canned|stewed|juice', [('cup', 250)]), (None, [('piece', 165)])],
    '162': [(None, [('cup', 145)])],
    '163': [(r'canned|segment', [('cup', 200)]), (r'mandarin', [('piece', 75)]), (r'lemon|lime|cumquat', [('piece', 60)]), (r'grapefruit|pomelo', [('piece', 230)]), (None, [('piece', 140)])],
    '164': [(r'canned|frozen|cherry', [('cup', 180)]), (r'apricot', [('piece', 40)]), (r'plum', [('piece', 70)]), (None, [('piece', 140)])],
    '165': [(r'^banana', [('piece', 118)]), (r'^mango, .*(raw|peeled)', [('mango', 200), ('cup', 165)]), (None, [('cup', 160)])],
    '166': [(r'kiwi', [('piece', 75)]), (None, [('cup', 155)])],
    '167': [(None, [('cup', 240)])],
    '168': [(None, [('handful', 30), ('tbsp', 14)])],
    '171': [(r'yolk', [('yolk', 17)]), (r'white', [('egg white', 33)]), (None, [('egg', 52)])],
    '172': [(None, [('serve', 120)])],
    '185': [(None, [('sausage', 75)])],
    '186': [(r'bacon', [('rasher', 30)]), (r'sausage', [('sausage', 75)]), (None, [('slice', 20)])],
    '187': [(r'meatball|rissole', [('rissole', 80)]), (None, [('cup', 250)])],
    '189': [(r'nugget', [('nugget', 20)]), (None, [('piece', 120)])],
    '18': [(r'\bfat, ', [('tbsp', 18)]), (r'mince', [('serve', 125)]), (r'\braw\b', [('serve', 150)]), (None, [('serve', 120)])],
    '191': [(r'powder,', [('tbsp', 8)]), (r'condensed', [('tbsp', 25)]), (None, [('cup', 255), ('tbsp', 20)])],
    '192': [(None, [('small tub', 170), ('cup', 260)])],
    '193': [(None, [('tbsp', 20), ('cup', 250)])],
    '194': [(r'cottage|ricotta', [('tbsp', 20), ('cup', 230)]), (None, [('slice', 20), ('serve', 40)])],
    '203': [(None, [('slice', 20)])],
    '195': [(r'stick', [('stick', 65)]), (None, [('scoop', 50)])],
    '196': [(None, [('cup', 260)])],
    '197': [(None, [('small tub', 120)])],
    '198': [(None, [('cup', 260)])],
    '201': [(None, [('cup', 255)])],
    '205': [(None, [('small tub', 160)])],
    '206': [(None, [('serve', 100)])],
    '212': [(None, [('serve', 15)])],
    '213': [(None, [('cup', 250)])],
    '221': [(None, [('tbsp', 11), ('tsp', 3)])],
    '222': [(r'butter|paste', [('tbsp', 22), ('tsp', 5.5)]), (r'^water|milk|cream', [('cup', 250)]), (None, [('handful', 30)])],
    '231': [(r'powder|dry mix', [('tbsp', 10)]), (r'stock|prepared', [('cup', 250), ('tbsp', 20)]), (None, [('tbsp', 21), ('tsp', 5)])],
    '23': [(None, [('tbsp', 20)])],
    '241': [(r'starch|flour', [('tbsp', 12)]), (r'chips|wedges|fries|hash|gem', [('serve', 150)]), (None, [('potato', 170), ('cup', 150)])],
    '244': [(r'^(basil|parsley|coriander|mint|dill|chives|thyme|rosemary|sage|oregano)', [('tbsp', 3)]), (None, [('cup', 50), ('serve', 75)])],
    '246': [(r'paste|sauce', [('tbsp', 22)]), (r'puree|canned', [('cup', 250)]), (r'cherry', [('tomato', 15)]), (r'dried', [('serve', 15)]), (None, [('tomato', 120)])],
    '248': [(r'garlic', [('clove', 4)]), (r'ginger|chilli', [('tsp', 4)]), (None, [('serve', 75), ('cup', 120)])],
    '24': [(r'dried', [('serve', 30)]), (None, [('serve', 75), ('cup', 125)])],
    '252': [(r'flour', [('cup', 100)]), (r'paste', [('tbsp', 18)]), (None, [('cup', 260), ('small can', 220)])],
    '25': [(None, [('cup', 180)])],
    '262': [(r'taco', [('shell', 13)]), (None, [('handful', 25)])],
    '26': [(None, [('small packet', 45)])],
    '271': [(r'honey|syrup|treacle', [('tbsp', 28), ('tsp', 7)]), (None, [('tsp', 4), ('tbsp', 16)])],
    '272': [(None, [('tbsp', 26), ('tsp', 6.5)])],
    '273': [(r'stick', [('stick', 75)]), (None, [('serve', 100)])],
    '281': [(r'^bar', [('bar', 50)]), (None, [('square', 10), ('serve', 25)])],
    '283': [(r'ball', [('ball', 25)]), (None, [('bar', 35)])],
    '284': [(None, [('handful', 30)])],
    '291': [(None, [('can', 375), ('glass', 285)])],
    '292': [(None, [('glass', 150)])],
    '293': [(None, [('shot', 30)])],
    '294': [(None, [('bottle', 330)])],
    '295': [(None, [('tbsp', 20)])],
    '301': [(None, [('scoop', 30)])],
    '311': [(None, [('tsp', 5)])],
    '313': [(None, [('tsp', 2)])],
    '31': [(None, [('tsp', 4)])],
    '33': [(None, [('serve', 120)])],
}


def typical(group, name):
    for size in (3, 2):
        for pattern, units in UNITS.get(group[:size], []):
            if pattern is None or re.search(pattern, name.lower()):
                return units
    return []


def everyday(path):
    out = {}
    with open(path, encoding='utf-8-sig', newline='') as f:
        rows = csv.reader(f)
        next(rows)
        for r in rows:
            group, name = r[1], re.sub(r'\s+', ' ', r[3]).strip()
            kj, protein = num(r[4]), num(r[7])
            if kj is None or protein is None or group.startswith('321'):  # 321: breast milk
                continue
            # Cooked from raw at home, so the app can add oil for the cooking method.
            raw = re.search(r'\braw\b', name) and group[:2] in ('15', '17', '18', '24', '33')
            out[name] = line(name, kj / 4.184, protein, typical(group, name)) + ('\t+' if raw else '')
    return [out[n] for n in sorted(out, key=str.lower)]


# --- Products -------------------------------------------------------------------

# Lowest and highest believable kcal per 100 g, for names where a per-serve figure is often entered by mistake.
RANGES = [
    (r'\b(olive|canola|sunflower|vegetable|grapeseed|sesame|peanut|avocado|coconut|rice bran|macadamia) oil$', 700, 905),
    (r'\bbutter$', 300, 780), (r'\b(milk|dark|white) chocolate\b(?!.*(milk drink|yog|ice|mousse|custard|milk$))', 300, 650),
    (r'\b(potato )?(chips|crisps)\b(?!.*(frozen|oven|fries|cut))', 120, 620), (r'\b(almonds|cashews|walnuts|pecans|macadamias|peanuts)$', 380, 750),
    (r'\b(biscuits|cookies|crackers)$', 300, 600), (r'\bmuesli\b', 250, 600), (r'\bbread$', 180, 420),
    (r'\b(full cream|skim|lite|light) milk$', 25, 90), (r'\b(honey)$', 280, 350), (r'\bwater$', 0, 40),
]
NOT_FOOD = re.compile(r'\b(shampoo|toothpaste|dog|cat|kitten|puppy|detergent|soap|sunscreen|test|vape|deodorant)\b', re.I)
SMALL = {'and', 'with', 'in', 'of', 'the', 'for', 'or', 'a', 'on', 'no', 'to', '&'}


def tidy(text):
    text = re.sub(r'&(quot|amp|#39|lt|gt);', lambda m: {'quot': '', 'amp': '&', '#39': "'"}.get(m[1], ''), text)
    text = re.sub(r'\s+', ' ', text.replace('’', "'").replace('‘', "'").replace('\\', '')).strip(' ,.-*"')
    text = re.sub(r"\s*\(?\b\d+([.,]\d+)?\s?(g|kg|ml|l|gm|grams|litre|litres)\b\)?\.?$", '', text, flags=re.I).strip(' ,.-')
    letters = [c for c in text if c.isalpha()]
    if letters and (sum(c.isupper() for c in letters) > 0.7 * len(letters) and len(text) > 5 or not any(c.isupper() for c in letters)):
        words = text.lower().split(' ')
        text = ' '.join(w if i and w in SMALL else w[:1].upper() + w[1:] for i, w in enumerate(words))
    return text


def squash(text):
    return re.sub(r'[^a-z0-9]', '', text.lower())


def title(brands, name):
    name = tidy(name)
    brand = tidy(brands.split(',')[0])
    if not brand or squash(brand) in squash(name) or re.match(r'(?i)(unknown|none|n/a|generic)$', brand):
        return name
    # "Woolworths Woolies Milk" and "Coles Coles Milk" read badly.
    return f'{brand} {name}'


def energy(r):
    """kcal per 100 g that agrees with the protein, carbohydrate and fat, or None."""
    protein, carbs, fat = (num(r[f'{k}_100g']) for k in ('proteins', 'carbohydrates', 'fat'))
    if None in (protein, carbs, fat) or protein + carbs + fat > 105:
        return None
    made = 4 * protein + 4 * carbs + 9 * fat + 2 * (num(r['fiber_100g']) or 0) + 5.5 * (num(r['alcohol_100g']) or 0)
    kcal, kj = num(r['energy-kcal_100g']), num(r['energy-kj_100g'])
    options = [n for n in (kcal, kj / 4.184 if kj is not None else None) if n is not None and n <= 905]
    # Sweeteners and fibre counted inside carbohydrate make the sum run high, so allow more on that side.
    fits = [n for n in options if n - made <= max(12, 0.12 * made) and made - n <= max(20, 0.25 * made)]
    return min(fits, key=lambda n: abs(n - made)) if fits else None


# "2 slices (76 g)" on a label gives the weight of one slice.
NOUNS = {w: u for u, words in {
    'slice': 'slice', 'piece': 'piece pc pcs lolly lollies gummy gummies', 'bar': 'bar', 'biscuit': 'biscuit cookie', 'cracker': 'cracker', 'sausage': 'sausage',
    'roll': 'roll', 'bun': 'bun', 'wrap': 'wrap tortilla', 'bagel': 'bagel', 'muffin': 'muffin cupcake', 'croissant': 'croissant', 'crumpet': 'crumpet', 'donut': 'donut doughnut',
    'egg': 'egg', 'fillet': 'fillet', 'patty': 'patty patties burger', 'ball': 'ball meatball', 'dumpling': 'dumpling gyoza', 'stick': 'stick', 'scoop': 'scoop', 'cup': 'cup',
    'tbsp': 'tbsp tablespoon', 'tsp': 'tsp teaspoon', 'square': 'square', 'rasher': 'rasher', 'nugget': 'nugget', 'pie': 'pie', 'tart': 'tart', 'steak': 'steak', 'schnitzel': 'schnitzel',
    'can': 'can', 'bottle': 'bottle', 'sachet': 'sachet', 'sandwich': 'sandwich', 'skewer': 'skewer kebab', 'cube': 'cube', 'tender': 'tender', 'pouch': 'pouch', 'thin': 'thin', 'cake': 'cake',
}.items() for w in words.split()}


def piece(text, serve):
    m = re.match(r'(?:about |approx\.? )?(\d+(?:\.\d+)?|\d/\d|[½¼])\s*x?\s*(?:(?:heaped|level|metric|large|small|thick|thin|regular) )?([a-z]+)\s*[(=,]*\s*~?\(?\s*([\d.]+)\s*(?:g|ml)\b', text.lower().strip())
    if not m or not serve:
        return None
    word = m[2]
    unit = NOUNS.get(word) or NOUNS.get(word.rstrip('s')) or NOUNS.get(word[:-2] if word.endswith('es') else word)
    count = {'½': 0.5, '¼': 0.25, '1/2': 0.5, '1/4': 0.25, '1/3': 1 / 3, '3/4': 0.75, '2/3': 2 / 3}.get(m[1]) or (num(m[1]) if '/' not in m[1] else None)
    grams = num(m[3])
    if not unit or not count or count > 60 or not grams or abs(grams - serve) > 0.05 * serve + 0.5:
        return None
    each = grams / count
    low, high = {'tbsp': (4, 30), 'tsp': (1, 10), 'cup': (15, 300), 'slice': (4, 200), 'egg': (30, 75)}.get(unit, (0.5, 700))
    return (unit, each) if low <= each <= high else None


def products(header, path):
    columns = Path(header).read_text(encoding='utf8').rstrip('\n').split('\t')
    found = defaultdict(list)
    counts = defaultdict(int)
    for text in open(path, encoding='utf8', errors='replace'):
        values = text.rstrip('\n').split('\t')
        if len(values) != len(columns):
            continue
        r = dict(zip(columns, values))
        if 'en:australia' not in r['countries_tags'].split(','):
            continue
        counts['sold in Australia'] += 1
        name = title(r['brands'], r['product_name'])
        if not 4 <= len(name) <= 90 or not re.search(r'[a-z]{3}', name, re.I) or re.search(r'[^\x20-\x7e\u00c0-\u017f–—®™°½¼¾]', name) or NOT_FOOD.search(name):
            continue
        name = re.sub('[®™]', '', name).strip()
        kcal, protein = energy(r), num(r['proteins_100g'])
        if kcal is None:
            counts['left out: numbers missing or do not add up'] += 1
            continue
        if any(re.search(p, name.lower()) and not low <= kcal <= high for p, low, high in RANGES):
            counts['left out: not believable for that food'] += 1
            continue
        pack, serve = num(r['product_quantity']), num(r['serving_quantity'])
        pack = pack if pack and 5 <= pack <= 5000 else None
        serve = serve if serve and 1 <= serve <= 1000 and not (pack and serve > pack) else None
        units = [(u, g) for u, g in (('serving', serve), ('pack', pack if pack != serve else None)) if g]
        one = piece(r['serving_size'], serve)
        words = ''.join(sorted(re.findall(r'[a-z0-9]+', name.lower())))
        # Scans are worldwide, so count them for less when a product is sold in many countries.
        known = (num(r['unique_scans_n']) or 0) / len(r['countries_tags'].split(','))
        found[words].append((known, int(num(r['last_modified_t']) or 0), len(units), name, kcal, protein, units, one))
    out = []
    for rows in found.values():
        # The same product entered more than once: keep the entry closest to the middle, preferring one with a serving size.
        middle = sorted(x[4] for x in rows)[len(rows) // 2]
        close = [x for x in rows if abs(x[4] - middle) <= max(10, 0.1 * middle)]
        best = max(close, key=lambda x: (x[2], x[0], x[1]))
        # Any of the entries may say what one slice or biscuit weighs.
        one = best[7] or next((x[7] for x in sorted(close, key=lambda x: -x[0]) if x[7]), None)
        units = [one] + [(u, g) for u, g in best[6] if not (u == 'serving' and abs(g - one[1]) < 0.5)] if one else best[6]
        out.append((sum(x[0] for x in rows), (*best[:6], units)))
    counts['kept'] = len(out)
    print(dict(counts))
    # Most often scanned first, so better known products come up first in a search.
    out.sort(key=lambda x: (-x[0], x[1][3].lower()))
    return [line(name, kcal, protein, units) for _, (_, _, _, name, kcal, protein, units) in out]


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    for file, rows in (('foods.txt', everyday(sys.argv[1])), ('products.txt', products(sys.argv[2], sys.argv[3]))):
        (OUT / file).write_text('\n'.join(rows) + '\n', encoding='utf8')
        print(file, len(rows), 'lines', round((OUT / file).stat().st_size / 1024), 'KB')
