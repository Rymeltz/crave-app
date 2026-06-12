// Generates data/foods.json — the Crave card deck.
// Run: node scripts/generate-foods.mjs
//
// Each card row: [name, cuisine, emoji, [tags], description, _kw]
// - tags: 3-5 from the controlled vocab.
// - _kw (6th element): a legacy image keyword, kept in the rows for reference
//   but no longer emitted. Cards are rendered emoji-first (see FoodCard.tsx);
//   keyword image services proved unreliable (wrong/loosely-tagged photos).
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

// prettier-ignore
const ROWS = [
  // ── American ──────────────────────────────────────────────────────────────
  ["Classic Smash Burger", "American", "🍔", ["savory","rich","hearty","handheld","meaty"], "Crispy-edged double patty, American cheese, pickles, soft potato bun.", "burger"],
  ["Bacon BBQ Burger", "American", "🍔", ["smoky","rich","hearty","handheld","bold"], "Cheddar, candied bacon, crispy onions, and tangy BBQ sauce.", "burger"],
  ["Memphis BBQ Ribs", "American", "🍖", ["smoky","savory","rich","slow-cooked","meaty"], "Dry-rubbed pork ribs smoked until they slide off the bone.", "barbecue"],
  ["Texas Brisket Plate", "American", "🥩", ["smoky","savory","hearty","slow-cooked","meaty"], "Fourteen-hour brisket with a peppery bark and pink smoke ring.", "barbecue"],
  ["Buffalo Wings", "American", "🍗", ["spicy","tangy","crispy","bold","handheld"], "Crackly fried wings tossed in buttery hot sauce, blue cheese on the side.", "wings"],
  ["Baked Mac & Cheese", "American", "🧀", ["creamy","rich","comfort","hearty","vegetarian"], "Three-cheese sauce, elbow pasta, crunchy buttered breadcrumb top.", "macaroni"],
  ["Chicago Hot Dog", "American", "🌭", ["savory","tangy","handheld","street-food","fast"], "All-beef dog dragged through the garden on a poppyseed bun.", "hotdog"],
  ["Philly Cheesesteak", "American", "🥪", ["savory","rich","hearty","handheld","meaty"], "Griddled ribeye and melty cheese piled into a hoagie roll.", "sandwich"],
  ["Maine Lobster Roll", "American", "🦞", ["fresh","rich","seafood","handheld","delicate"], "Cold lobster, lemon mayo, and a butter-toasted split-top bun.", "lobster"],
  ["Nashville Hot Chicken", "American", "🍗", ["spicy","crispy","bold","hearty","handheld"], "Cayenne-lacquered fried chicken on white bread with pickles.", "chicken"],
  ["Buttermilk Pancakes", "American", "🥞", ["sweet","comfort","creamy","vegetarian"], "Towering short stack soaked in butter and warm maple syrup.", "pancakes"],
  ["Avocado Toast", "American", "🥑", ["fresh","light","vegetarian","vegan","bread"], "Smashed avocado, chili flakes, and lemon on charred sourdough.", "avocado"],
  ["New England Clam Chowder", "American", "🍲", ["creamy","rich","comfort","seafood","brothy"], "Silky cream chowder loaded with clams and tender potatoes.", "soup"],
  ["Grilled Cheese & Tomato Soup", "American", "🧀", ["creamy","comfort","rich","vegetarian","bread"], "Golden buttered grilled cheese with a cup of tomato soup.", "sandwich"],
  ["Loaded Cheese Fries", "American", "🍟", ["savory","rich","comfort","hearty"], "Crispy fries smothered in cheese sauce, bacon, and scallion.", "fries"],
  ["Chargrilled Oysters", "American", "🦪", ["savory","rich","smoky","seafood"], "Wood-fired oysters bubbling with garlic butter and parmesan.", "oysters"],
  ["Low Country Crab Boil", "American", "🦀", ["savory","spicy","bold","seafood","hearty"], "Old Bay crab, corn, and potatoes dumped in a glorious pile.", "crab"],

  // ── Italian ───────────────────────────────────────────────────────────────
  ["Margherita Pizza", "Italian", "🍕", ["savory","comfort","fresh","vegetarian","bread"], "Blistered Neapolitan crust, San Marzano, fresh mozzarella, basil.", "pizza"],
  ["Pepperoni Pizza", "Italian", "🍕", ["savory","rich","bold","comfort","meaty"], "Crispy cup-and-char pepperoni over bubbling mozzarella.", "pizza"],
  ["Spaghetti Carbonara", "Italian", "🍝", ["creamy","rich","savory","comfort","noodles"], "Egg-silk sauce, guanciale, pecorino, and cracked black pepper.", "pasta"],
  ["Cacio e Pepe", "Italian", "🍝", ["savory","rich","comfort","vegetarian","noodles"], "Silky pecorino and pepper clinging to fresh tonnarelli.", "pasta"],
  ["Tagliatelle Bolognese", "Italian", "🍝", ["savory","rich","hearty","slow-cooked","meaty"], "Slow-simmered meat ragù over ribbons of egg pasta.", "pasta"],
  ["Lasagna al Forno", "Italian", "🍝", ["rich","hearty","comfort","savory","meaty"], "Layered pasta, beef ragù, and béchamel baked bubbling gold.", "lasagna"],
  ["Wild Mushroom Risotto", "Italian", "🍚", ["creamy","umami","rich","vegetarian","rice"], "Slow-stirred arborio with porcini, parmesan, and white wine.", "risotto"],
  ["Osso Buco", "Italian", "🍖", ["savory","rich","hearty","slow-cooked","meaty"], "Braised veal shank with gremolata, falling off the bone.", "stew"],
  ["Sicilian Arancini", "Italian", "🍙", ["crispy","savory","rich","vegetarian","handheld"], "Golden fried risotto balls oozing molten mozzarella.", "fried"],
  ["Gnocchi al Pomodoro", "Italian", "🍝", ["savory","comfort","fresh","vegetarian"], "Pillowy potato dumplings in a bright San Marzano sauce.", "gnocchi"],
  ["Eggplant Parmigiana", "Italian", "🍆", ["savory","rich","comfort","vegetarian"], "Crispy eggplant layered with marinara and melted mozzarella.", "eggplant"],
  ["Tiramisu", "Italian", "🍰", ["sweet","creamy","rich","delicate"], "Espresso-soaked ladyfingers, mascarpone cream, cocoa dust.", "dessert"],

  // ── Mexican ───────────────────────────────────────────────────────────────
  ["Tacos al Pastor", "Mexican", "🌮", ["savory","spicy","street-food","handheld","meaty"], "Spit-roasted pork, charred pineapple, onion, cilantro on corn.", "tacos"],
  ["Birria Tacos", "Mexican", "🌮", ["rich","savory","bold","street-food","meaty"], "Crispy cheesy tacos with a cup of consommé for dunking.", "tacos"],
  ["Carnitas Tacos", "Mexican", "🌮", ["savory","rich","slow-cooked","handheld","meaty"], "Crispy braised pork with salsa verde, lime, and onion.", "tacos"],
  ["Chicken Enchiladas", "Mexican", "🌶️", ["savory","spicy","comfort","rich"], "Rolled tortillas smothered in red chile sauce and cheese.", "enchiladas"],
  ["Pork Tamales", "Mexican", "🫔", ["savory","comfort","slow-cooked"], "Steamed masa stuffed with chile-braised pork in a corn husk.", "tamales"],
  ["Pozole Rojo", "Mexican", "🍲", ["spicy","brothy","hearty","slow-cooked"], "Hominy and pork in a deep red chile broth with crisp toppings.", "soup"],
  ["Elote", "Mexican", "🌽", ["savory","tangy","street-food","vegetarian","handheld"], "Grilled corn slathered in crema, cotija, chile, and lime.", "corn"],
  ["Carne Asada Burrito", "Mexican", "🌯", ["savory","hearty","handheld","fast","meaty"], "Grilled steak, rice, beans, and guac in a flour tortilla.", "burrito"],
  ["Baja Fish Tacos", "Mexican", "🌮", ["fresh","crispy","seafood","handheld","tangy"], "Beer-battered fish, cabbage slaw, chipotle crema, lime.", "tacos"],
  ["Loaded Nachos", "Mexican", "🧀", ["savory","spicy","rich","comfort"], "Crispy chips under cheese, jalapeños, guac, and pico.", "nachos"],
  ["Breakfast Burrito", "Mexican", "🌯", ["savory","hearty","comfort","handheld"], "Eggs, cheese, potato, and chorizo wrapped up to go.", "burrito"],
  ["Churros", "Mexican", "🍩", ["sweet","crispy","street-food"], "Cinnamon-sugar fried dough with dark chocolate for dipping.", "churros"],

  // ── Japanese ──────────────────────────────────────────────────────────────
  ["Tonkotsu Ramen", "Japanese", "🍜", ["rich","umami","brothy","comfort","noodles"], "Pork-bone broth, springy noodles, chashu, and a jammy egg.", "ramen"],
  ["Shoyu Ramen", "Japanese", "🍜", ["savory","umami","brothy","comfort","noodles"], "Clear soy-based broth, bamboo shoots, and tender noodles.", "ramen"],
  ["Spicy Miso Ramen", "Japanese", "🍜", ["spicy","umami","rich","bold","noodles"], "Fermented miso broth with a chili kick, corn, and scallion.", "ramen"],
  ["Salmon Nigiri", "Japanese", "🍣", ["fresh","umami","delicate","seafood","rice"], "Buttery salmon draped over warm hand-pressed rice.", "sushi"],
  ["Spicy Tuna Roll", "Japanese", "🍣", ["spicy","fresh","umami","seafood","rice"], "Tuna, sriracha mayo, crisp cucumber, and sesame.", "sushi"],
  ["Chirashi Bowl", "Japanese", "🍣", ["fresh","umami","delicate","seafood","bowl"], "A garden of sashimi scattered over vinegared sushi rice.", "sushi"],
  ["Chicken Katsu", "Japanese", "🍗", ["crispy","savory","comfort","hearty"], "Panko-fried cutlet sliced over cabbage with tonkatsu sauce.", "chicken"],
  ["Gyudon Beef Bowl", "Japanese", "🍚", ["savory","umami","comfort","rice","meaty"], "Simmered beef and sweet onion over a steaming rice bowl.", "rice"],
  ["Chicken Yakitori", "Japanese", "🍢", ["savory","smoky","umami","handheld"], "Charcoal-grilled skewers glazed in sweet-savory tare.", "skewer"],
  ["Tempura Udon", "Japanese", "🍜", ["savory","brothy","comfort","noodles"], "Thick chewy noodles in dashi with crispy shrimp tempura.", "noodles"],
  ["Salmon Onigiri", "Japanese", "🍙", ["savory","umami","light","handheld","rice"], "Pressed rice triangle with salmon, wrapped in crisp nori.", "rice"],
  ["Takoyaki", "Japanese", "🐙", ["savory","umami","street-food","handheld"], "Molten octopus dough balls with bonito flakes and Kewpie.", "octopus"],
  ["Katsu Curry", "Japanese", "🍛", ["savory","rich","comfort","hearty","rice"], "Crispy cutlet over rice drowned in thick Japanese curry.", "curry"],

  // ── Chinese ───────────────────────────────────────────────────────────────
  ["Xiao Long Bao", "Chinese", "🥟", ["umami","savory","delicate","brothy"], "Soup dumplings bursting with hot pork broth in every bite.", "dumplings"],
  ["Pork Potstickers", "Chinese", "🥟", ["savory","crispy","umami","handheld"], "Pan-seared dumplings with a crackly bottom and juicy filling.", "dumplings"],
  ["Peking Duck", "Chinese", "🦆", ["rich","savory","bold","slow-cooked","meaty"], "Lacquered crispy skin with scallion, hoisin, and thin pancakes.", "duck"],
  ["Mapo Tofu", "Chinese", "🌶️", ["spicy","umami","bold","rich"], "Silken tofu and pork in numbing Sichuan chili oil.", "tofu"],
  ["Kung Pao Chicken", "Chinese", "🥡", ["spicy","savory","bold","umami","meaty"], "Wok-fired chicken with peanuts, dried chilies, and scallion.", "stirfry"],
  ["Char Siu Pork", "Chinese", "🍖", ["sweet","savory","smoky","rich","meaty"], "Honey-glazed BBQ pork with sticky caramelized edges.", "pork"],
  ["Dan Dan Noodles", "Chinese", "🍜", ["spicy","umami","bold","noodles"], "Chili-sesame sauce, minced pork, and scallion over noodles.", "noodles"],
  ["Har Gow", "Chinese", "🥟", ["delicate","umami","fresh","seafood"], "Translucent dumplings packed with plump whole shrimp.", "dumplings"],
  ["Beef Chow Fun", "Chinese", "🍜", ["savory","umami","smoky","noodles","meaty"], "Wide rice noodles, beef, bean sprouts, and smoky wok hei.", "noodles"],
  ["Yangzhou Fried Rice", "Chinese", "🍚", ["savory","umami","comfort","rice"], "Wok-tossed rice with shrimp, egg, char siu, and peas.", "rice"],
  ["Sichuan Hot Pot", "Chinese", "🍲", ["spicy","bold","brothy","hearty"], "Bubbling mala broth for dunking meats and vegetables.", "soup"],

  // ── Korean ────────────────────────────────────────────────────────────────
  ["Dolsot Bibimbap", "Korean", "🍚", ["savory","fresh","umami","spicy","rice"], "Sizzling stone bowl of rice, vegetables, egg, and gochujang.", "korean"],
  ["Korean Fried Chicken", "Korean", "🍗", ["crispy","spicy","bold","handheld"], "Double-fried and glazed in sticky sweet-heat gochujang.", "chicken"],
  ["Beef Bulgogi", "Korean", "🥩", ["savory","sweet","umami","meaty"], "Marinated thin beef grilled until caramelized and glossy.", "beef"],
  ["Tteokbokki", "Korean", "🌶️", ["spicy","bold","street-food","comfort"], "Chewy rice cakes simmered in sweet-spicy gochujang sauce.", "korean"],
  ["Sundubu Jjigae", "Korean", "🍲", ["spicy","brothy","hearty","comfort"], "Bubbling soft-tofu stew with seafood and a cracked egg.", "soup"],
  ["Japchae", "Korean", "🍜", ["savory","umami","sweet","noodles","vegetarian"], "Glass noodles stir-fried with vegetables and sesame oil.", "noodles"],
  ["Samgyeopsal", "Korean", "🥓", ["savory","rich","smoky","meaty"], "Grilled pork belly wrapped in lettuce with ssamjang.", "pork"],
  ["Kimchi Jjigae", "Korean", "🍲", ["spicy","umami","brothy","comfort"], "Tangy aged kimchi stew simmered with pork and tofu.", "soup"],
  ["LA Galbi", "Korean", "🥩", ["savory","sweet","smoky","meaty"], "Marinated short ribs grilled over an open flame.", "ribs"],

  // ── Thai ──────────────────────────────────────────────────────────────────
  ["Pad Thai", "Thai", "🍤", ["savory","sweet","tangy","noodles"], "Tamarind-glazed rice noodles, shrimp, peanuts, and lime.", "noodles"],
  ["Green Curry", "Thai", "🍛", ["spicy","creamy","bold"], "Coconut green curry with chicken, basil, and eggplant.", "curry"],
  ["Massaman Curry", "Thai", "🍛", ["rich","mild","sweet","slow-cooked"], "Peanut-laced coconut curry with tender beef and potato.", "curry"],
  ["Red Curry", "Thai", "🍛", ["spicy","creamy","bold"], "Coconut red curry simmered with chicken and bamboo.", "curry"],
  ["Som Tum", "Thai", "🥗", ["spicy","fresh","tangy","vegetarian"], "Pounded green papaya salad with lime, chili, and peanuts.", "salad"],
  ["Khao Man Gai", "Thai", "🍚", ["mild","savory","comfort","rice"], "Poached chicken over fragrant rice with chili-ginger sauce.", "chicken"],
  ["Tom Yum Goong", "Thai", "🍲", ["spicy","tangy","brothy","seafood"], "Hot-and-sour shrimp soup with lemongrass and lime leaf.", "soup"],
  ["Drunken Noodles", "Thai", "🍜", ["spicy","bold","savory","noodles"], "Wide noodles stir-fried with chili, holy basil, and garlic.", "noodles"],
  ["Mango Sticky Rice", "Thai", "🥭", ["sweet","creamy","fresh","rice","vegetarian"], "Coconut sticky rice with ripe golden mango slices.", "mango"],

  // ── Indian ────────────────────────────────────────────────────────────────
  ["Butter Chicken", "Indian", "🍛", ["creamy","rich","mild","comfort","meaty"], "Tandoori chicken in a velvety tomato-butter gravy.", "curry"],
  ["Chicken Biryani", "Indian", "🍚", ["savory","bold","slow-cooked","rice","meaty"], "Fragrant saffron rice layered with spiced chicken.", "rice"],
  ["Masala Dosa", "Indian", "🥞", ["crispy","savory","vegetarian","vegan"], "Crispy fermented crêpe wrapped around spiced potato.", "dosa"],
  ["Samosa Chaat", "Indian", "🥟", ["tangy","spicy","crispy","street-food","vegetarian"], "Crushed samosas with chickpeas, chutneys, and yogurt.", "samosa"],
  ["Dal Makhani", "Indian", "🍛", ["creamy","rich","comfort","vegetarian"], "Black lentils slow-simmered with butter and cream.", "curry"],
  ["Saag Paneer", "Indian", "🧀", ["creamy","savory","comfort","vegetarian"], "Spiced creamed spinach with cubes of soft paneer.", "curry"],
  ["Pani Puri", "Indian", "💧", ["tangy","spicy","fresh","street-food","vegetarian"], "Crisp shells filled with spiced water and chickpeas.", "indian"],
  ["Chicken Tikka Masala", "Indian", "🍛", ["creamy","bold","savory","comfort","meaty"], "Charred chicken in a spiced, creamy tomato sauce.", "curry"],
  ["Chana Masala", "Indian", "🍛", ["spicy","tangy","hearty","vegetarian","vegan"], "Chickpeas stewed in a bold onion-tomato masala.", "curry"],
  ["Tandoori Chicken", "Indian", "🍗", ["spicy","smoky","bold","meaty"], "Yogurt-marinated chicken charred in a blazing clay oven.", "chicken"],
  ["Vada Pav", "Indian", "🍔", ["spicy","savory","street-food","handheld","vegetarian"], "Mumbai's spicy potato-fritter slider with garlic chutney.", "burger"],

  // ── Mediterranean ─────────────────────────────────────────────────────────
  ["Greek Salad", "Mediterranean", "🥗", ["fresh","tangy","light","vegetarian"], "Tomato, cucumber, feta, olives, oregano, and olive oil.", "salad"],
  ["Falafel Plate", "Mediterranean", "🧆", ["crispy","savory","fresh","vegetarian","vegan"], "Crunchy chickpea fritters with hummus, tahini, and pita.", "falafel"],
  ["Chicken Souvlaki", "Mediterranean", "🍢", ["savory","smoky","fresh","handheld","meaty"], "Charred chicken skewers with tzatziki and warm pita.", "skewer"],
  ["Hummus Bowl", "Mediterranean", "🫓", ["creamy","fresh","light","vegetarian","vegan"], "Silky hummus pooled with olive oil, chickpeas, and pita.", "hummus"],
  ["Spanakopita", "Mediterranean", "🥧", ["savory","crispy","comfort","vegetarian"], "Flaky phyllo layered with spinach and salty feta.", "pastry"],
  ["Lamb Gyro", "Mediterranean", "🥙", ["savory","rich","street-food","handheld","meaty"], "Spit-roasted lamb, tomato, onion, and tzatziki in pita.", "gyro"],
  ["Tabbouleh", "Mediterranean", "🥗", ["fresh","tangy","light","vegetarian","vegan"], "Parsley, bulgur, mint, lemon, and diced tomato.", "salad"],
  ["Mediterranean Grain Bowl", "Mediterranean", "🥗", ["fresh","light","vegetarian","vegan","bowl"], "Quinoa, roasted veg, chickpeas, and a tahini drizzle.", "salad"],
  ["Grilled Branzino", "Mediterranean", "🐟", ["fresh","savory","light","seafood","plated"], "Whole grilled sea bass with lemon, olive oil, and herbs.", "fish"],

  // ── Middle Eastern ────────────────────────────────────────────────────────
  ["Chicken Shawarma", "Middle Eastern", "🌯", ["savory","smoky","street-food","handheld","meaty"], "Spit-roasted chicken, garlic toum, pickles, and warm pita.", "kebab"],
  ["Beef Kofta Kebab", "Middle Eastern", "🍢", ["savory","smoky","bold","meaty"], "Char-grilled spiced beef skewers with sumac onion.", "kebab"],
  ["Shakshuka", "Middle Eastern", "🍳", ["savory","spicy","comfort","vegetarian"], "Eggs poached in a spiced tomato-and-pepper sauce.", "eggs"],
  ["Manakish Za'atar", "Middle Eastern", "🫓", ["savory","fresh","vegetarian","bread"], "Flatbread baked with za'atar, sesame, and olive oil.", "flatbread"],
  ["Mujadara", "Middle Eastern", "🍚", ["savory","comfort","hearty","vegetarian","vegan"], "Lentils and rice crowned with crispy fried onions.", "rice"],
  ["Baba Ganoush", "Middle Eastern", "🍆", ["smoky","creamy","fresh","vegetarian","vegan"], "Charred eggplant whipped with tahini and lemon.", "eggplant"],
  ["Lamb Kebab Plate", "Middle Eastern", "🥙", ["savory","smoky","hearty","meaty"], "Grilled lamb skewers with rice, salad, and garlic sauce.", "kebab"],
  ["Fattoush", "Middle Eastern", "🥗", ["fresh","tangy","light","vegetarian","vegan"], "Crisp greens, sumac, and toasted pita shards.", "salad"],

  // ── Vietnamese ────────────────────────────────────────────────────────────
  ["Beef Pho", "Vietnamese", "🍜", ["savory","umami","brothy","comfort","noodles"], "Star-anise broth, rice noodles, thin beef, and herbs.", "pho"],
  ["Chicken Pho", "Vietnamese", "🍜", ["savory","brothy","light","comfort","noodles"], "Clear ginger broth with poached chicken and noodles.", "pho"],
  ["Banh Mi", "Vietnamese", "🥖", ["savory","tangy","fresh","handheld","street-food"], "Crackly baguette, pâté, pork, pickled veg, and cilantro.", "sandwich"],
  ["Bun Bo Hue", "Vietnamese", "🍲", ["spicy","bold","brothy","noodles"], "Lemongrass-chili broth with thick round noodles and beef.", "soup"],
  ["Com Tam", "Vietnamese", "🍚", ["savory","smoky","comfort","rice","meaty"], "Broken rice with grilled pork chop and a fried egg.", "rice"],
  ["Banh Xeo", "Vietnamese", "🥞", ["crispy","savory","fresh"], "Sizzling turmeric crêpe stuffed with shrimp and sprouts.", "pancake"],
  ["Goi Cuon", "Vietnamese", "🥗", ["fresh","light","delicate","seafood"], "Fresh spring rolls with shrimp, herbs, and peanut sauce.", "springrolls"],
  ["Ca Phe Trung", "Vietnamese", "☕", ["sweet","creamy","rich"], "Vietnamese egg coffee whipped silky, sweet, and warm.", "coffee"],
  ["Bun Cha", "Vietnamese", "🍜", ["savory","smoky","fresh","noodles"], "Grilled pork patties over noodles with herbs and nuoc cham.", "noodles"],

  // ── Ethiopian ─────────────────────────────────────────────────────────────
  ["Doro Wat", "Ethiopian", "🍗", ["spicy","bold","rich","slow-cooked"], "Berbere chicken stew with a soft-boiled egg on injera.", "stew"],
  ["Kitfo", "Ethiopian", "🥩", ["savory","rich","bold","meaty"], "Minced beef seasoned with spiced butter and mitmita.", "meat"],
  ["Beef Tibs", "Ethiopian", "🍳", ["savory","smoky","spicy","meaty"], "Sautéed beef cubes with onion, rosemary, and chili.", "meat"],
  ["Misir Wat", "Ethiopian", "🍲", ["spicy","hearty","comfort","vegetarian","vegan"], "Red lentils simmered in berbere, scooped with injera.", "stew"],
  ["Shiro", "Ethiopian", "🥘", ["savory","creamy","comfort","vegetarian","vegan"], "Spiced chickpea-flour stew swiped up with spongy injera.", "stew"],
  ["Gomen", "Ethiopian", "🥬", ["fresh","savory","light","vegetarian","vegan"], "Tender collard greens with garlic and ginger.", "vegetables"],

  // ── Spanish ───────────────────────────────────────────────────────────────
  ["Seafood Paella", "Spanish", "🥘", ["savory","umami","seafood","rice"], "Saffron rice with shrimp, mussels, and crispy socarrat.", "paella"],
  ["Patatas Bravas", "Spanish", "🥔", ["crispy","spicy","savory","vegetarian"], "Fried potatoes with smoky bravas sauce and garlic aioli.", "potatoes"],
  ["Gambas al Ajillo", "Spanish", "🦐", ["savory","bold","seafood"], "Sizzling garlic shrimp in olive oil with a chili kick.", "shrimp"],
  ["Pan con Tomate", "Spanish", "🍅", ["fresh","savory","vegetarian","vegan","bread"], "Grilled bread rubbed with ripe tomato and olive oil.", "bread"],
  ["Jamón Croquetas", "Spanish", "🍤", ["creamy","crispy","savory","meaty"], "Crispy béchamel croquettes studded with cured ham.", "fried"],
  ["Tortilla Española", "Spanish", "🍳", ["savory","comfort","hearty","vegetarian"], "Thick potato-and-egg omelet served in golden wedges.", "eggs"],
  ["Gazpacho", "Spanish", "🍅", ["fresh","tangy","light","vegetarian","vegan"], "Chilled blended tomato soup with cucumber and pepper.", "soup"],
  ["Churros con Chocolate", "Spanish", "🍫", ["sweet","crispy","rich"], "Fried dough sticks for dunking in thick hot chocolate.", "churros"],

  // ── French ────────────────────────────────────────────────────────────────
  ["Croque Monsieur", "French", "🥪", ["rich","savory","comfort","handheld"], "Griddled ham sandwich under béchamel and bubbling gruyère.", "sandwich"],
  ["Steak Frites", "French", "🥩", ["savory","rich","hearty","meaty"], "Seared steak with herb butter and a heap of golden fries.", "steak"],
  ["Bouillabaisse", "French", "🍲", ["savory","brothy","seafood","slow-cooked"], "Provençal seafood stew with saffron and rouille toasts.", "soup"],
  ["Crêpes", "French", "🥞", ["sweet","delicate","comfort"], "Lacy thin pancakes folded around butter and sugar.", "pancake"],
  ["Cassoulet", "French", "🍲", ["rich","hearty","comfort","slow-cooked","meaty"], "Slow-cooked white beans with duck confit and sausage.", "stew"],
  ["Coq au Vin", "French", "🍗", ["savory","rich","slow-cooked","comfort","meaty"], "Chicken braised in red wine with mushrooms and bacon.", "chicken"],
  ["French Onion Soup", "French", "🧅", ["savory","rich","comfort","brothy"], "Caramelized onion broth under bubbling gruyère toast.", "soup"],
  ["Ratatouille", "French", "🍆", ["fresh","savory","light","vegetarian","vegan"], "Slow-cooked Provençal vegetables in herbed tomato.", "vegetables"],
  ["Quiche Lorraine", "French", "🥧", ["creamy","rich","savory","comfort"], "Buttery custard tart with smoky bacon and gruyère.", "quiche"],

  // ── Caribbean ─────────────────────────────────────────────────────────────
  ["Jerk Chicken", "Caribbean", "🍗", ["spicy","smoky","bold","meaty"], "Scotch-bonnet-marinated chicken charred over pimento smoke.", "chicken"],
  ["Oxtail Stew", "Caribbean", "🍲", ["rich","savory","hearty","slow-cooked","meaty"], "Fall-apart oxtail braised with butter beans and spice.", "stew"],
  ["Curry Goat", "Caribbean", "🍛", ["spicy","bold","hearty","slow-cooked","meaty"], "Tender goat slow-stewed in island curry spices.", "curry"],
  ["Trini Roti", "Caribbean", "🫓", ["savory","comfort","handheld","vegetarian"], "Flaky flatbread wrapped around curried chickpeas and potato.", "flatbread"],
  ["Ackee and Saltfish", "Caribbean", "🍳", ["savory","comfort","seafood"], "Jamaica's national dish of ackee with flaked salt cod.", "fish"],
  ["Trinidad Doubles", "Caribbean", "🥪", ["spicy","tangy","street-food","handheld","vegetarian"], "Curried chickpeas tucked between two soft fried baras.", "streetfood"],
  ["Rice and Peas", "Caribbean", "🍚", ["savory","comfort","rice","vegetarian"], "Coconut rice simmered with kidney beans and thyme.", "rice"],

  // ── Peruvian ──────────────────────────────────────────────────────────────
  ["Ceviche", "Peruvian", "🐟", ["fresh","tangy","light","seafood"], "Lime-cured fish with red onion, chili, and cilantro.", "ceviche"],
  ["Lomo Saltado", "Peruvian", "🥩", ["savory","bold","smoky","meaty"], "Stir-fried beef with onion, tomato, and fries over rice.", "stirfry"],
  ["Aji de Gallina", "Peruvian", "🍛", ["creamy","mild","comfort"], "Shredded chicken in a creamy golden ají-amarillo sauce.", "curry"],
  ["Anticuchos", "Peruvian", "🍢", ["savory","smoky","bold","street-food","meaty"], "Char-grilled marinated beef-heart skewers off the grill.", "skewer"],
  ["Causa Limeña", "Peruvian", "🥔", ["fresh","tangy","light"], "Chilled whipped potato layered with chicken and avocado.", "potato"],
  ["Pollo a la Brasa", "Peruvian", "🍗", ["savory","smoky","comfort","meaty"], "Peruvian rotisserie chicken with bright green ají sauce.", "chicken"],

  // ── Hawaiian ──────────────────────────────────────────────────────────────
  ["Ahi Poke Bowl", "Hawaiian", "🥢", ["fresh","umami","light","seafood","bowl"], "Soy-marinated tuna over rice with avocado and edamame.", "poke"],
  ["Spam Musubi", "Hawaiian", "🍙", ["savory","umami","comfort","handheld","rice"], "Grilled Spam over a rice pillow wrapped in nori.", "rice"],
  ["Kalua Pork", "Hawaiian", "🍖", ["smoky","savory","hearty","slow-cooked","meaty"], "Slow-roasted shredded pork with deep smoky flavor.", "pork"],

  // ── Brazilian ─────────────────────────────────────────────────────────────
  ["Açaí Bowl", "Brazilian", "🍇", ["fresh","sweet","light","vegan","bowl"], "Frozen açaí topped with banana, granola, and berries.", "acai"],
  ["Feijoada", "Brazilian", "🍲", ["rich","hearty","savory","slow-cooked","meaty"], "Black bean stew slow-cooked with smoky cuts of pork.", "stew"],
];

const cards = ROWS.map(([name, cuisine, emoji, tags, description], i) => ({
  id: i + 1,
  name,
  cuisine,
  emoji,
  tags,
  description,
}));

// Sanity checks — fail loudly rather than ship a bad deck.
const ids = new Set(cards.map((c) => c.id));
if (ids.size !== cards.length) throw new Error("Duplicate ids");
for (const c of cards) {
  if (c.tags.length < 3 || c.tags.length > 5) {
    throw new Error(`${c.name}: tags must be 3-5 (got ${c.tags.length})`);
  }
}

mkdirSync(join(root, "data"), { recursive: true });
writeFileSync(
  join(root, "data", "foods.json"),
  JSON.stringify(cards, null, 2) + "\n",
);

// Quick coverage report.
const byCuisine = {};
for (const c of cards) byCuisine[c.cuisine] = (byCuisine[c.cuisine] ?? 0) + 1;
console.log(`Wrote ${cards.length} cards to data/foods.json`);
console.log(byCuisine);
