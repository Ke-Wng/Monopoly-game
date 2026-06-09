/**
 * 游戏设置组件
 * 选择玩家数量，开始游戏
 */

import { PLAYER_CONFIG } from '../../config/gameConfig.js';

export class GameSetup {
  constructor(onStart) {
    this.onStart = onStart;
    this.selectedCount = PLAYER_CONFIG.DEFAULT_PLAYERS;
    this.element = null;
  }

  /**
   * 渲染设置页面
   * @returns {HTMLElement} 设置页面元素
   */
  render() {
    const container = document.createElement('div');
    container.className = 'game-setup';

    // 标题
    const title = document.createElement('h1');
    title.className = 'setup-title';
    title.textContent = '大富翁';
    container.appendChild(title);

    const subtitle = document.createElement('p');
    subtitle.className = 'setup-subtitle';
    subtitle.textContent = '经典棋盘游戏';
    container.appendChild(subtitle);

    // 设置区域
    const section = document.createElement('div');
    section.className = 'setup-section';

    // 玩家数量选择
    const label = document.createElement('div');
    label.className = 'setup-label';
    label.textContent = '选择玩家人数';
    section.appendChild(label);

    const buttonsContainer = document.createElement('div');
    buttonsContainer.className = 'player-count-buttons';

    for (let i = PLAYER_CONFIG.MIN_PLAYERS; i <= PLAYER_CONFIG.MAX_PLAYERS; i++) {
      const btn = document.createElement('button');
      btn.className = 'player-count-btn';
      if (i === this.selectedCount) {
        btn.classList.add('selected');
      }
      btn.textContent = i;
      btn.addEventListener('click', () => this.selectCount(i));
      buttonsContainer.appendChild(btn);
    }
    section.appendChild(buttonsContainer);

    // 开始按钮
    const startBtn = document.createElement('button');
    startBtn.className = 'start-button';
    startBtn.textContent = '开始游戏';
    startBtn.addEventListener('click', () => {
      if (this.onStart) {
        this.onStart(this.selectedCount);
      }
    });
    section.appendChild(startBtn);

    container.appendChild(section);

    // 游戏信息
    const info = document.createElement('div');
    info.className = 'setup-info';
    info.innerHTML = `
      <p>支持 ${PLAYER_CONFIG.MIN_PLAYERS}-${PLAYER_CONFIG.MAX_PLAYERS} 人本地对战</p>
      <p>购买地产、建造房屋，成为最后的赢家！</p>
    `;
    container.appendChild(info);

    this.element = container;
    return container;
  }

  /**
   * 选择玩家数量
   * @param {number} count - 玩家数量
   */
  selectCount(count) {
    this.selectedCount = count;

    // 更新按钮状态
    const buttons = this.element.querySelectorAll('.player-count-btn');
    buttons.forEach(btn => {
      btn.classList.toggle('selected', parseInt(btn.textContent) === count);
    });
  }

  /**
   * 销毁组件
   */
  destroy() {
    this.element = null;
  }
}
