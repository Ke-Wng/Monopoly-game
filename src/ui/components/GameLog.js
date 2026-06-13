/**
 * 游戏日志组件
 * 显示游戏事件日志 - 卡通风格增强版
 */

export class GameLog {
  constructor(gameManager) {
    this.gameManager = gameManager;
    this.element = null;
  }

  /**
   * 渲染游戏日志
   * @returns {HTMLElement} 日志元素
   */
  render() {
    const container = document.createElement('div');
    container.className = 'game-log';

    const title = document.createElement('div');
    title.className = 'game-log-title';
    title.innerHTML = '<i class="ph ph-scroll"></i> 游戏日志';
    container.appendChild(title);

    const list = document.createElement('div');
    list.className = 'game-log-list';
    list.id = 'game-log-list';
    container.appendChild(list);

    this.element = container;
    this.update();
    return container;
  }

  /**
   * 更新日志列表
   */
  update() {
    const list = this.element?.querySelector('.game-log-list') || document.getElementById('game-log-list');
    if (!list) return;

    const logs = this.gameManager.getLogs();

    // 只更新新增的日志
    const currentCount = list.children.length;
    const newLogs = logs.slice(currentCount);

    newLogs.forEach(log => {
      const entry = document.createElement('div');
      entry.className = `log-entry ${log.type}`;
      entry.innerHTML = `<span class="log-icon">${this.getLogIcon(log.type)}</span><span class="log-text">${log.message}</span>`;
      entry.style.animation = 'fadeSlideUp 0.3s ease';
      list.appendChild(entry);
    });

    // 自动滚动到底部
    if (newLogs.length > 0) {
      list.scrollTop = list.scrollHeight;
    }
  }

  /**
   * 获取日志类型对应的图标（使用 Emoji，尺寸更稳定）
   */
  getLogIcon(type) {
    const icons = {
      dice: '🎲',
      move: '👣',
      money: '💰',
      rent: '💸',
      buy: '🏠',
      card: '🃏',
      system: 'ℹ️',
    };
    return icons[type] || '•';
  }

  /**
   * 销毁组件
   */
  destroy() {
    this.element = null;
  }
}
