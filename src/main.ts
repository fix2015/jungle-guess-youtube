import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { HomeScene } from './scenes/HomeScene';
import { CategoryScene } from './scenes/CategoryScene';
import { QuizScene } from './scenes/QuizScene';
import { ResultsScene } from './scenes/ResultsScene';
import { DashboardScene } from './scenes/DashboardScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: '100%',
    height: '100%',
  },
  backgroundColor: '#1B5E20',
  scene: [BootScene, HomeScene, CategoryScene, QuizScene, ResultsScene, DashboardScene],
  render: {
    antialias: true,
    pixelArt: false,
  },
  input: {
    touch: {
      capture: true,
    },
  },
};

new Phaser.Game(config);
