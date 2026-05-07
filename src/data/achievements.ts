export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_quiz', name: 'First Steps', description: 'Complete your first quiz', icon: '🌱' },
  { id: 'streak_5', name: 'Hot Streak', description: '5 correct in a row', icon: '🔥' },
  { id: 'streak_10', name: 'On Fire', description: '10 correct in a row', icon: '🔥' },
  { id: 'streak_20', name: 'Legendary Streak', description: '20 correct in a row', icon: '🔥' },
  { id: 'stars_50', name: 'Star Collector', description: 'Earn 50 stars', icon: '⭐' },
  { id: 'stars_150', name: 'Superstar', description: 'Earn 150 stars', icon: '🌟' },
  { id: 'speed_10', name: 'Speed Demon', description: 'Answer 10 questions in under 2 seconds', icon: '🚀' },
  { id: 'level_50', name: 'Quiz Master', description: 'Reach Level 50', icon: '🧠' },
  { id: 'daily_7', name: 'Dedicated', description: 'Play 7 days in a row', icon: '📅' },
  { id: 'perfect_hard', name: 'Sharpshooter', description: 'Get 100% on Hard difficulty', icon: '🎯' },
  { id: 'coins_1000', name: 'Rich', description: 'Earn 1000 coins total', icon: '💰' },
  { id: 'all_worlds', name: 'Explorer', description: 'Play a quiz in every world', icon: '🌈' },
];
