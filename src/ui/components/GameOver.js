/**
 * 游戏结束组件
 */

export class GameOver {
  constructor(winner, onRestart) {
    this.winner = winner;
    this.onRestart = onRestart;
    this.element = null;
  }

  /**
   * 渲染游戏结束页面
   * @returns {HTMLElement} 游戏结束元素
   */
  render() {
    const container = document.createElement('div');
    container.className = 'game-setup';
    container.style.animation = 'fadeIn 0.5s ease';

    // 标题
    const title = document.createElement('h1');
    title.className = 'setup-title';
    title.textContent = '游戏结束';
    container.appendChild(title);

    // 获胜者信息
    const section = document.createElement('div');
    section.className = 'setup-section';
    section.style.textAlign = 'center';

    if (this.winner) {
      const winnerLabel = document.createElement('p');
      winnerLabel.style.fontSize = '18px';
      winnerLabel.style.color = 'var(--text-secondary)';
      winnerLabel.style.marginBottom = '16px';
      winnerLabel.textContent = '获胜者';
      section.appendChild(winnerLabel);

      const winnerName = document.createElement('div');
      winnerName.style.fontSize = '36px';
      winnerName.style.fontWeight = 'bold';
      winnerName.style.color = this.winner.color;
      winnerName.style.marginBottom = '8px';
      winnerName.textContent = this.winner.name;
      section.appendChild(winnerName);

      const winnerMoney = document.createElement('div');
      winnerMoney.style.fontSize = '20px';
      winnerMoney.style.color = 'var(--color-warning)';
      winnerMoney.style.marginBottom = '24px';
      winnerMoney.textContent = `总资产: ¥${this.winner.getTotalAssets()}`;
      section.appendChild(winnerMoney);
    } else {
      const noWinner = document.createElement('p');
      noWinner.style.fontSize = '18px';
      noWinner.style.color = 'var(--text-secondary)';
      noWinner.style.marginBottom = '24px';
      noWinner.textContent = '平局';
      section.appendChild(noWinner);
    }

    // 再来一局按钮
    const restartBtn = document.createElement('button');
    restartBtn.className = 'start-button';
    restartBtn.textContent = '再来一局';
    restartBtn.addEventListener('click', () => {
      if (this.onRestart) {
        this.onRestart();
      }
    });
    section.appendChild(restartBtn);

    container.appendChild(section);
    this.element = container;
    return container;
  }

  /**
   * 销毁组件
   */
  destroy() {
    this.element = null;
  }
}
