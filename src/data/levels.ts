export const MAX_LEVEL = 50;

export function xpForLevel(level: number): number {
  return 50 * level * level + 50 * level;
}

export function getLevelFromXP(xp: number): number {
  let level = 0;
  while (level < MAX_LEVEL && xp >= xpForLevel(level + 1)) {
    level++;
  }
  return level;
}

export function xpProgressInLevel(xp: number): { current: number; needed: number } {
  const level = getLevelFromXP(xp);
  if (level >= MAX_LEVEL) return { current: 0, needed: 1 };
  const currentLevelXP = level > 0 ? xpForLevel(level) : 0;
  const nextLevelXP = xpForLevel(level + 1);
  return { current: xp - currentLevelXP, needed: nextLevelXP - currentLevelXP };
}

export const XP_PER_CORRECT: Record<string, number> = {
  easy: 10,
  medium: 20,
  hard: 30,
};

export const SPEED_BONUS_XP = 5;
export const STREAK_BONUS_XP = 3;
export const PERFECT_BONUS_XP = 50;

export const TIMER_SECONDS: Record<string, number> = {
  easy: 10,
  medium: 7,
  hard: 5,
};
