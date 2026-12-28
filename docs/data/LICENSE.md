# Food data

`foods.txt` is adapted from the Australian Food Composition Database, Release 3, by Food Standards Australia New Zealand (FSANZ), https://www.foodstandards.gov.au/. It is shared under the Creative Commons Attribution-ShareAlike 3.0 Australia licence, https://creativecommons.org/licenses/by-sa/3.0/au/. FSANZ does not endorse this app.

Changes: energy converted from kJ to kcal, other nutrients left out, and typical serve sizes added by this project. Those sizes are not from FSANZ.

`products.txt` is a database derived from Open Food Facts, https://world.openfoodfacts.org/, using products listed as sold in Australia. It is made available under the Open Database License, https://opendatacommons.org/licenses/odbl/1-0/. Individual contents are under the Database Contents License, https://opendatacommons.org/licenses/dbcl/1-0/.

Changes: only names, energy, protein and sizes (including the weight of one slice or piece, worked out from the serving size) are kept, names are tidied, duplicates are merged, and entries whose numbers don't add up are left out.

`tools/build_foods.py` makes both files.
