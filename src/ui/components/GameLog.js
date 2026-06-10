/**
 * 游戏日志组件
 * 显示游戏事件日志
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
    title.textContent = '游戏日志';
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
      entry.textContent = log.message;
      list.appendChild(entry);
    });

    // 自动滚动到底部
    list.scrollTop = list.scrollHeight;
  }

  /**
   * 销毁组件
   */
  destroy() {
    this.element = null;
  }
}
