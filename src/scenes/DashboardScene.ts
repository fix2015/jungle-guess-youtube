import Phaser from 'phaser';
import { hexStr, JUNGLE_DARK, JUNGLE_GREEN, GOLDEN, WHITE, EARTH_BROWN } from '../utils/colors';
import { gameState } from '../GameState';
import { xpProgressInLevel } from '../data/levels';
import { ACHIEVEMENTS } from '../data/achievements';
import { WORLDS } from '../data/worlds';

export class DashboardScene extends Phaser.Scene {
  private scrollContainer!: Phaser.GameObjects.Container;
  private contentHeight = 0;
  private scrollY = 0;
  private lastPointerY = 0;
  private velocity = 0;
  private pointerDown = false;

  constructor() {
    super({ key: 'Dashboard' });
  }

  create(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(hexStr(JUNGLE_DARK));

    // Header
    const headerH = 50;
    this.add.rectangle(width / 2, headerH / 2, width, headerH, JUNGLE_GREEN).setOrigin(0.5).setDepth(10);

    const backBtn = this.add.text(14, 14, '← Back', {
      fontSize: '16px', fontFamily: 'Arial, sans-serif',
      color: hexStr(GOLDEN), fontStyle: 'bold',
    }).setInteractive({ useHandCursor: true }).setDepth(11);
    backBtn.on('pointerdown', () => this.scene.start('Home'));

    this.add.text(width / 2, 14, '📊 Dashboard', {
      fontSize: '20px', fontFamily: 'Arial, sans-serif',
      color: hexStr(WHITE), fontStyle: 'bold',
    }).setOrigin(0.5, 0).setDepth(11);

    // Scrollable content
    this.scrollContainer = this.add.container(0, headerH);
    let y = 20;

    // Player card
    const level = gameState.level;
    const progress = xpProgressInLevel(gameState.data.xp);

    this.addCard(width / 2, y, width - 30, 80, () => {
      const items: Phaser.GameObjects.GameObject[] = [];
      items.push(this.add.text(width / 2, y + 16, `Level ${level}`, {
        fontSize: '22px', fontFamily: 'Arial, sans-serif',
        color: hexStr(GOLDEN), fontStyle: 'bold',
      }).setOrigin(0.5));

      // XP bar
      const barW = width * 0.5;
      const barX = width / 2 - barW / 2;
      const barY2 = y + 44;
      items.push(this.add.rectangle(width / 2, barY2, barW, 10, 0x333333).setOrigin(0.5));
      const pct = Math.min(progress.current / progress.needed, 1);
      if (pct > 0) {
        items.push(this.add.rectangle(barX + (barW * pct) / 2, barY2, barW * pct, 10, GOLDEN).setOrigin(0.5));
      }
      items.push(this.add.text(width / 2, barY2 + 12, `${progress.current} / ${progress.needed} XP`, {
        fontSize: '11px', fontFamily: 'Arial, sans-serif', color: hexStr(0xAAAAAA),
      }).setOrigin(0.5));
      return items;
    });
    y += 95;

    // Stats grid
    const stats = [
      { label: 'Level', value: `${level}`, icon: '🎮' },
      { label: 'Stars', value: `${gameState.getTotalStars()}`, icon: '⭐' },
      { label: 'Coins', value: `${gameState.data.coins}`, icon: '💰' },
      { label: 'Best Streak', value: `${gameState.data.bestStreak}`, icon: '🔥' },
    ];

    const statW = (width - 40) / 2;
    const statH = 60;
    for (let i = 0; i < stats.length; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const sx = 20 + col * (statW + 6) + statW / 2;
      const sy = y + row * (statH + 6) + statH / 2;

      const bg = this.add.rectangle(sx, sy, statW, statH, EARTH_BROWN, 0.6)
        .setOrigin(0.5).setStrokeStyle(1, 0xFFFFFF, 0.2);
      this.scrollContainer.add(bg);

      this.scrollContainer.add(this.add.text(sx, sy - 10, `${stats[i].icon} ${stats[i].value}`, {
        fontSize: '18px', fontFamily: 'Arial, sans-serif',
        color: hexStr(WHITE), fontStyle: 'bold',
      }).setOrigin(0.5));

      this.scrollContainer.add(this.add.text(sx, sy + 14, stats[i].label, {
        fontSize: '12px', fontFamily: 'Arial, sans-serif', color: hexStr(0xAAAAAA),
      }).setOrigin(0.5));
    }
    y += 2 * (statH + 6) + 10;

    // Additional stats
    const totalTopics = WORLDS.reduce((sum, w) => sum + w.topics.length, 0);
    const playedTopics = Object.keys(gameState.data.completedQuizzes).length;
    const accuracy = gameState.data.totalQuestions > 0
      ? Math.round((gameState.data.totalCorrect / gameState.data.totalQuestions) * 100) : 0;

    const extraStats = `Categories: ${playedTopics}/${totalTopics}  |  Accuracy: ${accuracy}%  |  Daily: ${gameState.data.dailyStreak}🔥`;
    this.scrollContainer.add(this.add.text(width / 2, y, extraStats, {
      fontSize: '12px', fontFamily: 'Arial, sans-serif', color: hexStr(0xCCCCCC),
      wordWrap: { width: width - 30 }, align: 'center',
    }).setOrigin(0.5, 0));
    y += 40;

    // Achievements
    this.scrollContainer.add(this.add.text(width / 2, y, '🏅 Achievements', {
      fontSize: '18px', fontFamily: 'Arial, sans-serif',
      color: hexStr(GOLDEN), fontStyle: 'bold',
    }).setOrigin(0.5));
    y += 30;

    const achCols = width > 400 ? 4 : 3;
    const achSize = (width - 40) / achCols;

    ACHIEVEMENTS.forEach((ach, i) => {
      const col = i % achCols;
      const row = Math.floor(i / achCols);
      const ax = 20 + col * achSize + achSize / 2;
      const ay = y + row * (achSize + 4) + achSize / 2;
      const unlocked = gameState.hasAchievement(ach.id);

      const bg = this.add.rectangle(ax, ay, achSize - 6, achSize - 6, unlocked ? JUNGLE_GREEN : 0x333333, unlocked ? 0.7 : 0.3)
        .setOrigin(0.5).setStrokeStyle(1, 0xFFFFFF, 0.2);
      this.scrollContainer.add(bg);

      this.scrollContainer.add(this.add.text(ax, ay - 8, unlocked ? ach.icon : '🔒', {
        fontSize: '22px',
      }).setOrigin(0.5));

      this.scrollContainer.add(this.add.text(ax, ay + 16, ach.name, {
        fontSize: '9px', fontFamily: 'Arial, sans-serif',
        color: hexStr(unlocked ? WHITE : 0x666666),
        wordWrap: { width: achSize - 12 }, align: 'center',
      }).setOrigin(0.5));
    });

    const achRows = Math.ceil(ACHIEVEMENTS.length / achCols);
    y += achRows * (achSize + 4) + 20;

    this.contentHeight = y;

    // Scroll via scene-level input
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.y < headerH) return;
      this.pointerDown = true;
      this.lastPointerY = p.y;
      this.velocity = 0;
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.pointerDown) return;
      const dy = p.y - this.lastPointerY;
      this.scrollY -= dy;
      this.lastPointerY = p.y;
      this.velocity = -dy;
    });
    this.input.on('pointerup', () => {
      this.pointerDown = false;
    });
    this.input.on('wheel', (_p: unknown, _gx: unknown, _gy: unknown, _gz: unknown, deltaY: number) => {
      this.scrollY += deltaY * 0.5;
    });

    const maskG = this.make.graphics();
    maskG.fillRect(0, headerH, width, height - headerH);
    this.scrollContainer.setMask(maskG.createGeometryMask());
  }

  private addCard(x: number, y: number, w: number, h: number, buildContent: () => Phaser.GameObjects.GameObject[]): void {
    const bg = this.add.rectangle(x, y + h / 2, w, h, EARTH_BROWN, 0.5)
      .setOrigin(0.5).setStrokeStyle(1, 0xFFFFFF, 0.2);
    this.scrollContainer.add(bg);
    const items = buildContent();
    items.forEach(item => this.scrollContainer.add(item));
  }

  update(): void {
    const { height } = this.scale;
    const headerH = 50;
    const maxScroll = Math.max(0, this.contentHeight - (height - headerH));

    if (!this.pointerDown && Math.abs(this.velocity) > 0.5) {
      this.scrollY += this.velocity;
      this.velocity *= 0.92;
    }

    this.scrollY = Phaser.Math.Clamp(this.scrollY, 0, maxScroll);
    this.scrollContainer.y = headerH - this.scrollY;
  }
}
