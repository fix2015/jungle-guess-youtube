import Phaser from 'phaser';
import { hexStr, JUNGLE_DARK, JUNGLE_GREEN, GOLDEN, WHITE, ERROR_RED, SUCCESS_GREEN } from '../utils/colors';
import { gameState } from '../GameState';
import { xpProgressInLevel } from '../data/levels';
import * as YT from '../YouTubePlayables';
import { SoundManager } from '../utils/SoundManager';

interface ResultsData {
  topicFile: string;
  topicName: string;
  difficulty: string;
  correct: number;
  total: number;
  stars: number;
  xpEarned: number;
  coinsEarned: number;
  newAchievements: string[];
}

export class ResultsScene extends Phaser.Scene {
  private particles: { x: number; y: number; vx: number; vy: number; color: number; size: number; life: number; rotation: number; rv: number }[] = [];
  private confettiGraphics!: Phaser.GameObjects.Graphics;
  private soundManager!: SoundManager;

  constructor() {
    super({ key: 'Results' });
  }

  create(data: ResultsData): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(hexStr(JUNGLE_DARK));

    this.soundManager = SoundManager.getInstance();

    const { stars, correct, total, xpEarned, coinsEarned, topicFile, topicName, difficulty, newAchievements } = data;
    const isWin = stars >= 2;

    // Play sound
    if (isWin) {
      this.soundManager.playWin();
    } else {
      this.soundManager.playLose();
    }

    // Submit score to YouTube
    YT.sendScore(gameState.data.xp);

    // Confetti
    this.confettiGraphics = this.add.graphics();
    this.spawnConfetti(isWin);

    // Emoji & title
    const emoji = stars === 3 ? '🏆' : stars === 2 ? '🎉' : '💪';
    const title = stars === 3 ? 'Perfect!' : stars === 2 ? 'Great Job!' : 'Try Again!';
    const titleColor = isWin ? GOLDEN : ERROR_RED;

    let y = 40;

    this.add.text(width / 2, y, emoji, { fontSize: '48px' }).setOrigin(0.5);
    y += 60;

    this.add.text(width / 2, y, title, {
      fontSize: '28px', fontFamily: 'Arial, sans-serif',
      color: hexStr(titleColor), fontStyle: 'bold',
    }).setOrigin(0.5);
    y += 40;

    // Stars
    const starStr = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
    const starsText = this.add.text(width / 2, y, starStr, {
      fontSize: '36px', fontFamily: 'Arial, sans-serif',
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: starsText,
      alpha: 1,
      scaleX: { from: 0.5, to: 1 },
      scaleY: { from: 0.5, to: 1 },
      duration: 600,
      ease: 'Back.easeOut',
    });
    y += 50;

    // Score
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    this.add.text(width / 2, y, `${correct} / ${total} correct (${pct}%)`, {
      fontSize: '18px', fontFamily: 'Arial, sans-serif', color: hexStr(WHITE),
    }).setOrigin(0.5);
    y += 35;

    // XP earned
    this.add.text(width / 2, y, `+${xpEarned} XP`, {
      fontSize: '22px', fontFamily: 'Arial, sans-serif',
      color: hexStr(GOLDEN), fontStyle: 'bold',
    }).setOrigin(0.5);
    y += 30;

    // Coins earned
    this.add.text(width / 2, y, `+${coinsEarned} 💰`, {
      fontSize: '18px', fontFamily: 'Arial, sans-serif', color: hexStr(WHITE),
    }).setOrigin(0.5);
    y += 40;

    // XP bar
    const progress = xpProgressInLevel(gameState.data.xp);
    const barW = width * 0.6;
    const barX = width / 2 - barW / 2;
    this.add.text(width / 2, y, `Level ${gameState.level}`, {
      fontSize: '14px', fontFamily: 'Arial, sans-serif', color: hexStr(WHITE),
    }).setOrigin(0.5);
    y += 22;

    this.add.rectangle(width / 2, y + 5, barW, 10, 0x333333).setOrigin(0.5);
    const pctXP = Math.min(progress.current / progress.needed, 1);
    if (pctXP > 0) {
      this.add.rectangle(barX + (barW * pctXP) / 2, y + 5, barW * pctXP, 10, GOLDEN).setOrigin(0.5);
    }
    this.add.text(width / 2, y + 16, `${progress.current} / ${progress.needed}`, {
      fontSize: '11px', fontFamily: 'Arial, sans-serif', color: hexStr(0xAAAAAA),
    }).setOrigin(0.5);
    y += 40;

    // New achievements
    if (newAchievements.length > 0) {
      this.add.text(width / 2, y, '🏅 New Achievement!', {
        fontSize: '16px', fontFamily: 'Arial, sans-serif',
        color: hexStr(GOLDEN), fontStyle: 'bold',
      }).setOrigin(0.5);
      y += 25;
    }

    // Action buttons
    const btnW = width * 0.35;
    const btnH = 44;
    const btnY = height - 70;

    // Retry
    const retryBg = this.add.rectangle(width / 2 - btnW / 2 - 10, btnY, btnW, btnH, JUNGLE_GREEN, 0.85)
      .setOrigin(0.5).setStrokeStyle(2, 0xFFFFFF, 0.3)
      .setInteractive({ useHandCursor: true });
    this.add.text(width / 2 - btnW / 2 - 10, btnY, '🔄 Retry', {
      fontSize: '16px', fontFamily: 'Arial, sans-serif',
      color: hexStr(WHITE), fontStyle: 'bold',
    }).setOrigin(0.5);
    retryBg.on('pointerdown', () => {
      this.scene.start('Quiz', {
        topicFile, topicName, topicIcon: '',
        difficulty,
      });
    });

    // Back to map
    const mapBg = this.add.rectangle(width / 2 + btnW / 2 + 10, btnY, btnW, btnH, GOLDEN, 0.85)
      .setOrigin(0.5).setStrokeStyle(2, 0xFFFFFF, 0.3)
      .setInteractive({ useHandCursor: true });
    this.add.text(width / 2 + btnW / 2 + 10, btnY, '🗺️ Map', {
      fontSize: '16px', fontFamily: 'Arial, sans-serif',
      color: hexStr(0x333333), fontStyle: 'bold',
    }).setOrigin(0.5);
    mapBg.on('pointerdown', () => this.scene.start('Home'));
  }

  private spawnConfetti(isWin: boolean): void {
    const { width } = this.scale;
    const count = isWin ? 120 : 40;
    const colors = isWin
      ? [0xFF6B6B, 0xFFD93D, 0x6BCB77, 0x4D96FF, 0xC084FC, 0xFF922B]
      : [0x888888, 0x666666, 0xAAAAAA];

    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * width,
        y: -Math.random() * 200 - 20,
        vx: (Math.random() - 0.5) * 4,
        vy: Math.random() * 2 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 6 + 3,
        life: 200 + Math.floor(Math.random() * 100),
        rotation: Math.random() * Math.PI * 2,
        rv: (Math.random() - 0.5) * 0.1,
      });
    }
  }

  update(): void {
    this.confettiGraphics.clear();

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx + Math.sin(p.life / 20) * 0.5;
      p.y += p.vy;
      p.vy += 0.02;
      p.rotation += p.rv;
      p.life--;

      if (p.life <= 0 || p.y > this.scale.height + 20) {
        this.particles.splice(i, 1);
        continue;
      }

      const alpha = Math.min(1, p.life / 30);
      this.confettiGraphics.fillStyle(p.color, alpha);
      this.confettiGraphics.save();
      this.confettiGraphics.fillRect(p.x - p.size / 2, p.y - p.size / 4, p.size, p.size / 2);
      this.confettiGraphics.restore();
    }
  }
}
