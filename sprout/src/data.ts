import type { Food } from './types'

const g = (name: string, grams: number) => ({ name, grams })

/**
 * Seed database. Nutrition values are per 100 g / 100 ml, sourced from
 * typical label values. A mix of Dutch supermarket products and staples,
 * in the spirit of the original app's catalogue.
 */
export const SEED_FOODS: Food[] = [
  {
    id: 'coconut-groove', name: '100% coconut groove', emoji: '🥥', liquid: true,
    kcal: 19, carbs: 4.6, protein: 0, fat: 0, sugar: 4.5, fiber: 0, salt: 0.05,
    portions: [g('Glas, gemiddeld', 200), g('kopje, klein', 125)], defaultPortion: -1, defaultAmount: 1000,
  },
  {
    id: 'pannenkoeken-jan', name: '12 pannenkoeken naturel', brand: 'Jan', emoji: '🥞',
    kcal: 205, carbs: 30, protein: 6.1, fat: 6.8, sugar: 7.2, fiber: 1.2, satFat: 1.9, salt: 0.9,
    portions: [g('pannenkoek', 68)], defaultPortion: 0, defaultAmount: 5,
  },
  {
    id: 'bavarois-vlaai', name: 'Aardbeien bavarois vlaai', emoji: '🍰',
    kcal: 196, carbs: 27, protein: 2.4, fat: 8.6, sugar: 19, fiber: 0.8, satFat: 5.4, salt: 0.2,
    portions: [g('Puntje', 100)], defaultPortion: 0, defaultAmount: 2,
  },
  {
    id: 'ah-pannenkoeken', name: 'AH Pannenkoeken naturel', brand: 'AH', emoji: '🥞',
    kcal: 225, carbs: 33, protein: 6.5, fat: 7.4, sugar: 8.1, fiber: 1.4, satFat: 2.2, salt: 1.0,
    portions: [g('Een pannenkoek', 68)], defaultPortion: 0, defaultAmount: 4,
  },
  {
    id: 'ah-protein-vanille', name: 'AH Protein drink vanille', brand: 'AH', emoji: '🥤', liquid: true,
    kcal: 60, carbs: 4.4, protein: 10, fat: 0.1, sugar: 4.3, satFat: 0.1, salt: 0.13,
    portions: [g('Glas', 250), g('Flesje', 479)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'volle-melk', name: 'Ah volle melk', brand: 'AH', emoji: '🥛', liquid: true,
    kcal: 65, carbs: 4.6, protein: 3.4, fat: 3.5, sugar: 4.6, satFat: 2.3, salt: 0.11,
    portions: [g('Glas', 200), g('Beker', 250)], defaultPortion: -1, defaultAmount: 500,
  },
  {
    id: 'banana-aldi', name: 'Banana', brand: 'aldi', emoji: '🍌',
    kcal: 89, carbs: 20, protein: 1.1, fat: 0.3, sugar: 15, fiber: 2.6,
    portions: [g('Slices', 64), g('Medium banaan', 118)], defaultPortion: 0, defaultAmount: 3,
  },
  {
    id: 'bananen-ah', name: 'Bananen', brand: 'AH basic', emoji: '🍏',
    kcal: 87, carbs: 19, protein: 1.1, fat: 0.2, sugar: 14, fiber: 2.5,
    portions: [g('Kwart banaan', 47), g('Hele banaan', 188)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'stroopwafels', name: 'Stroopwafels', brand: 'Daelmans', emoji: '🧇',
    kcal: 453, carbs: 63, protein: 4.5, fat: 20, sugar: 38, fiber: 1.1, satFat: 10, salt: 0.55,
    portions: [g('Eenje', 100), g('Wafel', 39)], defaultPortion: 0, defaultAmount: 2,
  },
  {
    id: 'havermout', name: 'Havermout', brand: 'Quaker', emoji: '🌾',
    kcal: 372, carbs: 60, protein: 13, fat: 7, sugar: 1.1, fiber: 9.0, satFat: 1.3, salt: 0.02,
    portions: [g('Portie', 40), g('Eetlepel', 10)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'volkoren-brood', name: 'Volkoren brood', brand: 'AH', emoji: '🍞',
    kcal: 231, carbs: 38, protein: 10, fat: 2.7, sugar: 2.4, fiber: 6.5, satFat: 0.6, salt: 1.0,
    portions: [g('Snee', 35)], defaultPortion: 0, defaultAmount: 2,
  },
  {
    id: 'pindakaas', name: 'Pindakaas naturel', brand: 'Calvé', emoji: '🥜',
    kcal: 588, carbs: 12, protein: 25, fat: 46, sugar: 6.2, fiber: 8.0, satFat: 8.5, salt: 0.6,
    portions: [g('Eetlepel', 15), g('Dun besmeerd', 10)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'ei-gekookt', name: 'Ei, gekookt', emoji: '🥚',
    kcal: 155, carbs: 1.1, protein: 13, fat: 11, sugar: 1.1, satFat: 3.3, salt: 0.31,
    portions: [g('1 ei (M)', 58), g('1 ei (L)', 68)], defaultPortion: 0, defaultAmount: 2,
  },
  {
    id: 'kipfilet', name: 'Kipfilet, gegrild', emoji: '🍗',
    kcal: 165, carbs: 0, protein: 31, fat: 3.6, satFat: 1.0, salt: 0.1,
    portions: [g('Filet', 150), g('Plakje', 12)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'zalm', name: 'Zalmfilet', emoji: '🐟',
    kcal: 208, carbs: 0, protein: 20, fat: 13, satFat: 3.1, salt: 0.1,
    portions: [g('Filet', 125)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'witte-rijst', name: 'Witte rijst, gekookt', emoji: '🍚',
    kcal: 130, carbs: 28, protein: 2.7, fat: 0.3, fiber: 0.4,
    portions: [g('Opscheplepel', 60), g('Portie', 180)], defaultPortion: 1, defaultAmount: 1,
  },
  {
    id: 'pasta-gekookt', name: 'Pasta volkoren, gekookt', emoji: '🍝',
    kcal: 158, carbs: 30, protein: 6, fat: 1.1, fiber: 4.5,
    portions: [g('Portie', 200), g('Opscheplepel', 70)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'broccoli', name: 'Broccoli, gekookt', emoji: '🥦',
    kcal: 34, carbs: 4.4, protein: 3.3, fat: 0.4, fiber: 3.0, sugar: 1.6,
    portions: [g('Portie', 200), g('Roosje', 25)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'appel', name: 'Appel Elstar', emoji: '🍎',
    kcal: 52, carbs: 12, protein: 0.3, fat: 0.2, sugar: 10, fiber: 2.4,
    portions: [g('Middelgroot', 160)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'griekse-yoghurt', name: 'Griekse yoghurt 5%', brand: 'Fage', emoji: '🍶',
    kcal: 97, carbs: 3.8, protein: 9, fat: 5, sugar: 3.8, satFat: 3.4, salt: 0.1,
    portions: [g('Schaaltje', 150), g('Eetlepel', 25)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'kwark', name: 'Magere kwark', brand: 'AH', emoji: '🥣',
    kcal: 57, carbs: 4.0, protein: 10, fat: 0.2, sugar: 4.0, salt: 0.1,
    portions: [g('Schaaltje', 200), g('Bak', 500)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'whey-shake', name: 'Whey protein shake', brand: 'XXL Nutrition', emoji: '💪',
    kcal: 375, carbs: 5.5, protein: 78, fat: 4.5, sugar: 5.0, satFat: 2.9, salt: 0.5,
    portions: [g('Scoop', 30)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'avocado', name: 'Avocado', emoji: '🥑',
    kcal: 160, carbs: 1.8, protein: 2, fat: 15, fiber: 6.7, satFat: 2.1,
    portions: [g('Halve avocado', 68), g('Hele avocado', 136)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'amandelen', name: 'Amandelen ongezouten', emoji: '🌰',
    kcal: 579, carbs: 9.1, protein: 21, fat: 50, sugar: 4.4, fiber: 13, satFat: 3.8,
    portions: [g('Handje', 25)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'kaas-48', name: 'Goudse kaas 48+', emoji: '🧀',
    kcal: 356, carbs: 0, protein: 25, fat: 28, satFat: 18, salt: 1.9,
    portions: [g('Plak', 20), g('Blokje', 10)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'huttenkase', name: 'Hüttenkäse', brand: 'Milbona', emoji: '🫕',
    kcal: 98, carbs: 3.4, protein: 12, fat: 4.1, sugar: 3.4, satFat: 2.6, salt: 0.7,
    portions: [g('Bakje', 200), g('Eetlepel', 30)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'tonijn-water', name: 'Tonijn in water', brand: 'Princes', emoji: '🐠',
    kcal: 116, carbs: 0, protein: 26, fat: 1, satFat: 0.3, salt: 1.0,
    portions: [g('Blikje uitgelekt', 102)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'aardappel', name: 'Aardappelen, gekookt', emoji: '🥔',
    kcal: 87, carbs: 20, protein: 1.9, fat: 0.1, fiber: 1.8,
    portions: [g('Middelgrote aardappel', 90), g('Portie', 250)], defaultPortion: 1, defaultAmount: 1,
  },
  {
    id: 'snoeptomaatjes', name: 'Snoeptomaatjes', emoji: '🍅',
    kcal: 18, carbs: 2.7, protein: 0.9, fat: 0.2, sugar: 2.7, fiber: 1.2,
    portions: [g('Bakje', 250), g('Handje', 80)], defaultPortion: 1, defaultAmount: 1,
  },
  {
    id: 'komkommer', name: 'Komkommer', emoji: '🥒',
    kcal: 15, carbs: 2.5, protein: 0.6, fat: 0.1, fiber: 0.7,
    portions: [g('Halve komkommer', 165)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'blauwe-bessen', name: 'Blauwe bessen', emoji: '🫐',
    kcal: 57, carbs: 12, protein: 0.7, fat: 0.3, sugar: 10, fiber: 2.4,
    portions: [g('Handje', 50), g('Bakje', 125)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'sinaasappel', name: 'Sinaasappel', emoji: '🍊',
    kcal: 47, carbs: 9.4, protein: 0.9, fat: 0.1, sugar: 9.4, fiber: 2.4,
    portions: [g('Middelgroot', 130)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'croissant', name: 'Roomboter croissant', emoji: '🥐',
    kcal: 406, carbs: 45, protein: 7.5, fat: 21, sugar: 6.5, fiber: 2.3, satFat: 13, salt: 0.9,
    portions: [g('Croissant', 65)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'chocolade-puur', name: 'Chocolade puur 72%', brand: 'Tony’s', emoji: '🍫',
    kcal: 546, carbs: 33, protein: 8.4, fat: 41, sugar: 27, fiber: 9.5, satFat: 24, salt: 0.02,
    portions: [g('Rijtje', 22), g('Blokje', 6)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'hummus', name: 'Hummus naturel', brand: 'Maza', emoji: '🧆',
    kcal: 250, carbs: 12, protein: 6.7, fat: 19, sugar: 1.1, fiber: 5.0, satFat: 2.4, salt: 1.1,
    portions: [g('Eetlepel', 25), g('Bakje', 200)], defaultPortion: 0, defaultAmount: 2,
  },
  {
    id: 'cola-zero', name: 'Coca-Cola zero sugar', emoji: '🥫', liquid: true,
    kcal: 0.3, carbs: 0, protein: 0, fat: 0, sugar: 0, salt: 0.02,
    portions: [g('Blikje', 330), g('Glas', 250)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'halfvolle-melk', name: 'Halfvolle melk', brand: 'Campina', emoji: '🥛', liquid: true,
    kcal: 46, carbs: 4.7, protein: 3.5, fat: 1.5, sugar: 4.7, satFat: 1.0, salt: 0.13,
    portions: [g('Glas', 200), g('Scheutje', 30)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'olijfolie', name: 'Olijfolie extra vierge', emoji: '🫒',
    kcal: 884, carbs: 0, protein: 0, fat: 100, satFat: 14,
    portions: [g('Eetlepel', 13), g('Theelepel', 5)], defaultPortion: 0, defaultAmount: 1,
  },
  // ---- Meals ----
  {
    id: 'meal-poke', name: 'Poke bowl met zalm', emoji: '🍲', isMeal: true,
    kcal: 124, carbs: 14, protein: 7.2, fat: 4.4, fiber: 2.2, sugar: 3.1, satFat: 0.8, salt: 0.8,
    portions: [g('Bowl', 500)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'meal-bolognese', name: 'Pasta bolognese', emoji: '🍝', isMeal: true,
    kcal: 145, carbs: 17, protein: 7.8, fat: 5.1, fiber: 2.5, sugar: 3.4, satFat: 1.9, salt: 0.6,
    portions: [g('Bord', 450), g('Klein bord', 300)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'meal-caesar', name: 'Caesar salade met kip', emoji: '🥗', isMeal: true,
    kcal: 120, carbs: 4.2, protein: 11, fat: 6.6, fiber: 1.6, sugar: 1.8, satFat: 1.7, salt: 0.7,
    portions: [g('Salade', 350)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'meal-oats', name: 'Overnight oats met bessen', emoji: '🥣', isMeal: true,
    kcal: 112, carbs: 15, protein: 4.8, fat: 3.2, fiber: 2.8, sugar: 5.2, satFat: 0.9, salt: 0.1,
    portions: [g('Schaaltje', 320)], defaultPortion: 0, defaultAmount: 1,
  },
  {
    id: 'meal-wrap', name: 'Kip shoarma wrap', emoji: '🌯', isMeal: true,
    kcal: 178, carbs: 18, protein: 12, fat: 6.2, fiber: 1.9, sugar: 2.2, satFat: 1.8, salt: 1.1,
    portions: [g('Wrap', 280)], defaultPortion: 0, defaultAmount: 1,
  },
]

/** Original nutrition tips, one per day, rotated by date. */
export const TIPS: { title: string; body: string }[] = [
  {
    title: 'Think About Your Food',
    body: "Eating is a moment of rest. Treat it like a pit stop: put away the screens, look at your plate, smell it, and take your time with every bite. You'll enjoy the meal more — and notice much sooner when you're actually full.",
  },
  {
    title: 'Protein First',
    body: 'Starting your meal with the protein on your plate helps you feel full earlier and keeps blood sugar steadier. It also makes it easier to hit your daily protein goal without thinking about it.',
  },
  {
    title: 'Drink Before You Snack',
    body: "Thirst is easy to mistake for hunger. Next time a craving hits between meals, drink a big glass of water first and wait ten minutes. Often the craving quietly disappears.",
  },
  {
    title: 'Plan Tomorrow Tonight',
    body: 'Logging your meals the evening before takes two minutes and removes dozens of small decisions from your day. People who pre-log consistently stay much closer to their calorie goal.',
  },
  {
    title: 'The 80/20 Rule',
    body: "You don't need a perfect diary — you need a consistent one. Aim to make 80% of your choices nutritious and leave 20% for the things you simply enjoy. Sustainable beats strict, every single time.",
  },
  {
    title: 'Volume Is Your Friend',
    body: 'Vegetables, berries and soups deliver a lot of food for very few calories. Filling half your plate with veg is the easiest way to eat until satisfied while staying inside your budget.',
  },
  {
    title: 'Sleep Shapes Appetite',
    body: 'One short night can raise your hunger hormones noticeably the next day. If you wake up ravenous after bad sleep, plan a protein-rich breakfast to keep the cravings under control.',
  },
  {
    title: 'Weigh Your Wins Weekly',
    body: 'Day-to-day weight bounces around with salt, carbs and water. Compare weekly averages instead of daily numbers and the real trend becomes clear — and much less stressful.',
  },
  {
    title: 'Slow Down at Dinner',
    body: 'It takes roughly twenty minutes for fullness signals to reach your brain. Putting your fork down between bites gives your body a chance to say "enough" before the plate is empty.',
  },
  {
    title: 'Snack With Intention',
    body: "Never snack straight from the bag — you lose track instantly. Put a portion in a bowl, log it, and put the rest away. Same snack, full control.",
  },
]

export function tipForDate(iso: string): { title: string; body: string } {
  const dayNum = Math.floor(new Date(iso + 'T12:00:00').getTime() / 86400000)
  return TIPS[dayNum % TIPS.length]
}
