/**
 * 游戏设置组件
 * 选择玩家数量，开始游戏 - 卡通风格增强版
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

    // 骰子装饰
    const decorations = ['🎲', '🎲', '🎯', '🎮'];
    decorations.forEach((emoji, i) => {
      const deco = document.createElement('div');
      deco.className = 'setup-dice-decoration';
      deco.textContent = emoji;
      deco.style.animationDelay = `${i * 0.5}s`;
      container.appendChild(deco);
    });

    // 标题
    const title = document.createElement('h1');
    title.className = 'setup-title';
    title.innerHTML = '<i class="ph ph-crown" style="margin-right:8px;"></i>大富翁';
    container.appendChild(title);

    const subtitle = document.createElement('p');
    subtitle.className = 'setup-subtitle';
    subtitle.innerHTML = '🎮 经典棋盘游戏，欢乐无限！';
    container.appendChild(subtitle);

    // 设置区域
    const section = document.createElement('div');
    section.className = 'setup-section';

    // 玩家数量选择
    const label = document.createElement('div');
    label.className = 'setup-label';
    label.innerHTML = '<i class="ph ph-users-three"></i> 选择玩家人数';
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
      btn.title = `${i} 人游戏`;
      btn.addEventListener('click', () => this.selectCount(i));
      buttonsContainer.appendChild(btn);
    }
    section.appendChild(buttonsContainer);

    // 开始按钮
    const startBtn = document.createElement('button');
    startBtn.className = 'start-button';
    startBtn.innerHTML = '<i class="ph ph-play-circle" style="font-size:1.2em;"></i> 开始游戏';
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
      <p><i class="ph ph-users"></i> 支持 ${PLAYER_CONFIG.MIN_PLAYERS}-${PLAYER_CONFIG.MAX_PLAYERS} 人本地对战</p>
      <p><i class="ph ph-house-line"></i> 购买地产、建造房屋，成为最后的赢家！</p>
      <p><i class="ph ph-star"></i> 祝你游戏愉快！</p>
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
