/**
 * 游戏主界面组件
 * 负责管理棋盘、玩家信息、骰子、操作按钮的整体布局
 * 横屏布局：棋盘横向铺满屏幕，信息面板放在棋盘中心区域
 */

import { Board } from './Board.js';
import { PlayerPanel } from './PlayerPanel.js';
import { DicePanel } from './DicePanel.js';
import { GameLog } from './GameLog.js';

export class GameBoard {
  constructor(gameManager, onGameOver = null) {
    this.gameManager = gameManager;
    this.onGameOver = onGameOver;
    this.element = null;
    this.landingInfo = null; // 跟踪当前落地信息，用于关闭后再次点击弹出

    // 子组件
    this.board = new Board(gameManager);
    this.playerPanel = new PlayerPanel(gameManager);
    this.dicePanel = new DicePanel(gameManager, () => {
      this.gameManager.endTurn();
      this.update();
    });
    this.gameLog = new GameLog(gameManager);

    // 绑定事件
    this.bindEvents();
  }

  bindEvents() {
    const game = this.gameManager.game;

    game.on('diceRoll', (data) => {
      this.onDiceRolled(data);
    });

    // canBuy：不直接弹窗，由 showLandingModal 统一处理
    game.on('canBuy', (data) => {
      // GameManager 已存储 pendingAction，标记需要弹窗
      this._needLandingModal = true;
    });

    // drawCard：不直接弹窗，由 showLandingModal 统一处理
    game.on('drawCard', (data) => {
      this._needLandingModal = true;
    });

    // jailWait：记录信息，由 showLandingModal 统一处理
    game.on('jailWait', (data) => {
      this._jailWaitData = data;
      this._needLandingModal = true;
    });

    // goToJail：记录信息，由 showLandingModal 统一处理
    game.on('goToJail', (data) => {
      this._goToJailData = data;
      this._needLandingModal = true;
    });

    game.on('turnChange', () => {
      this.clearLandingState();
      this.update();
    });

    game.on('gameEnd', (data) => {
      this.clearLandingState();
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
   * 清除落地状态
   */
  clearLandingState() {
    this.landingInfo = null;
    this.board.clearLandingInfo();
    this._needLandingModal = false;
    this._jailWaitData = null;
    this._goToJailData = null;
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

    // 底部操作区：骰子（掷完后自动变成结束回合）
    const bottomRow = document.createElement('div');
    bottomRow.className = 'info-bottom-row';
    bottomRow.appendChild(this.dicePanel.render());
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
    if (result.skipMove) {
      this.update();
      // 监狱等待也需要弹窗
      this.showLandingModal();
      return;
    }
    this.gameManager.movePlayer(result.total);
    this.update();
    // 统一弹窗处理
    this.showLandingModal();
  }

  /**
   * 统一落地弹窗：显示格子详情 + 操作按钮
   * 关闭后点击当前格子可再次弹出
   */
  showLandingModal() {
    const player = this.gameManager.getCurrentPlayer();
    const pending = this.gameManager.pendingAction;
    const tile = this.gameManager.getTile(player.position);
    const position = player.position;

    let extraContent = '';
    let actions = null;
    let modalType = 'default';

    if (pending && pending.type === 'buy') {
      // 可购买的地产/交通/设施
      extraContent = `
        <div style="margin-top:8px;padding:6px 8px;background:rgba(76,175,80,0.08);border-radius:6px;border:1px solid rgba(76,175,80,0.15);">
          <p style="font-size:13px;margin:0;">💰 当前余额: <strong>¥${player.money}</strong></p>
          ${tile.baseRent ? `<p style="font-size:12px;color:var(--text-secondary);margin:2px 0 0;">基础租金: ¥${tile.baseRent}</p>` : ''}
        </div>
      `;
      actions = [
        {
          text: `购买 ¥${tile.price}`,
          icon: '<i class="ph ph-check"></i>',
          className: 'success',
          onClick: () => {
            this.board.tileModal.hide();
            this.gameManager.buyProperty();
            this.clearLandingState();
            this.update();
          },
        },
      ];
      modalType = 'property';

    } else if (pending && pending.type === 'card') {
      // 机会卡/命运卡：自动执行效果，只显示卡牌信息
      const card = pending.card;
      const cardType = pending.cardType;
      const borderColor = cardType === 'chance' ? '#FF9800' : '#9C27B0';
      extraContent = `
        <div style="margin-top:10px;padding:8px 10px;background:var(--bg-secondary, #f5f5f5);border-radius:8px;border-left:4px solid ${borderColor};">
          <p style="font-weight:bold;margin:0 0 4px;">${cardType === 'chance' ? '🃏 机会卡' : '🌟 命运卡'}：${card.name}</p>
          <p style="color:var(--text-secondary, #666);font-size:13px;margin:0;">${card.description}</p>
        </div>
      `;
      // actions 不设置，只显示关闭按钮
      // 自动执行卡牌效果
      this.gameManager.confirmCard();
      this.clearLandingState();
      modalType = cardType === 'chance' ? 'chance' : 'fate';

    } else if (this._goToJailData) {
      // 进监狱
      extraContent = `
        <div style="margin-top:8px;padding:6px 8px;background:rgba(244,67,54,0.08);border-radius:6px;border:1px solid rgba(244,67,54,0.15);">
          <p style="font-size:14px;font-weight:bold;margin:0;">👮 ${player.name} 被送入监狱！</p>
        </div>
      `;
      modalType = 'jail';

    } else if (pending && pending.type === 'extraRoll') {
      // 额外掷骰（赌场/彩票站）
      if (pending.subType === 'casino') {
        extraContent = `
          <div style="margin-top:8px;padding:8px 10px;background:rgba(255,152,0,0.08);border-radius:6px;border:1px solid rgba(255,152,0,0.15);">
            <p style="font-size:14px;font-weight:bold;margin:0;">🎰 赌场</p>
            <p style="font-size:12px;color:var(--text-secondary);margin:2px 0 0;">已支付 ¥50 入场费，掷骰子 🎲 决定结果</p>
          </div>
        `;
      } else if (pending.subType === 'lottery') {
        extraContent = `
          <div style="margin-top:8px;padding:8px 10px;background:rgba(76,175,80,0.08);border-radius:6px;border:1px solid rgba(76,175,80,0.15);">
            <p style="font-size:14px;font-weight:bold;margin:0;">🎲 彩票站</p>
            <p style="font-size:12px;color:var(--text-secondary);margin:2px 0 0;">掷骰子 🎲 决定奖金（1-6点）</p>
          </div>
        `;
      }
      modalType = 'other';

    } else if (this._jailWaitData) {
      // 监狱等待
      const jailData = this._jailWaitData;
      extraContent = `
        <div style="margin-top:8px;padding:6px 8px;background:rgba(0,0,0,0.04);border-radius:6px;">
          <p style="font-size:14px;font-weight:bold;margin:0;">🔒 ${player.name} 正在狱中</p>
          <p style="font-size:12px;color:var(--text-secondary);margin:4px 0 0;">还需等待 ${jailData.turnsLeft} 回合${jailData.canPay ? '，或支付 ¥50 立即出狱' : ''}</p>
        </div>
      `;
      modalType = 'jail';

    } else {
      // 无待处理操作时，也弹出格子详情（如租金已自动结算、起点、停车场等）
      // 不设置 extraContent 和 actions，只显示纯格子详情
    }

    // 存储落地信息，用于关闭后再次点击格子弹出
    this.landingInfo = { tile, position, extraContent, actions, modalType };
    this.board.setLandingInfo(this.landingInfo);
    this.board.showTileInfo(tile, position, extraContent, actions, modalType);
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
    this.gameLog.update();
    this.board.update();

    // 更新当前玩家信息
    const currentPlayerDiv = document.querySelector('.current-player-info');
    if (currentPlayerDiv) {
      currentPlayerDiv.innerHTML = this.renderCurrentPlayerInfo();
    }
  }
}
