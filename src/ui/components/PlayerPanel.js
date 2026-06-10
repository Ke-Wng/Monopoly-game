/**
 * 玩家面板组件
 * 显示所有玩家的信息
 */

export class PlayerPanel {
  constructor(gameManager) {
    this.gameManager = gameManager;
    this.element = null;
  }

  /**
   * 渲染玩家面板
   * @returns {HTMLElement} 玩家面板元素
   */
  render() {
    const container = document.createElement('div');
    container.className = 'player-panel';
    container.id = 'player-panel';

    const title = document.createElement('div');
    title.className = 'player-panel-title';
    title.textContent = '玩家信息';
    container.appendChild(title);

    const list = document.createElement('div');
    list.className = 'player-list';
    list.id = 'player-list';

    container.appendChild(list);
    this.element = container;
    this.update();
    return container;
  }

  /**
   * 更新玩家列表
   */
  update() {
    const list = this.element?.querySelector('.player-list') || document.getElementById('player-list');
    if (!list) return;

    list.innerHTML = '';

    const players = this.gameManager.getPlayers();
    const currentPlayer = this.gameManager.getCurrentPlayer();

    players.forEach(player => {
      const card = document.createElement('div');
      card.className = 'player-card';

      if (player.id === currentPlayer.id) {
        card.classList.add('current');
      }
      if (player.isBankrupt) {
        card.classList.add('bankrupt');
      }

      // 颜色标记
      const colorDot = document.createElement('div');
      colorDot.className = 'player-color';
      colorDot.style.backgroundColor = player.color;
      card.appendChild(colorDot);

      // 玩家信息
      const info = document.createElement('div');
      info.className = 'player-info';

      const name = document.createElement('div');
      name.className = 'player-name';
      name.textContent = player.name + (player.isBankrupt ? ' (破产)' : '');
      info.appendChild(name);

      const money = document.createElement('div');
      money.className = 'player-money';
      money.textContent = `¥${player.money}`;
      info.appendChild(money);

      const stats = document.createElement('div');
      stats.className = 'player-stats';
      stats.textContent = `地产: ${player.properties.length} | 位置: ${player.position + 1}`;
      info.appendChild(stats);

      card.appendChild(info);
      list.appendChild(card);
    });
  }

  /**
   * 销毁组件
   */
  destroy() {
    this.element = null;
  }
}
