import * as YT from './YouTubePlayables';
import { getLevelFromXP } from './data/levels';

export interface CompletedQuiz {
  easy?: number;
  medium?: number;
  hard?: number;
}

export interface PowerUps {
  fiftyFifty: number;
  extraTime: number;
  hint: number;
  extraLife: number;
}

export interface SaveData {
  xp: number;
  coins: number;
  lives: number;
  lastLifeRegen: number;
  completedQuizzes: Record<string, CompletedQuiz>;
  achievements: string[];
  bestStreak: number;
  totalCorrect: number;
  totalQuestions: number;
  dailyStreak: number;
  lastPlayDate: string;
  powerUps: PowerUps;
  totalCoinsEarned: number;
  fastAnswers: number;
}

const MAX_LIVES = 5;
const LIFE_REGEN_MS = 10 * 60 * 1000; // 10 minutes

function defaultSave(): SaveData {
  return {
    xp: 0,
    coins: 0,
    lives: MAX_LIVES,
    lastLifeRegen: Date.now(),
    completedQuizzes: {},
    achievements: [],
    bestStreak: 0,
    totalCorrect: 0,
    totalQuestions: 0,
    dailyStreak: 0,
    lastPlayDate: '',
    powerUps: { fiftyFifty: 3, extraTime: 3, hint: 3, extraLife: 2 },
    totalCoinsEarned: 0,
    fastAnswers: 0,
  };
}

class GameState {
  data: SaveData = defaultSave();

  get level(): number {
    return getLevelFromXP(this.data.xp);
  }

  async load(): Promise<void> {
    const raw = await YT.loadData();
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        this.data = { ...defaultSave(), ...parsed };
      } catch {
        this.data = defaultSave();
      }
    }
    this.regenerateLives();
  }

  async save(): Promise<void> {
    await YT.saveData(JSON.stringify(this.data));
  }

  regenerateLives(): void {
    if (this.data.lives >= MAX_LIVES) {
      this.data.lastLifeRegen = Date.now();
      return;
    }
    const elapsed = Date.now() - this.data.lastLifeRegen;
    const livesToAdd = Math.floor(elapsed / LIFE_REGEN_MS);
    if (livesToAdd > 0) {
      this.data.lives = Math.min(MAX_LIVES, this.data.lives + livesToAdd);
      this.data.lastLifeRegen = Date.now();
    }
  }

  addXP(amount: number): void {
    this.data.xp += amount;
  }

  addCoins(amount: number): void {
    this.data.coins += amount;
    this.data.totalCoinsEarned += amount;
  }

  spendCoins(amount: number): boolean {
    if (this.data.coins < amount) return false;
    this.data.coins -= amount;
    return true;
  }

  loseLife(): void {
    if (this.data.lives > 0) {
      this.data.lives--;
      if (this.data.lives < MAX_LIVES && this.data.lastLifeRegen === 0) {
        this.data.lastLifeRegen = Date.now();
      }
    }
  }

  addLife(): void {
    if (this.data.lives < MAX_LIVES) {
      this.data.lives++;
    }
  }

  completeQuiz(topicFile: string, difficulty: string, stars: number): void {
    if (!this.data.completedQuizzes[topicFile]) {
      this.data.completedQuizzes[topicFile] = {};
    }
    const existing = (this.data.completedQuizzes[topicFile] as Record<string, number | undefined>)[difficulty] || 0;
    if (stars > existing) {
      (this.data.completedQuizzes[topicFile] as Record<string, number>)[difficulty] = stars;
    }
  }

  getStars(topicFile: string, difficulty: string): number {
    return (this.data.completedQuizzes[topicFile] as Record<string, number | undefined>)?.[difficulty] || 0;
  }

  getTotalStars(): number {
    let total = 0;
    for (const topic of Object.values(this.data.completedQuizzes)) {
      for (const stars of Object.values(topic)) {
        total += stars as number;
      }
    }
    return total;
  }

  usePowerUp(type: keyof PowerUps): boolean {
    if (this.data.powerUps[type] <= 0) return false;
    this.data.powerUps[type]--;
    return true;
  }

  recordCorrect(): void {
    this.data.totalCorrect++;
    this.data.totalQuestions++;
  }

  recordWrong(): void {
    this.data.totalQuestions++;
  }

  recordFastAnswer(): void {
    this.data.fastAnswers++;
  }

  updateStreak(streak: number): void {
    if (streak > this.data.bestStreak) {
      this.data.bestStreak = streak;
    }
  }

  updateDailyStreak(): void {
    const today = new Date().toISOString().split('T')[0];
    if (this.data.lastPlayDate === today) return;

    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (this.data.lastPlayDate === yesterday) {
      this.data.dailyStreak++;
    } else {
      this.data.dailyStreak = 1;
    }
    this.data.lastPlayDate = today;
  }

  unlockAchievement(id: string): boolean {
    if (this.data.achievements.includes(id)) return false;
    this.data.achievements.push(id);
    return true;
  }

  hasAchievement(id: string): boolean {
    return this.data.achievements.includes(id);
  }

  checkAchievements(currentStreak: number, difficulty: string, stars: number): string[] {
    const newAchievements: string[] = [];
    const check = (id: string, condition: boolean) => {
      if (condition && this.unlockAchievement(id)) newAchievements.push(id);
    };

    check('first_quiz', this.data.totalQuestions > 0);
    check('streak_5', currentStreak >= 5);
    check('streak_10', currentStreak >= 10);
    check('streak_20', currentStreak >= 20);
    check('stars_50', this.getTotalStars() >= 50);
    check('stars_150', this.getTotalStars() >= 150);
    check('speed_10', this.data.fastAnswers >= 10);
    check('level_50', this.level >= 50);
    check('daily_7', this.data.dailyStreak >= 7);
    check('perfect_hard', difficulty === 'hard' && stars === 3);
    check('coins_1000', this.data.totalCoinsEarned >= 1000);

    // Check all worlds
    const worldTopics = [
      ['animals_easy', 'animals_medium', 'baby_animals', 'farm_animals', 'safari_animals', 'birds', 'butterflies', 'insects', 'fish', 'flowers', 'trees', 'mushrooms', 'garden_plants', 'berries'],
      ['dinosaurs', 'animals_hard', 'big_cats', 'bears', 'primates', 'snakes', 'reptiles', 'amphibians', 'eagles', 'owls', 'arctic_animals', 'rainforest_animals', 'australian_animals', 'endangered_species', 'ocean_creatures', 'sea_creatures', 'shells', 'underwater_plants'],
      ['fruits', 'vegetables', 'foods', 'cheeses', 'desserts', 'breads', 'candy', 'spices', 'nuts', 'cocktails', 'pasta_types', 'breakfast_foods', 'street_food', 'asian_food', 'italian_food', 'mexican_food', 'middle_eastern_food'],
      ['cars', 'sports_cars', 'classic_cars', 'motorcycles', 'trucks', 'trains', 'airplanes', 'boats'],
      ['landmarks', 'flags', 'castles', 'temples', 'bridges', 'skyscrapers', 'mountains', 'volcanoes', 'waterfalls', 'deserts', 'islands', 'beaches', 'national_parks', 'world_wonders'],
      ['musical_instruments', 'musical_instruments_world', 'musical_genres', 'dance_styles', 'famous_paintings', 'art_supplies', 'masks', 'pottery', 'traditional_clothing', 'fabrics', 'currencies'],
      ['sports', 'olympic_sports', 'winter_sports', 'water_sports', 'extreme_sports', 'martial_arts', 'board_games', 'toys', 'superheroes', 'mythical_creatures'],
      ['dog_breeds', 'cat_breeds', 'horse_breeds', 'dog_activities', 'hats', 'shoes', 'watches', 'tools', 'kitchen_utensils', 'furniture', 'emotions', 'weather'],
      ['planets', 'space_objects', 'gemstones', 'minerals', 'precious_metals'],
    ];
    const allWorldsPlayed = worldTopics.every(topics =>
      topics.some(t => this.data.completedQuizzes[t] !== undefined)
    );
    check('all_worlds', allWorldsPlayed);

    return newAchievements;
  }
}

export const gameState = new GameState();
