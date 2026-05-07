import Phaser from 'phaser';
import { hexStr, JUNGLE_DARK, JUNGLE_GREEN, GOLDEN, WHITE, ERROR_RED, SUCCESS_GREEN, SKY_BLUE, TROPICAL_ORANGE, EARTH_BROWN } from '../utils/colors';
import { gameState } from '../GameState';
import { getImageUrl, getTopicUrl } from '../utils/imageLoader';
import { calculateXP, calculateStars, calculateCoins, calculatePerfectBonus } from '../utils/scoring';
import { TIMER_SECONDS } from '../data/levels';
import { shuffle } from '../utils/helpers';
import { SoundManager } from '../utils/SoundManager';

interface QuizData {
  topicFile: string;
  topicName: string;
  topicIcon: string;
  difficulty: string;
}

interface QuestionData {
  answer: string;
  search: string;
  difficulty: string;
}

export class QuizScene extends Phaser.Scene {
  private topicFile = '';
  private topicName = '';
  private difficulty = '';
  private questions: QuestionData[] = [];
  private currentIndex = 0;
  private streak = 0;
  private totalCorrect = 0;
  private totalXP = 0;
  private lives = 0;

  // Timer
  private timerMax = 10;
  private timerLeft = 10;
  private timerRunning = false;
  private timerBar: Phaser.GameObjects.Rectangle | null = null;
  private timerText: Phaser.GameObjects.Text | null = null;
  private timerStartTime = 0;
  private uiReady = false;

  // UI elements
  private questionCounterText!: Phaser.GameObjects.Text;
  private streakText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private photoImage: Phaser.GameObjects.Image | null = null;
  private photoContainer!: Phaser.GameObjects.Container;
  private answerButtons: Phaser.GameObjects.Container[] = [];
  private hintText!: Phaser.GameObjects.Text;
  private xpFeedback!: Phaser.GameObjects.Text;
  private powerUpContainer!: Phaser.GameObjects.Container;

  // State
  private answered = false;
  private removedWrongIndex = -1;

  private soundManager!: SoundManager;

  constructor() {
    super({ key: 'Quiz' });
  }

  create(data: QuizData): void {
    this.topicFile = data.topicFile;
    this.topicName = data.topicName;
    this.difficulty = data.difficulty;
    this.currentIndex = 0;
    this.streak = 0;
    this.totalCorrect = 0;
    this.totalXP = 0;
    this.lives = gameState.data.lives;
    this.answered = false;
    this.removedWrongIndex = -1;
    this.uiReady = false;
    this.timerRunning = false;
    this.timerBar = null;
    this.timerText = null;

    this.soundManager = SoundManager.getInstance();

    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(hexStr(JUNGLE_DARK));

    this.timerMax = TIMER_SECONDS[this.difficulty] || 10;

    const loadingText = this.add.text(width / 2, height / 2, 'Loading questions...', {
      fontSize: '18px', fontFamily: 'Arial, sans-serif', color: hexStr(WHITE),
    }).setOrigin(0.5);

    this.loadQuestions().then(() => {
      loadingText.destroy();
      if (this.questions.length === 0) {
        this.add.text(width / 2, height / 2, 'No questions found!', {
          fontSize: '18px', fontFamily: 'Arial, sans-serif', color: hexStr(ERROR_RED),
        }).setOrigin(0.5);
        this.time.delayedCall(2000, () => this.scene.start('Home'));
        return;
      }
      this.buildUI();
      this.uiReady = true;
      this.showQuestion();
    });
  }

  private async loadQuestions(): Promise<void> {
    try {
      const url = getTopicUrl(this.topicFile);
      const resp = await fetch(url);
      const allQuestions: QuestionData[] = await resp.json();
      let filtered = allQuestions.filter(q => q.difficulty === this.difficulty);
      if (filtered.length === 0) filtered = allQuestions;
      this.questions = shuffle(filtered).slice(0, 10);
    } catch {
      this.questions = [];
    }
  }

  private buildUI(): void {
    const { width, height } = this.scale;
    const pad = 16;

    // Top row
    const quitBtn = this.add.text(pad, 12, '✕', {
      fontSize: '24px', fontFamily: 'Arial, sans-serif', color: hexStr(WHITE),
    }).setInteractive({ useHandCursor: true });
    quitBtn.on('pointerdown', () => this.finishQuiz());

    this.questionCounterText = this.add.text(width / 2, 16, '', {
      fontSize: '16px', fontFamily: 'Arial, sans-serif', color: hexStr(WHITE), fontStyle: 'bold',
    }).setOrigin(0.5, 0);

    this.livesText = this.add.text(width - pad, 14, '', {
      fontSize: '18px', fontFamily: 'Arial, sans-serif',
    }).setOrigin(1, 0);

    this.streakText = this.add.text(width / 2, 38, '', {
      fontSize: '14px', fontFamily: 'Arial, sans-serif', color: hexStr(GOLDEN), fontStyle: 'bold',
    }).setOrigin(0.5, 0);

    // Timer bar
    const barY = 58;
    this.add.rectangle(width / 2, barY, width - pad * 2, 10, 0x333333).setOrigin(0.5);
    this.timerBar = this.add.rectangle(pad, barY - 5, width - pad * 2, 10, SUCCESS_GREEN).setOrigin(0, 0);
    this.timerText = this.add.text(width - pad, barY + 10, '', {
      fontSize: '12px', fontFamily: 'Arial, sans-serif', color: hexStr(WHITE),
    }).setOrigin(1, 0);

    // Photo area — use more vertical space
    const photoY = height * 0.28;
    this.photoContainer = this.add.container(width / 2, photoY);

    // Hint text (below photo)
    this.hintText = this.add.text(width / 2, photoY + height * 0.15 + 10, '', {
      fontSize: '16px', fontFamily: 'Arial, sans-serif',
      color: hexStr(GOLDEN), fontStyle: 'bold',
    }).setOrigin(0.5).setAlpha(0);

    // XP feedback
    this.xpFeedback = this.add.text(width / 2, photoY - 20, '', {
      fontSize: '20px', fontFamily: 'Arial, sans-serif',
      color: hexStr(GOLDEN), fontStyle: 'bold',
    }).setOrigin(0.5).setAlpha(0);

    // Power-ups
    this.buildPowerUps();
  }

  private buildPowerUps(): void {
    const { width, height } = this.scale;
    this.powerUpContainer = this.add.container(0, 0);

    const pups = [
      { key: 'fiftyFifty' as const, icon: '🎯', label: '50/50' },
      { key: 'extraTime' as const, icon: '🕐', label: '+5s' },
      { key: 'hint' as const, icon: '💡', label: 'Hint' },
      { key: 'extraLife' as const, icon: '❤️', label: '+Life' },
    ];

    const btnSize = 52;
    const gap = 12;
    const totalW = pups.length * btnSize + (pups.length - 1) * gap;
    const startX = width / 2 - totalW / 2 + btnSize / 2;
    const btnY = height - 36;

    pups.forEach((pup, i) => {
      const x = startX + i * (btnSize + gap);
      const count = gameState.data.powerUps[pup.key];

      const bg = this.add.rectangle(x, btnY, btnSize, btnSize, EARTH_BROWN, count > 0 ? 0.8 : 0.3)
        .setOrigin(0.5).setStrokeStyle(1, 0xFFFFFF, 0.3);

      if (count > 0) {
        bg.setInteractive({ useHandCursor: true });
        bg.on('pointerdown', () => {
          if (this.answered) return;
          this.usePowerUp(pup.key);
        });
      }

      this.powerUpContainer.add(bg);
      this.powerUpContainer.add(
        this.add.text(x, btnY - 8, pup.icon, { fontSize: '18px' }).setOrigin(0.5)
      );
      this.powerUpContainer.add(
        this.add.text(x, btnY + 14, `${count}`, {
          fontSize: '11px', fontFamily: 'Arial, sans-serif', color: hexStr(WHITE),
        }).setOrigin(0.5)
      );
    });
  }

  private usePowerUp(type: 'fiftyFifty' | 'extraTime' | 'hint' | 'extraLife'): void {
    if (!gameState.usePowerUp(type)) return;

    if (type === 'fiftyFifty') {
      const correctAnswer = this.questions[this.currentIndex].answer;
      for (let i = 0; i < this.answerButtons.length; i++) {
        const btn = this.answerButtons[i];
        const label = (btn.getData('answer') as string);
        if (label !== correctAnswer && this.removedWrongIndex === -1) {
          this.removedWrongIndex = i;
          btn.setAlpha(0.2);
          (btn.getAt(0) as Phaser.GameObjects.Rectangle).disableInteractive();
          break;
        }
      }
    } else if (type === 'extraTime') {
      this.timerLeft = Math.min(this.timerLeft + 5, this.timerMax + 5);
    } else if (type === 'hint') {
      const answer = this.questions[this.currentIndex].answer;
      this.hintText.setText(`Starts with "${answer.charAt(0).toUpperCase()}"`);
      this.hintText.setAlpha(1);
      this.time.delayedCall(2000, () => {
        this.hintText.setAlpha(0);
      });
    } else if (type === 'extraLife') {
      gameState.addLife();
      this.lives = gameState.data.lives;
    }

    this.powerUpContainer.removeAll(true);
    this.buildPowerUps();
  }

  private showQuestion(): void {
    const { width, height } = this.scale;
    const pad = 16;
    this.answered = false;
    this.removedWrongIndex = -1;
    this.hintText.setAlpha(0);

    this.questionCounterText.setText(`${this.currentIndex + 1} / ${this.questions.length}`);

    if (this.streak >= 3) {
      const streakLabel = this.streak >= 10 ? '🔥🔥🔥 LEGENDARY!' :
        this.streak >= 5 ? '🔥🔥 UNSTOPPABLE!' : '🔥 ON FIRE!';
      this.streakText.setText(streakLabel);
    } else {
      this.streakText.setText('');
    }

    this.livesText.setText('❤️'.repeat(this.lives) + '🖤'.repeat(Math.max(0, 5 - this.lives)));

    // Photo
    this.photoContainer.removeAll(true);
    const question = this.questions[this.currentIndex];
    const imgUrl = getImageUrl(question.answer);

    const photoW = Math.min(width - pad * 2, 400);
    const photoH = photoW * 0.75;

    const photoBg = this.add.rectangle(0, 0, photoW, photoH, 0x333333, 0.8)
      .setOrigin(0.5).setStrokeStyle(2, 0xFFFFFF, 0.2);
    this.photoContainer.add(photoBg);

    const loadingEmoji = this.add.text(0, 0, '📷', { fontSize: '40px' }).setOrigin(0.5);
    this.photoContainer.add(loadingEmoji);

    const imgKey = `quiz_${this.topicFile}_${this.currentIndex}_${Date.now()}`;
    this.load.image(imgKey, imgUrl);
    this.load.once('complete', () => {
      if (this.photoImage) {
        this.photoImage.destroy();
      }
      loadingEmoji.destroy();
      this.photoImage = this.add.image(0, 0, imgKey);
      const tex = this.photoImage.texture.getSourceImage();
      const scale = Math.min(photoW / tex.width, photoH / tex.height);
      this.photoImage.setScale(scale);
      this.photoContainer.add(this.photoImage);
    });
    this.load.once('loaderror', () => {
      loadingEmoji.setText('❌');
    });
    this.load.start();

    // Choices
    const choices = this.generateChoices(this.currentIndex);

    this.answerButtons.forEach(b => b.destroy());
    this.answerButtons = [];

    // Buttons — position from bottom up, above power-ups
    const btnW = width - pad * 2;
    const btnH = 50;
    const btnGap = 10;
    const powerUpZone = 76;
    const totalBtnH = choices.length * btnH + (choices.length - 1) * btnGap;
    const startY = height - powerUpZone - totalBtnH - 10;
    const btnColors = [JUNGLE_GREEN, SKY_BLUE, TROPICAL_ORANGE];

    choices.forEach((choice, i) => {
      const cy = startY + i * (btnH + btnGap);
      const container = this.add.container(width / 2, cy);
      container.setData('answer', choice);

      const bg = this.add.rectangle(0, 0, btnW, btnH, btnColors[i % 3], 0.85)
        .setOrigin(0.5).setStrokeStyle(2, 0xFFFFFF, 0.3)
        .setInteractive({ useHandCursor: true });

      const text = this.add.text(0, 0, choice, {
        fontSize: '17px', fontFamily: 'Arial, sans-serif',
        color: hexStr(WHITE), fontStyle: 'bold',
        wordWrap: { width: btnW - 24 },
      }).setOrigin(0.5);

      container.add([bg, text]);
      this.answerButtons.push(container);

      bg.on('pointerdown', () => this.handleAnswer(choice, i));
    });

    // Start timer
    this.timerLeft = this.timerMax;
    this.timerRunning = true;
    this.timerStartTime = Date.now();
  }

  private generateChoices(index: number): string[] {
    const correct = this.questions[index].answer;
    const others = this.questions
      .filter((_, i) => i !== index)
      .map(q => q.answer);
    const wrong = shuffle(others).slice(0, 2);
    return shuffle([correct, ...wrong]);
  }

  private handleAnswer(answer: string, buttonIndex: number): void {
    if (this.answered) return;
    this.answered = true;
    this.timerRunning = false;

    const correct = this.questions[this.currentIndex].answer;
    const isCorrect = answer === correct;
    const elapsed = (Date.now() - this.timerStartTime) / 1000;

    if (isCorrect) {
      this.soundManager.playCorrect();
      this.streak++;
      this.totalCorrect++;
      gameState.recordCorrect();

      if (elapsed < 2) gameState.recordFastAnswer();

      const xp = calculateXP(this.difficulty, true, elapsed, this.streak);
      this.totalXP += xp;
      gameState.addXP(xp);

      const btn = this.answerButtons[buttonIndex];
      (btn.getAt(0) as Phaser.GameObjects.Rectangle).setFillStyle(SUCCESS_GREEN);

      this.showXPFeedback(`+${xp} XP`);
    } else {
      this.soundManager.playWrong();
      this.streak = 0;
      this.lives--;
      gameState.loseLife();
      gameState.recordWrong();

      const btn = this.answerButtons[buttonIndex];
      (btn.getAt(0) as Phaser.GameObjects.Rectangle).setFillStyle(ERROR_RED);
      this.tweens.add({
        targets: btn,
        x: btn.x + 8,
        duration: 50,
        yoyo: true,
        repeat: 3,
      });

      for (const b of this.answerButtons) {
        if (b.getData('answer') === correct) {
          (b.getAt(0) as Phaser.GameObjects.Rectangle).setFillStyle(SUCCESS_GREEN);
        }
      }
    }

    gameState.updateStreak(this.streak);

    this.answerButtons.forEach(b => {
      (b.getAt(0) as Phaser.GameObjects.Rectangle).disableInteractive();
    });

    this.time.delayedCall(1500, () => {
      if (this.lives <= 0 || this.currentIndex >= this.questions.length - 1) {
        this.finishQuiz();
      } else {
        this.currentIndex++;
        this.showQuestion();
      }
    });
  }

  private onTimeUp(): void {
    if (this.answered) return;
    this.answered = true;
    this.timerRunning = false;

    this.soundManager.playWrong();
    this.streak = 0;
    this.lives--;
    gameState.loseLife();
    gameState.recordWrong();

    const correct = this.questions[this.currentIndex].answer;
    for (const b of this.answerButtons) {
      if (b.getData('answer') === correct) {
        (b.getAt(0) as Phaser.GameObjects.Rectangle).setFillStyle(SUCCESS_GREEN);
      }
      (b.getAt(0) as Phaser.GameObjects.Rectangle).disableInteractive();
    }

    this.time.delayedCall(1500, () => {
      if (this.lives <= 0 || this.currentIndex >= this.questions.length - 1) {
        this.finishQuiz();
      } else {
        this.currentIndex++;
        this.showQuestion();
      }
    });
  }

  private showXPFeedback(text: string): void {
    this.xpFeedback.setText(text);
    this.xpFeedback.setAlpha(1);
    this.xpFeedback.setY(this.photoContainer.y - 20);
    this.tweens.add({
      targets: this.xpFeedback,
      y: this.photoContainer.y - 50,
      alpha: 0,
      duration: 1200,
      ease: 'Sine.easeOut',
    });
  }

  private finishQuiz(): void {
    const questionsAnswered = Math.min(this.currentIndex + 1, this.questions.length);
    const stars = calculateStars(this.totalCorrect, questionsAnswered);
    const coins = calculateCoins(this.totalCorrect, stars);
    const perfectBonus = calculatePerfectBonus(stars);

    this.totalXP += perfectBonus;
    gameState.addXP(perfectBonus);
    gameState.addCoins(coins);
    gameState.completeQuiz(this.topicFile, this.difficulty, stars);
    gameState.updateDailyStreak();

    const newAchievements = gameState.checkAchievements(this.streak, this.difficulty, stars);

    gameState.save();

    this.scene.start('Results', {
      topicFile: this.topicFile,
      topicName: this.topicName,
      difficulty: this.difficulty,
      correct: this.totalCorrect,
      total: questionsAnswered,
      stars,
      xpEarned: this.totalXP,
      coinsEarned: coins,
      newAchievements,
    });
  }

  update(): void {
    if (!this.uiReady || !this.timerRunning || !this.timerBar || !this.timerText) return;

    const dt = this.game.loop.delta / 1000;
    this.timerLeft -= dt;

    if (this.timerLeft <= 0) {
      this.timerLeft = 0;
      this.timerRunning = false;
      this.onTimeUp();
    }

    const progress = this.timerLeft / this.timerMax;
    const pad = 16;
    const barW = (this.scale.width - pad * 2) * Math.max(0, Math.min(1, progress));
    this.timerBar.setSize(barW, 10);

    let color = SUCCESS_GREEN;
    if (progress < 0.3) color = ERROR_RED;
    else if (progress < 0.6) color = GOLDEN;
    this.timerBar.setFillStyle(color);

    this.timerText.setText(`${Math.ceil(this.timerLeft)}s`);

    if (this.timerLeft <= 3 && this.timerLeft > 0) {
      const pulse = 1 + Math.sin(Date.now() / 100) * 0.05;
      this.timerBar.setScale(1, pulse);
    }
  }
}
