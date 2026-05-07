import Phaser from 'phaser';
import { hexStr, JUNGLE_DARK, JUNGLE_GREEN, GOLDEN, WHITE, ERROR_RED } from '../utils/colors';
import { gameState } from '../GameState';

interface CategoryData {
  topicFile: string;
  topicName: string;
  topicIcon: string;
}

export class CategoryScene extends Phaser.Scene {
  constructor() {
    super({ key: 'Category' });
  }

  create(data: CategoryData): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(hexStr(JUNGLE_DARK));
    const pad = 16;

    const { topicFile, topicName, topicIcon } = data;

    // Back button
    const backBtn = this.add.text(pad, pad, '← Back', {
      fontSize: '16px', fontFamily: 'Arial, sans-serif',
      color: hexStr(GOLDEN), fontStyle: 'bold',
    }).setInteractive({ useHandCursor: true });
    backBtn.on('pointerdown', () => this.scene.start('Home'));

    // Topic title
    this.add.text(width / 2, 70, `${topicIcon} ${topicName}`, {
      fontSize: '26px', fontFamily: 'Arial, sans-serif',
      color: hexStr(WHITE), fontStyle: 'bold',
      wordWrap: { width: width - pad * 4 },
      align: 'center',
    }).setOrigin(0.5);

    this.add.text(width / 2, 110, 'Choose Difficulty', {
      fontSize: '16px', fontFamily: 'Arial, sans-serif',
      color: hexStr(0xCCCCCC),
    }).setOrigin(0.5);

    // Difficulty buttons — full width
    const difficulties = [
      { key: 'easy', label: 'Easy', color: JUNGLE_GREEN, timer: '10s' },
      { key: 'medium', label: 'Medium', color: GOLDEN, timer: '7s' },
      { key: 'hard', label: 'Hard', color: ERROR_RED, timer: '5s' },
    ];

    const btnW = width - pad * 2;
    const btnH = 72;
    const gap = 14;
    const totalH = difficulties.length * btnH + (difficulties.length - 1) * gap;
    const startY = height / 2 - totalH / 2 + 10;

    difficulties.forEach((diff, i) => {
      const cy = startY + i * (btnH + gap) + btnH / 2;
      const stars = gameState.getStars(topicFile, diff.key);

      // Unlock logic
      let locked = false;
      let lockReason = '';
      if (diff.key === 'medium') {
        const easyStars = gameState.getStars(topicFile, 'easy');
        if (easyStars < 2) {
          locked = true;
          lockReason = 'Get 2+ stars on Easy';
        }
      } else if (diff.key === 'hard') {
        const medStars = gameState.getStars(topicFile, 'medium');
        if (medStars < 2) {
          locked = true;
          lockReason = 'Get 2+ stars on Medium';
        }
      }

      const bg = this.add.rectangle(width / 2, cy, btnW, btnH, diff.color, locked ? 0.3 : 0.85)
        .setOrigin(0.5).setStrokeStyle(2, 0xFFFFFF, 0.3);

      if (!locked) {
        bg.setInteractive({ useHandCursor: true });
        bg.on('pointerdown', () => {
          if (gameState.data.lives <= 0) {
            this.showNoLives();
            return;
          }
          this.scene.start('Quiz', {
            topicFile, topicName, topicIcon,
            difficulty: diff.key,
          });
        });
      }

      const label = this.add.text(width / 2, cy - 10, diff.label, {
        fontSize: '22px', fontFamily: 'Arial, sans-serif',
        color: hexStr(locked ? 0x888888 : WHITE), fontStyle: 'bold',
      }).setOrigin(0.5);

      const subText = locked ? `🔒 ${lockReason}` : `⏱️ ${diff.timer}`;
      this.add.text(width / 2, cy + 16, subText, {
        fontSize: '14px', fontFamily: 'Arial, sans-serif',
        color: hexStr(locked ? 0x666666 : 0xDDDDDD),
      }).setOrigin(0.5);

      if (stars > 0) {
        const starStr = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
        this.add.text(width / 2 + btnW / 2 - 14, cy, starStr, {
          fontSize: '14px', fontFamily: 'Arial, sans-serif',
        }).setOrigin(1, 0.5);
      }
    });

    // Lives display
    const livesStr = '❤️'.repeat(gameState.data.lives) + '🖤'.repeat(Math.max(0, 5 - gameState.data.lives));
    this.add.text(width / 2, height - 50, livesStr, {
      fontSize: '24px', fontFamily: 'Arial, sans-serif',
    }).setOrigin(0.5);
  }

  private showNoLives(): void {
    const { width, height } = this.scale;
    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7)
      .setInteractive();
    const msg = this.add.text(width / 2, height / 2, '💔 No Lives!\nWait for regeneration\n(1 life / 10 min)', {
      fontSize: '18px', fontFamily: 'Arial, sans-serif',
      color: hexStr(WHITE), align: 'center',
    }).setOrigin(0.5);

    this.time.delayedCall(2000, () => {
      overlay.destroy();
      msg.destroy();
    });
  }
}
