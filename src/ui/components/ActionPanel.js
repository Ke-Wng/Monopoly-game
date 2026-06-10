/**
 * 操作面板组件
 * 显示当前可用的操作按钮
 */

export class ActionPanel {
  constructor(gameManager, onAction) {
    this.gameManager = gameManager;
    this.onAction = onAction;
    this.element = null;
  }

  /**
   * 渲染操作面板
   * @returns {HTMLElement} 操作面板元素
   */
  render() {
    const container = document.createElement('div');
    container.className = 'action-panel';
    container.id = 'action-panel';

    const title = document.createElement('div');
    title.className = 'action-panel-title';
    title.textContent = '操作';
    container.appendChild(title);

    const buttons = document.createElement('div');
    buttons.className = 'action-buttons';
    buttons.id = 'action-buttons';
    container.appendChild(buttons);

    this.element = container;
    this.update();
    return container;
  }

  /**
   * 更新操作按钮
   */
  update() {
    const container = this.element?.querySelector('.action-buttons') || document.getElementById('action-buttons');
    if (!container) return;

    container.innerHTML = '';

    const game = this.gameManager.game;
    const player = this.gameManager.getCurrentPlayer();
    const pending = this.gameManager.pendingAction;

    // 游戏未开始或已结束
    if (game.status !== 'playing') {
      container.innerHTML = '<div style="color: var(--text-secondary); text-align: center;">游戏已结束</div>';
      return;
    }

    // 玩家破产
    if (player.isBankrupt) {
      container.innerHTML = '<div style="color: var(--text-secondary); text-align: center;">已破产</div>';
      const endTurnBtn = this.createButton('结束回合', 'primary', () => {
        this.gameManager.endTurn();
        this.onAction();
      });
      container.appendChild(endTurnBtn);
      return;
    }

    // 有待处理动作（购买/卡牌）
    if (pending) {
      if (pending.type === 'buy') {
        container.innerHTML = '<div style="color: var(--text-secondary); text-align: center;">请在弹窗中选择</div>';
      } else if (pending.type === 'card') {
        container.innerHTML = '<div style="color: var(--text-secondary); text-align: center;">请确认卡牌效果</div>';
      }
      return;
    }

    // 监狱状态
    if (player.isInJail) {
      this.addJailActions(container, player);
      return;
    }

    // 正常回合操作
    this.addNormalActions(container, player);
  }

  /**
   * 添加监狱操作按钮
   * @param {HTMLElement} container - 容器
   * @param {object} player - 当前玩家
   */
  addJailActions(container, player) {
    // 使用出狱卡
    if (player.hasGetOutOfJailCard) {
      const useCardBtn = this.createButton('使用出狱卡', 'success', () => {
        player.useGetOutOfJailCard();
        this.gameManager.addLog(`${player.name} 使用了出狱卡`, 'system');
        this.onAction();
      });
      container.appendChild(useCardBtn);
    }

    // 支付罚金
    if (player.money >= 50) {
      const payBailBtn = this.createButton('支付罚金 (¥50)', 'warning', () => {
        player.payBail();
        this.gameManager.addLog(`${player.name} 支付了50元罚金出狱`, 'money');
        this.onAction();
      });
      container.appendChild(payBailBtn);
    }

    // 跳过
    const skipBtn = this.createButton('跳过回合', 'danger', () => {
      this.gameManager.endTurn();
      this.onAction();
    });
    container.appendChild(skipBtn);
  }

  /**
   * 添加正常回合操作按钮
   * @param {HTMLElement} container - 容器
   * @param {object} player - 当前玩家
   */
  addNormalActions(container, player) {
    if (!this.gameManager.hasRolledThisTurn) {
      container.innerHTML = '<div style="color: var(--text-secondary); text-align: center;">请先掷骰子</div>';
      return;
    }

    // 建造房屋按钮（如果有垄断）
    const monopolyColors = this.getMonopolyColors(player);
    if (monopolyColors.length > 0) {
      monopolyColors.forEach(color => {
        const properties = player.properties.filter(p => p.color === color);
        properties.forEach(prop => {
          const buildAction = this.gameManager.getBuildAction(prop.id);
          if (buildAction) {
            const buildBtn = this.createButton(
              buildAction.label,
              'success',
              () => {
                this.gameManager.buildHouse(prop.id);
                this.onAction();
              }
            );
            container.appendChild(buildBtn);
          }
        });
      });
    }

    // 结束回合按钮
    const endTurnBtn = this.createButton('结束回合', 'primary', () => {
      this.gameManager.endTurn();
      this.onAction();
    });
    container.appendChild(endTurnBtn);
  }

  /**
   * 获取玩家垄断的颜色组
   * @param {object} player - 玩家
   * @returns {Array} 颜色列表
   */
  getMonopolyColors(player) {
    const colors = new Set();
    player.properties.forEach(p => {
      if (player.hasMonopoly(p.color)) {
        colors.add(p.color);
      }
    });
    return [...colors];
  }

  /**
   * 创建按钮
   * @param {string} text - 按钮文本
   * @param {string} className - 样式类名
   * @param {function} onClick - 点击回调
   * @returns {HTMLElement} 按钮元素
   */
  createButton(text, className, onClick) {
    const btn = document.createElement('button');
    btn.className = `action-button ${className}`;
    btn.textContent = text;
    btn.addEventListener('click', onClick);
    return btn;
  }

  /**
   * 销毁组件
   */
  destroy() {
    this.element = null;
  }
}
