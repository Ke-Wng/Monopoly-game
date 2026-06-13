/**
 * 游戏结束组件 - 卡通风格增强版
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

    // 彩带装饰
    this.createConfetti(container);

    // 标题
    const title = document.createElement('h1');
    title.className = 'setup-title';
    title.innerHTML = '🏆 游戏结束';
    container.appendChild(title);

    // 获胜者信息
    const section = document.createElement('div');
    section.className = 'setup-section';
    section.style.textAlign = 'center';
    section.style.maxWidth = '450px';

    if (this.winner) {
      // 奖杯图标
      const trophy = document.createElement('div');
      trophy.style.fontSize = '64px';
      trophy.style.marginBottom = '8px';
      trophy.style.animation = 'trophyBounce 1s ease-in-out infinite';
      trophy.textContent = '🏆';
      section.appendChild(trophy);

      const winnerLabel = document.createElement('p');
      winnerLabel.style.fontSize = '16px';
      winnerLabel.style.color = 'var(--text-secondary)';
      winnerLabel.style.marginBottom = '8px';
      winnerLabel.innerHTML = '<i class="ph ph-crown"></i> 获胜者';
      section.appendChild(winnerLabel);

      const winnerName = document.createElement('div');
      winnerName.style.fontSize = '42px';
      winnerName.style.fontWeight = '900';
      winnerName.style.color = this.winner.color;
      winnerName.style.marginBottom = '8px';
      winnerName.style.fontFamily = 'var(--font-display)';
      winnerName.style.textShadow = '2px 2px 0 rgba(0,0,0,0.1)';
      winnerName.textContent = this.winner.name;
      section.appendChild(winnerName);

      const winnerPiece = document.createElement('div');
      winnerPiece.style.fontSize = '32px';
      winnerPiece.style.marginBottom = '16px';
      winnerPiece.textContent = this.winner.piece || '👤';
      section.appendChild(winnerPiece);

      const winnerMoney = document.createElement('div');
      winnerMoney.style.fontSize = '22px';
      winnerMoney.style.color = 'var(--color-success)';
      winnerMoney.style.marginBottom = '24px';
      winnerMoney.style.fontWeight = '700';
      winnerMoney.innerHTML = `💰 总资产: ¥${this.winner.getTotalAssets()}`;
      section.appendChild(winnerMoney);

      // 获胜者统计
      const stats = document.createElement('div');
      stats.style.display = 'flex';
      stats.style.justifyContent = 'center';
      stats.style.gap = '20px';
      stats.style.marginBottom = '24px';
      stats.style.fontSize = '14px';
      stats.style.color = 'var(--text-secondary)';
      stats.innerHTML = `
        <div><i class="ph ph-house-line"></i> ${this.winner.properties.length} 处地产</div>
        <div><i class="ph ph-coin-vertical"></i> ¥${this.winner.money} 现金</div>
      `;
      section.appendChild(stats);
    } else {
      const noWinner = document.createElement('div');
      noWinner.style.fontSize = '48px';
      noWinner.style.marginBottom = '16px';
      noWinner.textContent = '🤝';
      section.appendChild(noWinner);

      const noWinnerText = document.createElement('p');
      noWinnerText.style.fontSize = '20px';
      noWinnerText.style.color = 'var(--text-secondary)';
      noWinnerText.style.marginBottom = '24px';
      noWinnerText.textContent = '平局！势均力敌！';
      section.appendChild(noWinnerText);
    }

    // 再来一局按钮
    const restartBtn = document.createElement('button');
    restartBtn.className = 'start-button';
    restartBtn.innerHTML = '<i class="ph ph-arrow-counter-clockwise" style="font-size:1.2em;margin-right:4px;"></i> 再来一局';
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
   * 创建彩带效果
   */
  createConfetti(container) {
    const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6', '#e67e22'];
    for (let i = 0; i < 20; i++) {
      const confetti = document.createElement('div');
      confetti.style.position = 'fixed';
      confetti.style.left = Math.random() * 100 + '%';
      confetti.style.top = '-10px';
      confetti.style.width = '8px';
      confetti.style.height = '8px';
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      confetti.style.animation = `confettiFall ${2 + Math.random() * 3}s linear ${Math.random() * 2}s infinite`;
      confetti.style.zIndex = '0';
      confetti.style.pointerEvents = 'none';
      container.appendChild(confetti);
    }
  }

  /**
   * 销毁组件
   */
  destroy() {
    this.element = null;
  }
}
