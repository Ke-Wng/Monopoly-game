/**
 * 骰子面板组件
 * 负责显示骰子、掷骰子按钮、当前点数
 * 掷骰后按钮自动变为"结束回合"
 */

import { Modal } from './Modal.js';

export class DicePanel {
  constructor(gameManager, onEndTurn) {
    this.gameManager = gameManager;
    this.onEndTurn = onEndTurn;
    this.element = null;
    this.rollBtn = null;
    this.extraActions = null;
    this.currentDice = null;
    this.hasRolled = false;
    this.lastResult = null;
    this.buildModal = new Modal();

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

    // 额外操作区（监狱、建造等）
    this.extraActions = document.createElement('div');
    this.extraActions.className = 'dice-extra-actions';
    this.extraActions.id = 'dice-extra-actions';

    // 掷骰子 / 结束回合按钮
    this.rollBtn = document.createElement('button');
    this.rollBtn.className = 'roll-button';
    this.rollBtn.innerHTML = '<i class="ph ph-cube"></i> 掷骰子';
    this.rollBtn.addEventListener('click', () => {
      this.handleMainButton();
    });

    panel.appendChild(diceContainer);
    panel.appendChild(resultDiv);
    panel.appendChild(this.extraActions);
    panel.appendChild(this.rollBtn);

    this.element = panel;
    this.update();
    return panel;
  }

  handleMainButton() {
    const game = this.gameManager.game;
    const player = this.gameManager.getCurrentPlayer();
    if (game.status !== 'playing') return;

    // 额外掷骰子（赌场/彩票站）
    if (this.gameManager.pendingAction?.type === 'extraRoll') {
      this.doExtraRoll();
      return;
    }

    if (player?.isBankrupt || this.hasRolled) {
      // 破产或已掷骰 → 结束回合
      this.onEndTurn();
    } else {
      // 未掷骰 → 掷骰子
      this.rollDice();
    }
  }

  rollDice() {
    const game = this.gameManager.game;
    if (game.status !== 'playing') return;
    if (this.hasRolled) return;

    this.hasRolled = true;

    const result = this.gameManager.rollDice();
    if (result) {
      this.lastResult = result;
      if (!result.skipMove) {
        this.animateDiceRoll(result.total);
      }
      this.update();
    } else {
      this.hasRolled = false;
    }
  }

  /**
   * 额外掷骰子（赌场/彩票站）- 掷1个骰子
   */
  doExtraRoll() {
    if (this.gameManager.pendingAction?.type !== 'extraRoll') return;
    this.rollBtn.disabled = true;
    const diceValue = Math.floor(Math.random() * 6) + 1;
    this.animateDiceRoll(diceValue);
    this.hasRolled = true;
    this.gameManager.completeExtraRoll(diceValue);
    // update() will be called by GameManager.completeExtraRoll → onUpdate()
  }

  animateDiceRoll(finalValue) {
    if (!this.currentDice) return;

    const dice = this.currentDice;
    dice.classList.add('rolling');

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

    // 更新结果显示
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

    // 更新额外操作区
    this.updateExtraActions(player);

    // 更新主按钮
    if (this.rollBtn) {
      if (game.status !== 'playing') {
        this.rollBtn.innerHTML = '<i class="ph ph-cube"></i> 掷骰子';
        this.rollBtn.disabled = true;
        this.rollBtn.className = 'roll-button';
      } else if (player?.isBankrupt) {
        this.rollBtn.innerHTML = '<i class="ph ph-skip-forward"></i> 结束回合';
        this.rollBtn.disabled = false;
        this.rollBtn.className = 'roll-button end-turn';
      } else if (this.gameManager.pendingAction?.type === 'extraRoll') {
        // 额外掷骰（赌场/彩票站）
        this.rollBtn.innerHTML = '🎲 再投一次';
        this.rollBtn.disabled = false;
        this.rollBtn.className = 'roll-button extra-roll';
      } else if (this.hasRolled) {
        this.rollBtn.innerHTML = '<i class="ph ph-arrow-right"></i> 结束回合';
        this.rollBtn.disabled = false;
        this.rollBtn.className = 'roll-button end-turn';
      } else {
        this.rollBtn.innerHTML = '<i class="ph ph-cube"></i> 掷骰子';
        this.rollBtn.disabled = false;
        this.rollBtn.className = 'roll-button';
      }
    }
  }

  /**
   * 更新额外操作区（监狱、建造等）
   */
  updateExtraActions(player) {
    const container = this.element?.querySelector('.dice-extra-actions') || document.getElementById('dice-extra-actions');
    if (!container) return;

    container.innerHTML = '';

    if (!player || player.isBankrupt) return;

    // 监狱操作
    if (player.isInJail) {
      if (player.hasGetOutOfJailCard) {
        const useCardBtn = document.createElement('button');
        useCardBtn.className = 'action-button-small success';
        useCardBtn.innerHTML = '🔑 出狱卡';
        useCardBtn.addEventListener('click', () => {
          player.useGetOutOfJailCard();
          this.gameManager.addLog(`${player.name} 使用了出狱卡`, 'system');
          this.update();
        });
        container.appendChild(useCardBtn);
      }

      if (player.money >= 50) {
        const payBailBtn = document.createElement('button');
        payBailBtn.className = 'action-button-small warning';
        payBailBtn.innerHTML = '💰 ¥50 出狱';
        payBailBtn.addEventListener('click', () => {
          player.payBail();
          this.gameManager.addLog(`${player.name} 支付了50元罚金出狱`, 'money');
          this.update();
        });
        container.appendChild(payBailBtn);
      }
      return;
    }

    // 建造操作（有垄断且有可建造地产时）
    const buildable = this.getBuildableProperties(player);
    if (buildable.length > 0) {
      buildable.forEach(build => {
        const buildBtn = document.createElement('button');
        buildBtn.className = 'action-button-small success';
        buildBtn.innerHTML = build.label;
        buildBtn.addEventListener('click', () => {
          this.gameManager.buildHouse(build.propId);
          this.update();
        });
        container.appendChild(buildBtn);
      });
    }
  }

  /**
   * 获取可建造的地产列表
   */
  getBuildableProperties(player) {
    const results = [];
    const processed = new Set();
    player.properties.forEach(p => {
      if (processed.has(p.color)) return;
      if (player.hasMonopoly(p.color)) {
        processed.add(p.color);
        player.properties
          .filter(prop => prop.color === p.color && !prop.isMortgaged)
          .forEach(prop => {
            const buildAction = this.gameManager.getBuildAction(prop.id);
            if (buildAction) {
              results.push({
                propId: prop.id,
                label: `${buildAction.type === 'hotel' ? '🏨' : '🏠'} ${prop.name} ${buildAction.label}`,
              });
            }
          });
      }
    });
    return results;
  }

  /**
   * 销毁组件
   */
  destroy() {
    this.element = null;
  }
}
