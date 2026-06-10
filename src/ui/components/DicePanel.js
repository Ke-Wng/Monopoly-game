/**
 * 骰子面板组件
 * 负责显示骰子、掷骰子按钮、当前点数
 */

export class DicePanel {
  constructor(gameManager) {
    this.gameManager = gameManager;
    this.element = null;
    this.rollBtn = null;
    this.currentDice = null;
    this.hasRolled = false;
    this.lastResult = null;

    // 监听回合切换，重置掷骰状态
    this.gameManager.game.on('turnChange', () => {
      this.hasRolled = false;
      this.lastResult = null;
      if (this.currentDice) {
        this.currentDice.textContent = '🎲';
      }
      this.update();
    });
  }

  render() {
    const panel = document.createElement('div');
    panel.className = 'dice-panel';

    // 骰子显示
    const diceContainer = document.createElement('div');
    diceContainer.className = 'dice-container';
    this.currentDice = document.createElement('div');
    this.currentDice.className = 'dice';
    this.currentDice.textContent = '🎲';
    diceContainer.appendChild(this.currentDice);

    // 结果显示
    const resultDiv = document.createElement('div');
    resultDiv.className = 'dice-result';
    resultDiv.id = 'dice-result';

    // 掷骰子按钮
    this.rollBtn = document.createElement('button');
    this.rollBtn.className = 'roll-button';
    this.rollBtn.textContent = '掷骰子';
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

    const result = this.gameManager.rollDice();
    if (result) {
      this.hasRolled = true;
      this.lastResult = result;
      if (result.skipMove) {
        this.update();
        return;
      }
      // 播放动画
      this.currentDice.classList.add('rolling');
      this.currentDice.textContent = '🎲';
      setTimeout(() => {
        this.currentDice.classList.remove('rolling');
        this.currentDice.textContent = result.results[0];
      }, 500);
      this.update();
    }
  }

  update() {
    const game = this.gameManager.game;
    const player = this.gameManager.getCurrentPlayer();
    const diceResult = this.element?.querySelector('.dice-result') || document.getElementById('dice-result');

    if (diceResult) {
      if (this.lastResult?.skipMove) {
        diceResult.textContent = '狱中等待';
      } else if (this.lastResult) {
        diceResult.textContent = `点数: ${this.lastResult.total}`;
      } else {
        diceResult.textContent = '';
      }
    }

    if (this.rollBtn) {
      if (game.status !== 'playing') {
        this.rollBtn.textContent = '掷骰子';
        this.rollBtn.disabled = true;
      } else if (player.isInJail) {
        this.rollBtn.textContent = '掷骰子（狱中）';
        this.rollBtn.disabled = this.hasRolled;
      } else if (this.hasRolled) {
        this.rollBtn.disabled = true;
      } else {
        this.rollBtn.textContent = '掷骰子';
        this.rollBtn.disabled = false;
      }
    }
  }
}
