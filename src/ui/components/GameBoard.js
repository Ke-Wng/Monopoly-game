/**
 * 游戏主界面组件
 * 负责管理棋盘、玩家信息、骰子、操作按钮的整体布局
 * 横屏布局：棋盘横向铺满屏幕，信息面板放在棋盘中心区域
 */

import { Board } from './Board.js';
import { PlayerPanel } from './PlayerPanel.js';
import { DicePanel } from './DicePanel.js';
import { ActionPanel } from './ActionPanel.js';
import { GameLog } from './GameLog.js';
import { Modal } from './Modal.js';

export class GameBoard {
  constructor(gameManager, onGameOver = null) {
    this.gameManager = gameManager;
    this.onGameOver = onGameOver;
    this.element = null;

    // 子组件
    this.board = new Board(gameManager);
    this.playerPanel = new PlayerPanel(gameManager);
    this.dicePanel = new DicePanel(gameManager);
    this.actionPanel = new ActionPanel(gameManager, () => this.update());
    this.gameLog = new GameLog(gameManager);
    this.cardModal = new Modal();

    // 绑定事件
    this.bindEvents();
  }

  bindEvents() {
    const game = this.gameManager.game;

    game.on('diceRoll', (data) => {
      this.onDiceRolled(data);
    });

    game.on('canBuy', (data) => {
      this.showBuyPropertyModal(data);
    });

    game.on('drawCard', (data) => {
      this.onCardDrawn(data);
    });

    game.on('jailWait', (data) => {
      this.onJailWait(data);
    });

    game.on('goToJail', (data) => {
      this.showInfoModal('入狱', `<div class="modal-info"><span class="modal-info-icon">👮</span><p class="modal-info-text">${data.player.name} 被送入监狱！</p></div>`, 'jail');
    });

    game.on('turnChange', () => {
      this.update();
    });

    game.on('gameEnd', (data) => {
      this.update();
      if (this.onGameOver) {
        this.onGameOver(data.winner);
      }
    });

    // 金币效果事件监听
    game.on('passStart', (data) => {
      this.showCoinEffect(data.amount, true);
    });

    game.on('payRent', (data) => {
      this.showCoinEffect(data.amount, false);
    });

    game.on('payTax', (data) => {
      this.showCoinEffect(data.amount, false);
    });

    game.on('buyProperty', (data) => {
      this.showCoinEffect(data.tile.price, false);
    });
  }

  /**
   * 渲染主界面
   */
  render() {
    const container = document.createElement('div');
    container.className = 'game-board';

    // 创建中心区域的内容
    const centerContent = this.createCenterContent();

    // 棋盘渲染，中心区域放入信息面板
    const boardWrapper = this.board.render(centerContent);

    container.appendChild(boardWrapper);
    this.element = container;
    return container;
  }

  /**
   * 创建棋盘中心区域的内容（信息面板）
   * 布局：左列（上方玩家信息+下方骰子/操作并列）+ 右列（游戏日志）
   */
  createCenterContent() {
    const center = document.createElement('div');
    center.className = 'info-overlay';

    // 左列
    const leftCol = document.createElement('div');
    leftCol.className = 'info-left';

    // 当前玩家信息条
    const currentPlayerDiv = document.createElement('div');
    currentPlayerDiv.className = 'current-player-info';
    currentPlayerDiv.innerHTML = this.renderCurrentPlayerInfo();
    leftCol.appendChild(currentPlayerDiv);

    // 玩家面板
    leftCol.appendChild(this.playerPanel.render());

    // 底部操作区：骰子 + 操作（并列）
    const bottomRow = document.createElement('div');
    bottomRow.className = 'info-bottom-row';
    bottomRow.appendChild(this.dicePanel.render());
    bottomRow.appendChild(this.actionPanel.render());
    leftCol.appendChild(bottomRow);

    center.appendChild(leftCol);

    // 右列：游戏日志
    const rightCol = document.createElement('div');
    rightCol.className = 'info-right';
    rightCol.appendChild(this.gameLog.render());
    center.appendChild(rightCol);

    return center;
  }

  /**
   * 渲染当前玩家信息
   */
  renderCurrentPlayerInfo() {
    const player = this.gameManager.getCurrentPlayer();
    if (!player) {
      return `
        <div class="current-player-label"><i class="ph ph-flag-checkered"></i> 游戏结束</div>
        <div class="current-player-name">等待结算</div>
      `;
    }

    return `
      <div class="current-player-label"><i class="ph ph-crown"></i> 当前回合</div>
      <div class="current-player-name" style="color:${player.color}">${player.piece || '●'} ${player.name}</div>
    `;
  }

  /**
   * 骰子掷完后的处理 - 移动玩家
   */
  onDiceRolled(data) {
    const { player, result } = data;
    if (result.skipMove) return;
    this.gameManager.movePlayer(result.total);
    this.update();
  }

  /**
   * 处理等待出狱
   */
  onJailWait(data) {
    const { player, turnsLeft, canPay } = data;
    this.showInfoModal(
      '入狱中',
      `<div class="modal-info">
        <span class="modal-info-icon">🔒</span>
        <p class="modal-info-text">${player.name} 还需等待 ${turnsLeft} 回合</p>
        ${canPay ? '<p style="color:var(--text-secondary);margin-top:8px;">或支付 ¥50 立即出狱</p>' : ''}
      </div>`,
      'jail'
    );
  }

  /**
   * 显示购买地产弹窗
   */
  showBuyPropertyModal(data) {
    const { player, tile } = data;
    const content = document.createElement('div');
    content.className = 'modal-property-card';
    if (tile.color) {
      content.style.setProperty('--property-color', this.getColorValue(tile.color));
    }
    content.innerHTML = `
      <div class="modal-property-name"><i class="ph ph-house-line"></i> ${tile.name}</div>
      <div class="modal-property-price">${tile.price}</div>
      <div class="modal-property-info">
        <p><i class="ph ph-wallet"></i> 当前余额: ¥${player.money}</p>
        ${tile.baseRent ? `<p><i class="ph ph-coins"></i> 基础租金: ¥${tile.baseRent}</p>` : ''}
      </div>
    `;

    this.cardModal.show('购买地产', content, [
      {
        text: `购买 ¥${tile.price}`,
        icon: '<i class="ph ph-check"></i>',
        className: 'success',
        onClick: () => {
          this.gameManager.buyProperty();
          this.cardModal.hide();
        },
      },
      {
        text: '跳过',
        icon: '<i class="ph ph-x"></i>',
        className: 'secondary',
        onClick: () => {
          this.gameManager.declineBuy();
          this.cardModal.hide();
        },
      },
    ], 'property');
  }

  /**
   * 获取颜色值
   */
  getColorValue(colorName) {
    const colors = {
      brown: '#A0522D', light_blue: '#5DADE2', pink: '#E84393',
      orange: '#E67E22', red: '#E74C3C', yellow: '#F1C40F',
      green: '#27AE60', dark_blue: '#2980B9', purple: '#9B59B6',
      gold: '#D4AC0D', silver: '#BDC3C7', cyan: '#1ABC9C',
    };
    return colors[colorName] || '#999';
  }

  /**
   * 显示卡牌确认弹窗
   */
  onCardDrawn(data) {
    const { player, card, type } = data;

    const content = document.createElement('div');
    content.innerHTML = `
      <div class="modal-card-content">
        <div class="modal-card-name"><i class="ph ph-sparkle"></i> ${card.name}</div>
        <div class="modal-card-description">${card.description}</div>
      </div>
    `;

    this.cardModal.show(
      type === 'chance' ? '机会卡' : '命运卡',
      content,
      [
        {
          text: '确认',
          icon: '<i class="ph ph-check"></i>',
          className: 'primary',
          onClick: () => {
            this.cardModal.hide();
            this.gameManager.confirmCard();
          },
        },
      ],
      type === 'chance' ? 'chance' : 'fate'
    );
  }

  /**
   * 显示信息弹窗
   */
  showInfoModal(title, html, type = 'info') {
    const content = document.createElement('div');
    if (typeof html === 'string') {
      content.innerHTML = html;
    } else {
      content.appendChild(html);
    }
    this.cardModal.show(title, content, [
      {
        text: '确定',
        icon: '<i class="ph ph-check"></i>',
        className: 'primary',
        onClick: () => this.cardModal.hide(),
      },
    ], type);
  }

  /**
   * 显示金币浮动效果
   */
  showCoinEffect(amount, isGain) {
    const coin = document.createElement('div');
    coin.className = `coin-float ${isGain ? 'gain' : 'loss'}`;
    coin.textContent = isGain ? `+¥${amount}` : `-¥${amount}`;
    coin.style.left = `${50 + (Math.random() * 20 - 10)}%`;
    coin.style.top = '40%';
    document.body.appendChild(coin);
    setTimeout(() => coin.remove(), 1500);
  }

  /**
   * 更新界面
   */
  update() {
    this.playerPanel.update();
    this.dicePanel.update();
    this.actionPanel.update();
    this.gameLog.update();
    this.board.update();

    // 更新当前玩家信息
    const currentPlayerDiv = document.querySelector('.current-player-info');
    if (currentPlayerDiv) {
      currentPlayerDiv.innerHTML = this.renderCurrentPlayerInfo();
    }
  }
}
