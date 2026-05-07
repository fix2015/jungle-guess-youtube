import Phaser from 'phaser';
import * as YT from '../YouTubePlayables';
import { hexStr, JUNGLE_DARK, GOLDEN, WHITE } from '../utils/colors';
import { gameState } from '../GameState';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'Boot' });
  }

  create(): void {
    YT.firstFrameReady();

    const { width, height } = this.scale;

    this.cameras.main.setBackgroundColor(hexStr(JUNGLE_DARK));

    this.add.text(width / 2, height * 0.35, '🌿 JungleGuess', {
      fontSize: `${Math.round(width * 0.08)}px`,
      fontFamily: 'Arial, sans-serif',
      color: hexStr(GOLDEN),
      fontStyle: 'bold',
    }).setOrigin(0.5);

    const barW = width * 0.6;
    const barH = 16;
    const barX = width / 2 - barW / 2;
    const barY = height * 0.5;

    this.add.rectangle(width / 2, barY + barH / 2, barW, barH, 0x333333).setOrigin(0.5);
    const fill = this.add.rectangle(barX, barY, 0, barH, GOLDEN).setOrigin(0, 0);

    const loadingText = this.add.text(width / 2, barY + barH + 20, 'Loading...', {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      color: hexStr(WHITE),
    }).setOrigin(0.5);

    this.tweens.add({
      targets: fill,
      width: barW * 0.4,
      duration: 500,
      ease: 'Sine.easeOut',
    });

    // Setup YouTube Playables callbacks
    YT.onPause(() => this.game.pause());
    YT.onResume(() => this.game.resume());

    // Load game state then transition
    gameState.load().then(() => {
      loadingText.setText('Ready!');
      this.tweens.add({
        targets: fill,
        width: barW,
        duration: 400,
        ease: 'Sine.easeOut',
        onComplete: () => {
          YT.gameReady();
          this.scene.start('Home');
        },
      });
    }).catch(() => {
      // Even on error, proceed to Home
      YT.gameReady();
      this.scene.start('Home');
    });
  }
}
