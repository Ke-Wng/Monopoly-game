/**
 * 骰子面板组件
 * 负责显示骰子、掷骰子按钮、当前点数 - 卡通风格增强版
 */

export class DicePanel {
  constructor(gameManager) {
    this.gameManager = gameManager;
    this.element = null;
    this.rollBtn = null;
    this.currentDice = null;
    this.hasRolled = false;
    this.lastResult = null;

    // 骰子点数对应的 Unicode 骰子字符
    this.DICE_FACES = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

    // 监听回合切换，重置掷骰状态
    this.gameManager.game.on('turnChange', () => {
      this.hasRolled = false;
      this.lastResult = null;
      if (this.currentDice) {
        this.currentDice.innerHTML = '🎲';
      }
      this.update();
    });
  }

  render() {
    const panel = document.createElement('div');
    panel.className = 'dice-panel';

    // 面板标题
    const title = document.createElement('div');
    title.className = 'player-panel-title';
    title.innerHTML = '<i class="ph ph-cube"></i> 骰子';
    title.style.marginBottom = '4px';
    panel.appendChild(title);

    // 骰子显示
    const diceContainer = document.createElement('div');
    diceContainer.className = 'dice-container';
    this.currentDice = document.createElement('div');
    this.currentDice.className = 'dice';
    this.currentDice.innerHTML = '🎲';
    diceContainer.appendChild(this.currentDice);

    // 结果显示
    const resultDiv = document.createElement('div');
    resultDiv.className = 'dice-result';
    resultDiv.id = 'dice-result';

    // 掷骰子按钮
    this.rollBtn = document.createElement('button');
    this.rollBtn.className = 'roll-button';
    this.rollBtn.innerHTML = '<i class="ph ph-cube"></i> 掷骰子';
    this.rollBtn.addEventListener('click', () => {
      this.rollDice();
    });

    panel.appendChild(diceContainer);
    panel.appendChild(resultDiv);
    panel.appendChild(this.rollBtn);

    this.element = panel;
    this.update();
    return panel;
  }

  rollDice() {
    const game = this.gameManager.game;
    if (game.status !== 'playing') return;
    if (this.hasRolled) return;

    // 提前设置 hasRolled，防止 GameManager.rollDice() 内部
    // 触发 onUpdate() → ActionPanel 重绘期间的重入点击
    this.hasRolled = true;

    const result = this.gameManager.rollDice();
    if (result) {
      this.lastResult = result;
      if (result.skipMove) {
        this.update();
        return;
      }
      // 播放3D骰子滚动动画
      this.animateDiceRoll(result.total);
      this.update();
    } else {
      // 回滚（正常情况下不会走到这里）
      this.hasRolled = false;
    }
  }

  animateDiceRoll(finalValue) {
    if (!this.currentDice) return;

    const dice = this.currentDice;
    dice.classList.add('rolling');

    // 快速切换骰子面
    let rollCount = 0;
    const maxRolls = 8;
    const interval = setInterval(() => {
      rollCount++;
      const randomFace = Math.floor(Math.random() * 6) + 1;
      dice.innerHTML = this.DICE_FACES[randomFace];

      if (rollCount >= maxRolls) {
        clearInterval(interval);
        dice.classList.remove('rolling');
        dice.innerHTML = this.DICE_FACES[finalValue] || finalValue;
      }
    }, 80);
  }

  update() {
    const game = this.gameManager.game;
    const player = this.gameManager.getCurrentPlayer();
    const diceResult = this.element?.querySelector('.dice-result') || document.getElementById('dice-result');

    if (diceResult) {
      if (this.lastResult?.skipMove) {
        diceResult.innerHTML = '<i class="ph ph-lock-key"></i> 狱中等待';
      } else if (this.lastResult) {
        const isDouble = this.lastResult.isDouble;
        diceResult.innerHTML = `点数: <strong>${this.lastResult.total}</strong>${isDouble ? ' <span class="dice-double">🎲 双骰!</span>' : ''}`;
      } else {
        diceResult.textContent = '';
      }
    }

    if (this.rollBtn) {
      if (game.status !== 'playing') {
        this.rollBtn.innerHTML = '<i class="ph ph-cube"></i> 掷骰子';
        this.rollBtn.disabled = true;
      } else if (player?.isInJail) {
        this.rollBtn.innerHTML = '<i class="ph ph-lock-key"></i> 掷骰子';
        this.rollBtn.disabled = this.hasRolled;
      } else if (this.hasRolled) {
        this.rollBtn.innerHTML = '<i class="ph ph-check"></i> 已掷骰';
        this.rollBtn.disabled = true;
      } else {
        this.rollBtn.innerHTML = '<i class="ph ph-cube"></i> 掷骰子';
        this.rollBtn.disabled = false;
      }
    }
  }
}
