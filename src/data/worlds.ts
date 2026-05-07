export interface Topic {
  name: string;
  file: string;
  icon: string;
}

export interface World {
  id: number;
  name: string;
  icon: string;
  unlockLevel: number;
  color: number;
  topics: Topic[];
}

export const WORLDS: World[] = [
  {
    id: 1, name: 'Nature Kingdom', icon: '🌿', unlockLevel: 0, color: 0x4CAF50,
    topics: [
      { name: 'Animals (Easy)', file: 'animals_easy', icon: '🦁' },
      { name: 'Animals (Medium)', file: 'animals_medium', icon: '🐾' },
      { name: 'Baby Animals', file: 'baby_animals', icon: '🐣' },
      { name: 'Farm Animals', file: 'farm_animals', icon: '🐄' },
      { name: 'Safari Animals', file: 'safari_animals', icon: '🦒' },
      { name: 'Birds', file: 'birds', icon: '🦜' },
      { name: 'Butterflies', file: 'butterflies', icon: '🦋' },
      { name: 'Insects', file: 'insects', icon: '🐛' },
      { name: 'Fish', file: 'fish', icon: '🐠' },
      { name: 'Flowers', file: 'flowers', icon: '🌸' },
      { name: 'Trees', file: 'trees', icon: '🌳' },
      { name: 'Mushrooms', file: 'mushrooms', icon: '🍄' },
      { name: 'Garden Plants', file: 'garden_plants', icon: '🌱' },
      { name: 'Berries', file: 'berries', icon: '🫐' },
    ],
  },
  {
    id: 2, name: 'Prehistoric & Wild', icon: '🦕', unlockLevel: 5, color: 0x8D6E63,
    topics: [
      { name: 'Dinosaurs', file: 'dinosaurs', icon: '🦕' },
      { name: 'Animals (Hard)', file: 'animals_hard', icon: '🧬' },
      { name: 'Big Cats', file: 'big_cats', icon: '🐆' },
      { name: 'Bears', file: 'bears', icon: '🐻' },
      { name: 'Primates', file: 'primates', icon: '🐒' },
      { name: 'Snakes', file: 'snakes', icon: '🐍' },
      { name: 'Reptiles', file: 'reptiles', icon: '🦎' },
      { name: 'Amphibians', file: 'amphibians', icon: '🐸' },
      { name: 'Eagles', file: 'eagles', icon: '🦅' },
      { name: 'Owls', file: 'owls', icon: '🦉' },
      { name: 'Arctic Animals', file: 'arctic_animals', icon: '🐧' },
      { name: 'Rainforest Animals', file: 'rainforest_animals', icon: '🦥' },
      { name: 'Australian Animals', file: 'australian_animals', icon: '🦘' },
      { name: 'Endangered Species', file: 'endangered_species', icon: '🦏' },
      { name: 'Ocean Creatures', file: 'ocean_creatures', icon: '🐙' },
      { name: 'Sea Creatures', file: 'sea_creatures', icon: '🦀' },
      { name: 'Shells', file: 'shells', icon: '🐚' },
      { name: 'Underwater Plants', file: 'underwater_plants', icon: '🌊' },
    ],
  },
  {
    id: 3, name: 'Food Universe', icon: '🍕', unlockLevel: 10, color: 0xFF6F00,
    topics: [
      { name: 'Fruits', file: 'fruits', icon: '🍎' },
      { name: 'Vegetables', file: 'vegetables', icon: '🥦' },
      { name: 'Foods', file: 'foods', icon: '🍔' },
      { name: 'Cheeses', file: 'cheeses', icon: '🧀' },
      { name: 'Desserts', file: 'desserts', icon: '🍰' },
      { name: 'Breads', file: 'breads', icon: '🍞' },
      { name: 'Candy', file: 'candy', icon: '🍬' },
      { name: 'Spices', file: 'spices', icon: '🌶️' },
      { name: 'Nuts', file: 'nuts', icon: '🥜' },
      { name: 'Cocktails', file: 'cocktails', icon: '🍹' },
      { name: 'Pasta', file: 'pasta_types', icon: '🍝' },
      { name: 'Breakfast Foods', file: 'breakfast_foods', icon: '🥞' },
      { name: 'Street Food', file: 'street_food', icon: '🌮' },
      { name: 'Asian Food', file: 'asian_food', icon: '🍜' },
      { name: 'Italian Food', file: 'italian_food', icon: '🇮🇹' },
      { name: 'Mexican Food', file: 'mexican_food', icon: '🇲🇽' },
      { name: 'Middle Eastern Food', file: 'middle_eastern_food', icon: '🧆' },
    ],
  },
  {
    id: 4, name: 'Vehicles & Machines', icon: '🚗', unlockLevel: 15, color: 0x1565C0,
    topics: [
      { name: 'Cars', file: 'cars', icon: '🚙' },
      { name: 'Sports Cars', file: 'sports_cars', icon: '🏎️' },
      { name: 'Classic Cars', file: 'classic_cars', icon: '🚘' },
      { name: 'Motorcycles', file: 'motorcycles', icon: '🏍️' },
      { name: 'Trucks', file: 'trucks', icon: '🚚' },
      { name: 'Trains', file: 'trains', icon: '🚂' },
      { name: 'Airplanes', file: 'airplanes', icon: '✈️' },
      { name: 'Boats', file: 'boats', icon: '⛵' },
    ],
  },
  {
    id: 5, name: 'World Explorer', icon: '🏰', unlockLevel: 20, color: 0x00897B,
    topics: [
      { name: 'Landmarks', file: 'landmarks', icon: '🗽' },
      { name: 'Flags', file: 'flags', icon: '🏳️' },
      { name: 'Castles', file: 'castles', icon: '🏰' },
      { name: 'Temples', file: 'temples', icon: '⛩️' },
      { name: 'Bridges', file: 'bridges', icon: '🌉' },
      { name: 'Skyscrapers', file: 'skyscrapers', icon: '🏙️' },
      { name: 'Mountains', file: 'mountains', icon: '🏔️' },
      { name: 'Volcanoes', file: 'volcanoes', icon: '🌋' },
      { name: 'Waterfalls', file: 'waterfalls', icon: '💧' },
      { name: 'Deserts', file: 'deserts', icon: '🏜️' },
      { name: 'Islands', file: 'islands', icon: '🏝️' },
      { name: 'Beaches', file: 'beaches', icon: '🏖️' },
      { name: 'National Parks', file: 'national_parks', icon: '🌲' },
      { name: 'World Wonders', file: 'world_wonders', icon: '🏛️' },
    ],
  },
  {
    id: 6, name: 'Culture & Arts', icon: '🎨', unlockLevel: 25, color: 0x9C27B0,
    topics: [
      { name: 'Instruments', file: 'musical_instruments', icon: '🎸' },
      { name: 'World Instruments', file: 'musical_instruments_world', icon: '🪘' },
      { name: 'Music Genres', file: 'musical_genres', icon: '🎵' },
      { name: 'Dance Styles', file: 'dance_styles', icon: '💃' },
      { name: 'Famous Paintings', file: 'famous_paintings', icon: '🖼️' },
      { name: 'Art Supplies', file: 'art_supplies', icon: '🎨' },
      { name: 'Masks', file: 'masks', icon: '🎭' },
      { name: 'Pottery', file: 'pottery', icon: '🏺' },
      { name: 'Traditional Clothing', file: 'traditional_clothing', icon: '👘' },
      { name: 'Fabrics', file: 'fabrics', icon: '🧵' },
      { name: 'Currencies', file: 'currencies', icon: '💰' },
    ],
  },
  {
    id: 7, name: 'Action & Fun', icon: '⚡', unlockLevel: 30, color: 0xE53935,
    topics: [
      { name: 'Sports', file: 'sports', icon: '⚽' },
      { name: 'Olympic Sports', file: 'olympic_sports', icon: '🏅' },
      { name: 'Winter Sports', file: 'winter_sports', icon: '⛷️' },
      { name: 'Water Sports', file: 'water_sports', icon: '🏄' },
      { name: 'Extreme Sports', file: 'extreme_sports', icon: '🪂' },
      { name: 'Martial Arts', file: 'martial_arts', icon: '🥋' },
      { name: 'Board Games', file: 'board_games', icon: '🎲' },
      { name: 'Toys', file: 'toys', icon: '🧸' },
      { name: 'Superheroes', file: 'superheroes', icon: '🦸' },
      { name: 'Mythical Creatures', file: 'mythical_creatures', icon: '🐉' },
    ],
  },
  {
    id: 8, name: 'Everyday Life', icon: '🏠', unlockLevel: 35, color: 0x795548,
    topics: [
      { name: 'Dog Breeds', file: 'dog_breeds', icon: '🐕' },
      { name: 'Cat Breeds', file: 'cat_breeds', icon: '🐈' },
      { name: 'Horse Breeds', file: 'horse_breeds', icon: '🐎' },
      { name: 'Dog Activities', file: 'dog_activities', icon: '🦮' },
      { name: 'Hats', file: 'hats', icon: '🎩' },
      { name: 'Shoes', file: 'shoes', icon: '👟' },
      { name: 'Watches', file: 'watches', icon: '⌚' },
      { name: 'Tools', file: 'tools', icon: '🔧' },
      { name: 'Kitchen Utensils', file: 'kitchen_utensils', icon: '🍳' },
      { name: 'Furniture', file: 'furniture', icon: '🪑' },
      { name: 'Emotions', file: 'emotions', icon: '😊' },
      { name: 'Weather', file: 'weather', icon: '🌤️' },
    ],
  },
  {
    id: 9, name: 'Space & Gems', icon: '🌟', unlockLevel: 40, color: 0x283593,
    topics: [
      { name: 'Planets', file: 'planets', icon: '🪐' },
      { name: 'Space Objects', file: 'space_objects', icon: '🌟' },
      { name: 'Gemstones', file: 'gemstones', icon: '💎' },
      { name: 'Minerals', file: 'minerals', icon: '🪨' },
      { name: 'Precious Metals', file: 'precious_metals', icon: '🥇' },
    ],
  },
];
