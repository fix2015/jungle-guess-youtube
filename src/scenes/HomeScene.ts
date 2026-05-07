import Phaser from 'phaser';
import { hexStr, JUNGLE_DARK, JUNGLE_GREEN, GOLDEN, WHITE, CREAM, EARTH_BROWN } from '../utils/colors';
import { gameState } from '../GameState';
import { WORLDS } from '../data/worlds';
import { xpProgressInLevel } from '../data/levels';
import { truncateText } from '../utils/helpers';

export class HomeScene extends Phaser.Scene {
  private scrollContainer!: Phaser.GameObjects.Container;
  private contentHeight = 0;
  private scrollY = 0;
  private isDragging = false;
  private dragStartY = 0;
  private lastPointerY = 0;
  private velocity = 0;
  private pointerDown = false;

  constructor() {
    super({ key: 'Home' });
  }

  create(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(hexStr(JUNGLE_DARK));
    this.scrollY = 0;
    this.velocity = 0;
    this.isDragging = false;
    this.pointerDown = false;

    gameState.regenerateLives();

    // ===== HEADER (fixed) =====
    const headerH = 90;
    const header = this.add.container(0, 0);
    header.setDepth(10);

    const headerBg = this.add.rectangle(width / 2, headerH / 2, width, headerH, JUNGLE_GREEN).setOrigin(0.5);
    header.add(headerBg);

    // Title
    header.add(this.add.text(width / 2, 16, '🌿 JungleGuess', {
      fontSize: '22px', fontFamily: 'Arial, sans-serif',
      color: hexStr(GOLDEN), fontStyle: 'bold',
    }).setOrigin(0.5, 0));

    // Stats row
    const statsY = 50;
    const level = gameState.level;
    const progress = xpProgressInLevel(gameState.data.xp);
    const statsText = `Lv.${level}  💰${gameState.data.coins}  ⭐${gameState.getTotalStars()}  ❤️${gameState.data.lives}`;
    header.add(this.add.text(width / 2, statsY, statsText, {
      fontSize: '15px', fontFamily: 'Arial, sans-serif', color: hexStr(WHITE),
    }).setOrigin(0.5, 0));

    // XP bar
    const barW = width * 0.5;
    const barX = width / 2 - barW / 2;
    const barY = statsY + 22;
    header.add(this.add.rectangle(width / 2, barY + 4, barW, 8, 0x1B5E20).setOrigin(0.5));
    const pct = Math.min(progress.current / progress.needed, 1);
    if (pct > 0) {
      header.add(this.add.rectangle(barX + (barW * pct) / 2, barY + 4, barW * pct, 8, GOLDEN).setOrigin(0.5));
    }

    // Dashboard button
    const dashBtn = this.add.text(width - 14, 16, '📊', {
      fontSize: '26px', fontFamily: 'Arial, sans-serif',
    }).setOrigin(1, 0).setInteractive({ useHandCursor: true });
    dashBtn.on('pointerdown', () => this.scene.start('Dashboard'));
    header.add(dashBtn);

    // ===== SCROLLABLE CONTENT =====
    this.scrollContainer = this.add.container(0, headerH);

    let yOffset = 10;

    for (const world of WORLDS) {
      const isLocked = gameState.level < world.unlockLevel;

      if (isLocked) {
        // Compact locked row
        const rowH = 36;
        const rowBg = this.add.rectangle(width / 2, yOffset + rowH / 2, width - 20, rowH, world.color, 0.2)
          .setOrigin(0.5).setStrokeStyle(1, 0xFFFFFF, 0.1);
        this.scrollContainer.add(rowBg);
        const lockLabel = this.add.text(width / 2, yOffset + rowH / 2, `🔒 ${world.icon} ${world.name}  ·  Lv.${world.unlockLevel}`, {
          fontSize: '13px', fontFamily: 'Arial, sans-serif',
          color: hexStr(0x888888),
        }).setOrigin(0.5);
        this.scrollContainer.add(lockLabel);
        yOffset += rowH + 6;
        continue;
      }

      // World header (unlocked)
      const worldHeaderBg = this.add.rectangle(width / 2, yOffset + 22, width - 20, 44, world.color, 0.9)
        .setOrigin(0.5).setStrokeStyle(2, 0xFFFFFF, 0.3);
      this.scrollContainer.add(worldHeaderBg);

      const worldTitle = `${world.icon} ${world.name}`;
      const worldLabel = this.add.text(width / 2, yOffset + 22, worldTitle, {
        fontSize: '18px', fontFamily: 'Arial, sans-serif',
        color: hexStr(WHITE), fontStyle: 'bold',
      }).setOrigin(0.5);
      this.scrollContainer.add(worldLabel);

      yOffset += 52;

      // Topic grid
      const cols = width > 400 ? 3 : 2;
      const cellW = (width - 30) / cols;
      const cellH = 56;

      for (let i = 0; i < world.topics.length; i++) {
        const topic = world.topics[i];
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cx = 15 + col * cellW + cellW / 2;
        const cy = yOffset + row * (cellH + 6) + cellH / 2;

        // Check stars
        const easyStars = gameState.getStars(topic.file, 'easy');
        const medStars = gameState.getStars(topic.file, 'medium');
        const hardStars = gameState.getStars(topic.file, 'hard');
        const totalTopicStars = easyStars + medStars + hardStars;

        const bgColor = totalTopicStars > 0 ? JUNGLE_GREEN : EARTH_BROWN;
        const topicBg = this.add.rectangle(cx, cy, cellW - 6, cellH, bgColor, 0.8)
          .setOrigin(0.5).setStrokeStyle(1, 0xFFFFFF, 0.2)
          .setInteractive({ useHandCursor: true });

        topicBg.on('pointerup', () => {
          if (!this.isDragging) {
            this.scene.start('Category', { topicFile: topic.file, topicName: topic.name, topicIcon: topic.icon });
          }
        });
        this.scrollContainer.add(topicBg);

        const displayName = truncateText(topic.name, 12);
        const topicLabel = this.add.text(cx, cy - 6, `${topic.icon} ${displayName}`, {
          fontSize: '13px', fontFamily: 'Arial, sans-serif',
          color: hexStr(WHITE), fontStyle: 'bold',
        }).setOrigin(0.5);
        this.scrollContainer.add(topicLabel);

        // Star display
        if (totalTopicStars > 0) {
          const starStr = '⭐'.repeat(Math.min(totalTopicStars, 9));
          const starText = this.add.text(cx, cy + 14, starStr, {
            fontSize: '10px', fontFamily: 'Arial, sans-serif',
          }).setOrigin(0.5);
          this.scrollContainer.add(starText);
        }
      }

      const rows = Math.ceil(world.topics.length / cols);
      yOffset += rows * (cellH + 6) + 16;
    }

    this.contentHeight = yOffset;

    // ===== SCROLL via scene-level input (no blocking zone) =====
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.y < headerH) return; // ignore header area
      this.pointerDown = true;
      this.isDragging = false;
      this.dragStartY = pointer.y;
      this.lastPointerY = pointer.y;
      this.velocity = 0;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerDown) return;
      const dy = pointer.y - this.lastPointerY;
      if (!this.isDragging && Math.abs(pointer.y - this.dragStartY) > 8) {
        this.isDragging = true;
      }
      if (this.isDragging) {
        this.scrollY -= dy;
        this.velocity = -dy;
      }
      this.lastPointerY = pointer.y;
    });

    this.input.on('pointerup', () => {
      this.pointerDown = false;
    });

    this.input.on('wheel', (_pointer: Phaser.Input.Pointer, _gx: number[], _gy: number[], _gz: number, deltaY: number) => {
      this.scrollY += deltaY * 0.5;
    });

    // Mask the scroll area
    const maskGraphics = this.make.graphics();
    maskGraphics.fillRect(0, headerH, width, height - headerH);
    const mask = maskGraphics.createGeometryMask();
    this.scrollContainer.setMask(mask);
  }

  update(): void {
    const { height } = this.scale;
    const headerH = 90;
    const maxScroll = Math.max(0, this.contentHeight - (height - headerH));

    // Apply velocity (inertia)
    if (!this.pointerDown && Math.abs(this.velocity) > 0.5) {
      this.scrollY += this.velocity;
      this.velocity *= 0.92;
    }

    // Clamp
    this.scrollY = Phaser.Math.Clamp(this.scrollY, 0, maxScroll);

    this.scrollContainer.y = headerH - this.scrollY;
  }
}
