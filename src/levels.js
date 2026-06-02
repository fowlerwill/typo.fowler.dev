/**
 * levels.js — Typo game level definitions
 *
 * 99 levels across 11 tiers, each introducing new keys or complexity.
 *
 * Tier  1 ( 1– 9): Home row only          a s d f g h j k l
 * Tier  2 (10–18): + Top row              q w e r t y u i o p
 * Tier  3 (19–27): + Bottom row (full α)  z x c v b n m
 * Tier  4 (28–36): Short franchise words  (3–5 letters)
 * Tier  5 (37–45): Medium franchise words (5–8 letters)
 * Tier  6 (46–54): Long franchise names   (7–12 letters)
 * Tier  7 (55–63): Numbers mixed in       0–9
 * Tier  8 (64–72): Capitals               Shift
 * Tier  9 (73–81): Punctuation            . , ! ? '
 * Tier 10 (82–90): Full sentences
 * Tier 11 (91–99): Speed challenges
 */

// ─── Helpers ──────────────────────────────────────────────────────────────────

function pick(pool, count) {
  const out = []
  const shuffled = [...pool].sort(() => Math.random() - 0.5)
  for (let i = 0; i < count; i++) {
    out.push(shuffled[i % shuffled.length])
  }
  return out.join(' ')
}

function pickStatic(arr, index) {
  return arr[index % arr.length]
}

// ─── Word Pools ───────────────────────────────────────────────────────────────

// Tier 1: Home row only — a s d f g h j k l (+ space)
const POOL_HOME = [
  'ash', 'gas', 'gal', 'sad', 'lad', 'has', 'glad', 'gash', 'lash',
  'flash', 'flag', 'fall', 'hall', 'all', 'glass', 'flask', 'shall',
  'slash', 'lass', 'dash', 'half', 'ask', 'salad', 'jag', 'lag',
  'sag', 'fad', 'dad', 'had', 'lads', 'gals', 'adds', 'slag', 'shag',
  'flak', 'flags', 'falls', 'halls', 'alas', 'alga', 'gads', 'dads',
]

// Tier 2: Home + top row — adds q w e r t y u i o p (no z x c v b n m)
const POOL_TOP = [
  // Pokemon (no bottom-row letters)
  'gastly', 'slowpoke', 'seadra', 'staryu', 'geodude', 'pidgey',
  'poliwag', 'gyarados', 'lapras', 'togepi', 'lugia',
  // Sofia the First
  'sofia', 'flora', 'jade',
  // Beyblades
  'driger', 'ray', 'kai',
  // Dog Man
  'petey',
  // Common words (all home/top row)
  'tiger', 'water', 'fire', 'sword', 'tower', 'power', 'light', 'great',
  'forest', 'field', 'star', 'sky', 'sea', 'lake', 'river', 'hill',
  'gold', 'silver', 'pearl', 'leaf', 'trail', 'wild', 'free', 'fast',
  'hero', 'quest', 'earth', 'spirit', 'draw', 'fight', 'world',
  'dark', 'dusk', 'rest', 'hold', 'fly', 'leap', 'road', 'step',
]

// Tier 3: Full lowercase — all 26 letters
const POOL_FULL_SHORT = [
  // Short Pokemon
  'mew', 'ditto', 'eevee', 'onix', 'abra', 'vulpix', 'meowth', 'zubat',
  'oddish', 'paras', 'growlithe', 'haunter', 'gengar', 'cubone', 'chansey',
  // Short franchise
  'bluey', 'bingo', 'bandit', 'chase', 'skye', 'rocky', 'zuma', 'rubble',
  'ryder', 'chief', 'flippy', 'zuzu', 'molly', 'tyson', 'max', 'kenny',
  // Minecraft short
  'blaze', 'ghast', 'slime', 'witch', 'zombie', 'spider',
  // Common words
  'brave', 'climb', 'throw', 'catch', 'bounce', 'zoom', 'spin', 'jump',
  'next', 'move', 'block', 'score', 'level', 'badge', 'power', 'bonus',
]

// Tier 4: Short kid franchise words (3–5 chars)
const POOL_SHORT_FRANCHISE = [
  // Pokemon
  'mew', 'mew', 'abra', 'onix', 'eevee', 'ditto',
  // Paw Patrol
  'chase', 'skye', 'rocky', 'zuma', 'rubble', 'ryder', 'tuck', 'ella',
  // Bluey
  'bluey', 'bingo', 'judo', 'chloe', 'bob',
  // Dog Man
  'petey', 'chief', 'zuzu', 'molly', 'flippy',
  // Beyblade
  'kai', 'ray', 'max', 'tala',
  // Sofia
  'sofia', 'amber', 'jade', 'ivy',
  // Minecraft
  'blaze', 'witch', 'ghast', 'slime',
  // Common game words
  'star', 'coin', 'gem', 'boss', 'map', 'clue', 'epic', 'hero', 'move',
  'jump', 'spin', 'dash', 'goal', 'win', 'ace',
]

// Tier 5: Medium franchise words (5–8 chars)
const POOL_MEDIUM_FRANCHISE = [
  // Pokemon
  'pikachu', 'mewtwo', 'snorlax', 'gengar', 'lucario', 'charizard',
  'raichu', 'psyduck', 'haunter', 'electrode', 'dratini', 'articuno',
  'zapdos', 'moltres', 'dragonair', 'caterpie', 'butterfree',
  // Paw Patrol
  'marshall', 'everest', 'tracker',
  // Bluey
  'bandit', 'chilli', 'mackenzie',
  // Beyblade
  'tyson', 'kenny', 'brooklyn', 'garland', 'mariam', 'oliver', 'johnny',
  // Dog Man
  'dogman', 'petey', 'molly', 'flippy',
  // Minecraft
  'creeper', 'zombie', 'skeleton', 'enderman', 'phantom', 'hoglin',
  'warden', 'pillager', 'villager', 'piglin',
  // Sofia
  'sofia', 'amber', 'cedric', 'clover', 'robin', 'miranda',
]

// Tier 6: Long franchise names (7–12 chars)
const POOL_LONG_FRANCHISE = [
  // Pokemon
  'bulbasaur', 'squirtle', 'charmander', 'jigglypuff',
  'dragonite', 'kangaskhan', 'electabuzz', 'magnemite',
  'machamp', 'aerodactyl', 'exeggutor', 'beedrill',
  // Minecraft
  'enderman', 'skeleton', 'pillager', 'villager',
  // Sofia
  'hildegard', 'lucinda', 'baileywick',
  // Beyblade
  'brooklyn', 'garland',
  // Dog Man
  'dogman',
  // Paw Patrol
  'marshall', 'everest', 'tracker',
]

// Tier 7: Numbers mixed with franchise words
const POOL_NUMBERS_MIXED = [
  'pikachu 1', 'eevee 2', 'mewtwo 3', 'snorlax 4', 'gengar 5',
  'raichu 6', 'zapdos 7', 'moltres 8', 'articuno 9', 'ditto 0',
  'chase 3', 'skye 7', 'rocky 1', 'zuma 5', 'rubble 2',
  'bluey 4', 'bingo 8', 'bandit 6', 'chilli 9', 'ryder 0',
  'tyson 12', 'kai 99', 'ray 42', 'max 18', 'kenny 37',
  'creeper 64', 'zombie 25', 'blaze 50', 'warden 77', 'slime 33',
  '100 gold', '50 coins', '25 gems', '10 lives', '3 stars',
  'level 7', 'stage 12', 'world 3', 'zone 5', 'boss 9',
]

// Tier 8: Capitals — capitalized franchise words and short sentences
const POOL_CAPS = [
  // Capitalized proper nouns
  'Pikachu', 'Eevee', 'Mewtwo', 'Snorlax', 'Gengar', 'Lucario',
  'Charizard', 'Squirtle', 'Bulbasaur', 'Charmander', 'Jigglypuff',
  'Chase', 'Skye', 'Rocky', 'Zuma', 'Rubble', 'Marshall', 'Ryder',
  'Bluey', 'Bingo', 'Bandit', 'Chilli', 'Mackenzie',
  'Tyson', 'Kai', 'Ray', 'Max', 'Kenny', 'Brooklyn',
  'Sofia', 'Amber', 'James', 'Roland', 'Cedric', 'Clover',
  'Dogman', 'Petey', 'Chief', 'Flippy', 'Zuzu', 'Molly',
  'Creeper', 'Zombie', 'Enderman', 'Skeleton', 'Villager',
]

// Tier 9: Punctuation phrases
const PUNCT_PHRASES = [
  'Go, Pikachu!',
  'I choose you!',
  'Ready, set, go!',
  'Chase is on the case.',
  'Ryder, we need you!',
  'Bluey, come play!',
  'No job is too big.',
  'No pup is too small.',
  'Let\'s battle, Kai!',
  'Spin it, rip it!',
  'Sofia, put on the amulet.',
  'Fly, Minimus, fly!',
  'Good boy, Bandit!',
  'Oh no, a creeper!',
  'Run, villager, run!',
  'Dogman saves the day.',
  'Oh, the huge manatee!',
  'Woof, woof, woof!',
  'Eevee, I choose you!',
  'You\'re a Pokemon trainer.',
  'Catch \'em all!',
  'Paw Patrol, roll out!',
  'Time to spin, Tyson!',
  'Bluey, it\'s dinner time!',
  'Petey, you\'re a bad guy.',
  'Dogman, stop that cat!',
  'Bingo, wait for me!',
]

// Tier 10: Full sentences
const SENTENCES = [
  'Pikachu jumped over the tall fence and into the forest.',
  'Sofia put on the magical amulet and it began to glow.',
  'Tyson threw his beyblade into the stadium with a fierce battle cry.',
  'Dog Man is half dog, half police man, and all hero.',
  'Chase is on the case and the Paw Patrol is ready to roll.',
  'Bluey and Bingo love to play games with their dad Bandit.',
  'The creeper hissed and they all ran as fast as they could.',
  'Eevee can evolve into many different and powerful forms.',
  'Ryder called all the pups to the Lookout for a big mission.',
  'Kai spun his beyblade so fast it became a blur of light.',
  'Sofia made friends with Clover the rabbit and they went on an adventure.',
  'The Paw Patrol never gives up no matter how hard the mission gets.',
  'Mewtwo floated high above the clouds, staring down at the world.',
  'Bluey asked her dad to play Keepy Uppy and he could not say no.',
  'The enderman picked up a block and teleported away in a flash.',
  'Petey built a robot army but Dog Man stopped him every time.',
  'Pikachu used thunderbolt and the battle was over in one big blast.',
  'Ryder always says no job is too big and no pup is too small.',
]

// Tier 11: Speed challenge passages (multi-sentence)
const SPEED_PASSAGES = [
  'Pikachu is the most famous Pokemon in the world. Trainers travel across mountains and oceans just to find one. When Pikachu uses thunderbolt, the whole sky lights up bright yellow.',
  'Sofia is a kind and brave princess who always helps her friends. She wears a magical amulet that lets her talk to animals. Her rabbit Clover and bluebird Robin go everywhere with her.',
  'Tyson Granger is the best beyblade fighter in the whole world. His beyblade Dragoon spins faster than any other blade. Kai and Ray are his rivals but also his friends.',
  'Dog Man is the hero of the city and everyone loves him. He was created when a dog and a police officer had a terrible accident. Now he fights crime and chases Petey the cat.',
  'The Paw Patrol lives in Adventure Bay with Ryder as their leader. Chase is a police dog, Skye flies a helicopter, and Marshall drives the fire truck. Together they solve every problem in town.',
  'Bluey and her sister Bingo live in Brisbane with their mum Chilli and dad Bandit. They play games every single day and Bandit always ends up joining in. Their favourite game is Keepy Uppy.',
  'In Minecraft you can build anything you can imagine using blocks. You must also survive the night when creepers, zombies, and skeletons come out. The most dangerous mob is the creeper who explodes without warning.',
  'Pikachu battled Mewtwo at the top of a storm-covered mountain. Thunder crashed and lightning flashed across the dark sky. In the end they learned that every Pokemon deserves to be loved.',
  'The Paw Patrol raced to save the runaway train before it reached the bridge. Marshall used his fire hose and Chase blocked the track. The train stopped just in time and everyone cheered.',
]

// ─── Level Generator ──────────────────────────────────────────────────────────

const TIER_CONFIG = [
  // tier 0 (levels 1–9): Home row
  {
    name: 'Home Row',
    hint: 'a  s  d  f  g  h  j  k  l',
    baseWPM: 10,
    pool: POOL_HOME,
    type: 'generated',
    baseCount: 8,
  },
  // tier 1 (levels 10–18): + Top row
  {
    name: 'Top Row',
    hint: 'q  w  e  r  t  y  u  i  o  p  (+ home row)',
    baseWPM: 15,
    pool: [...POOL_HOME, ...POOL_TOP],
    type: 'generated',
    baseCount: 10,
  },
  // tier 2 (levels 19–27): Full alphabet
  {
    name: 'Full Alphabet',
    hint: 'z  x  c  v  b  n  m  (+ all above)',
    baseWPM: 20,
    pool: POOL_FULL_SHORT,
    type: 'generated',
    baseCount: 12,
  },
  // tier 3 (levels 28–36): Short franchise words
  {
    name: 'Short Words',
    hint: 'all lowercase letters',
    baseWPM: 22,
    pool: POOL_SHORT_FRANCHISE,
    type: 'generated',
    baseCount: 14,
  },
  // tier 4 (levels 37–45): Medium franchise words
  {
    name: 'Medium Words',
    hint: 'all lowercase letters',
    baseWPM: 26,
    pool: POOL_MEDIUM_FRANCHISE,
    type: 'generated',
    baseCount: 14,
  },
  // tier 5 (levels 46–54): Long franchise names
  {
    name: 'Long Words',
    hint: 'all lowercase letters',
    baseWPM: 28,
    pool: POOL_LONG_FRANCHISE,
    type: 'generated',
    baseCount: 12,
  },
  // tier 6 (levels 55–63): Numbers
  {
    name: 'Numbers',
    hint: '0  1  2  3  4  5  6  7  8  9  (+ letters)',
    baseWPM: 26,
    pool: POOL_NUMBERS_MIXED,
    type: 'generated',
    baseCount: 10,
  },
  // tier 7 (levels 64–72): Capitals
  {
    name: 'Capitals',
    hint: 'Shift key for capital letters',
    baseWPM: 28,
    pool: POOL_CAPS,
    type: 'generated',
    baseCount: 12,
  },
  // tier 8 (levels 73–81): Punctuation
  {
    name: 'Punctuation',
    hint: '.  ,  !  ?  \'  (+ Shift)',
    baseWPM: 28,
    pool: PUNCT_PHRASES,
    type: 'static-pool',
    baseCount: 5,
  },
  // tier 9 (levels 82–90): Full sentences
  {
    name: 'Sentences',
    hint: 'full sentences with punctuation',
    baseWPM: 32,
    pool: SENTENCES,
    type: 'static-single',
  },
  // tier 10 (levels 91–99): Speed challenges
  {
    name: 'Speed Run',
    hint: 'full paragraphs — type fast!',
    baseWPM: 45,
    pool: SPEED_PASSAGES,
    type: 'static-single',
  },
]

// ─── Build LEVELS array ───────────────────────────────────────────────────────

export const LEVELS = []

for (let i = 0; i < 99; i++) {
  const tierIndex = Math.floor(i / 9)   // 0–10
  const levelInTier = i % 9              // 0–8
  const tier = TIER_CONFIG[tierIndex]

  const id = i + 1
  const targetWPM = tier.baseWPM + levelInTier

  let textFn
  if (tier.type === 'generated') {
    const wordCount = tier.baseCount + levelInTier * 2
    const pool = tier.pool
    textFn = () => pick(pool, wordCount)
  } else if (tier.type === 'static-pool') {
    // Pick several phrases and join them
    const phraseCount = tier.baseCount + Math.floor(levelInTier / 2)
    const pool = tier.pool
    textFn = () => pick(pool, phraseCount)
  } else {
    // static-single: one full passage, cycle through pool by levelInTier
    const pool = tier.pool
    const idx = levelInTier % pool.length
    textFn = () => pool[idx]
  }

  LEVELS.push({
    id,
    tier: tierIndex + 1,
    tierName: tier.name,
    hint: tier.hint,
    targetWPM,
    minAccuracy: 80,
    generateText: textFn,
  })
}
