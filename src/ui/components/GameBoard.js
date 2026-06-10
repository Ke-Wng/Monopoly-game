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
      this.showInfoModal('入狱', `<p>${data.player.name} 被送入监狱！</p>`);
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
  }

  /**
   * 渲染主界面
   * 布局：棋盘横向铺满屏幕，信息面板放在棋盘中心镂空区域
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
   */
  createCenterContent() {
    const center = document.createElement('div');
    center.className = 'info-overlay';

    // 当前玩家信息（顶部跨两列）
    const currentPlayerDiv = document.createElement('div');
    currentPlayerDiv.className = 'current-player-info';
    currentPlayerDiv.innerHTML = this.renderCurrentPlayerInfo();
    center.appendChild(currentPlayerDiv);

    // 左侧：玩家面板
    center.appendChild(this.playerPanel.render());

    // 右上：骰子面板
    center.appendChild(this.dicePanel.render());

    // 右下：操作面板
    center.appendChild(this.actionPanel.render());

    // 底部：游戏日志（跨两列）
    center.appendChild(this.gameLog.render());

    return center;
  }

  /**
   * 渲染当前玩家信息
   */
  renderCurrentPlayerInfo() {
    const player = this.gameManager.getCurrentPlayer();
    if (!player) {
      return `
        <div class="current-player-label">游戏结束</div>
        <div class="current-player-name">等待结算</div>
      `;
    }

    return `
      <div class="current-player-label">当前回合</div>
      <div class="current-player-name">${player.name}</div>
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
      `<p>${player.name} 还需等待 ${turnsLeft} 回合</p>
       ${canPay ? '<p>或支付 ¥50 立即出狱</p>' : ''}`
    );
  }

  /**
   * 显示购买地产弹窗
   */
  showBuyPropertyModal(data) {
    const { player, tile } = data;
    const content = document.createElement('div');
    content.innerHTML = `
      <p style="font-size:18px;font-weight:bold;margin-bottom:8px;">${tile.name}</p>
      <p style="margin-bottom:8px;">价格: <strong>¥${tile.price}</strong></p>
      <p style="color:var(--text-secondary);">当前余额: ¥${player.money}</p>
    `;

    this.cardModal.show('购买地产', content, [
      {
        text: `购买 (¥${tile.price})`,
        className: 'primary',
        onClick: () => {
          this.gameManager.buyProperty();
          this.cardModal.hide();
          this.gameManager.endTurn();
        },
      },
      {
        text: '跳过',
        className: 'secondary',
        onClick: () => {
          this.gameManager.declineBuy();
          this.cardModal.hide();
          this.gameManager.endTurn();
        },
      },
    ]);
  }

  /**
   * 显示卡牌确认弹窗
   */
  onCardDrawn(data) {
    const { player, card, type } = data;

    const content = document.createElement('div');
    content.innerHTML = `
      <p style="font-size:16px;font-weight:bold;margin-bottom:8px;">${card.name}</p>
      <p style="color:var(--text-secondary);">${card.description}</p>
    `;

    this.cardModal.show(
      type === 'chance' ? '机会卡' : '命运卡',
      content,
      [
        {
          text: '确认',
          className: 'primary',
          onClick: () => {
            this.cardModal.hide();
            this.gameManager.confirmCard();
            if (!this.gameManager.pendingAction) {
              this.gameManager.endTurn();
            }
          },
        },
      ]
    );
  }

  /**
   * 显示信息弹窗
   */
  showInfoModal(title, html) {
    const content = document.createElement('div');
    content.innerHTML = html;
    this.cardModal.show(title, content, [
      {
        text: '确定',
        className: 'primary',
        onClick: () => this.cardModal.hide(),
      },
    ]);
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
