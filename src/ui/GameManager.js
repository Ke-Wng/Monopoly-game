/**
 * 游戏管理器
 * UI 与核心引擎的桥接层
 */

export class GameManager {
  constructor(game, onUpdate) {
    this.game = game;
    this.onUpdate = onUpdate;
    this.logs = [];
    this.pendingAction = null;
    this.hasRolledThisTurn = false;
    this.setupEventListeners();

    if (this.game.players.length > 0) {
      this.addLog(`游戏开始！${this.game.players.length}人局`, 'system');
    }
  }

  /**
   * 设置引擎事件监听
   */
  setupEventListeners() {
    this.game.on('gameInit', (data) => {
      this.addLog('游戏开始！' + data.playerCount + '人局', 'system');
    });

    this.game.on('diceRoll', (data) => {
      const { player, result } = data;
      this.addLog(`${player.name} 掷出了 ${result.total}`, 'dice');
    });

    this.game.on('playerMove', (data) => {
      const { player, from, to } = data;
      this.addLog(`${player.name} 移动到位置 ${to + 1}`, 'move');
    });

    this.game.on('passStart', (data) => {
      this.addLog(`${data.player.name} 经过起点，收取 ${data.amount} 元工资`, 'money');
    });

    this.game.on('canBuy', (data) => {
      this.pendingAction = {
        type: 'buy',
        player: data.player,
        tile: data.tile,
      };
      this.onUpdate();
    });

    this.game.on('payRent', (data) => {
      const suffix = data.requestedAmount && data.amount < data.requestedAmount
        ? `（应付 ${data.requestedAmount} 元，已破产）`
        : '';
      this.addLog(
        `${data.player.name} 向 ${data.owner.name} 支付 ${data.amount} 元租金${suffix}`,
        'rent'
      );
    });

    this.game.on('payTax', (data) => {
      const suffix = data.requestedAmount && data.amount < data.requestedAmount
        ? `（应付 ${data.requestedAmount} 元，已破产）`
        : '';
      this.addLog(`${data.player.name} 支付 ${data.amount} 元税款${suffix}`, 'rent');
    });

    this.game.on('buyProperty', (data) => {
      this.addLog(`${data.player.name} 购买了 ${data.tile.name}（${data.tile.price} 元）`, 'buy');
    });

    this.game.on('drawCard', (data) => {
      this.pendingAction = {
        type: 'card',
        player: data.player,
        card: data.card,
        cardType: data.type,
      };
      this.addLog(`${data.player.name} 抽到了${data.type === 'fate' ? '命运' : '机会'}卡：${data.card.name}`, 'card');
      this.onUpdate();
    });

    this.game.on('scenicIncome', (data) => {
      this.addLog(`${data.player.name} 到达 ${data.tile.name}，收取 ${data.amount} 元门票`, 'money');
    });

    this.game.on('scenicExpense', (data) => {
      const suffix = data.requestedAmount && data.amount < data.requestedAmount
        ? `（应付 ${data.requestedAmount} 元，已破产）`
        : '';
      this.addLog(`${data.player.name} 到达 ${data.tile.name}，支付 ${data.amount} 元门票${suffix}`, 'rent');
    });

    this.game.on('scenicVisit', (data) => {
      this.addLog(`${data.player.name} 到达 ${data.tile.name}，免费休息`, 'move');
    });

    this.game.on('lottery', (data) => {
      this.addLog(`${data.player.name} 抽奖掷出 ${data.diceResult}，获得 ${data.amount} 元`, 'money');
    });

    this.game.on('investResult', (data) => {
      if (data.won) {
        this.addLog(`${data.player.name} 投资成功！投入 ${data.invested} 元，获得 ${data.received} 元`, 'money');
      } else {
        this.addLog(`${data.player.name} 投资失败！损失 ${data.invested} 元`, 'rent');
      }
    });

    this.game.on('insurance', (data) => {
      this.addLog(`${data.player.name} 购买了保险（${data.cost} 元）`, 'buy');
    });

    this.game.on('charity', (data) => {
      this.addLog(`${data.player.name} 捐赠 ${data.cost} 元，获得出狱卡`, 'card');
    });

    this.game.on('stockMarket', (data) => {
      if (data.change > 0) {
        this.addLog(`${data.player.name} 股票上涨，收益 ${data.change} 元`, 'money');
      } else if (data.change < 0) {
        this.addLog(`${data.player.name} 股票下跌，亏损 ${Math.abs(data.change)} 元`, 'rent');
      } else {
        this.addLog(`${data.player.name} 股票持平`, 'move');
      }
    });

    this.game.on('lotteryTicket', (data) => {
      if (data.won) {
        this.addLog(`${data.player.name} 彩票中奖！获得 ${data.prize} 元！`, 'money');
      } else {
        this.addLog(`${data.player.name} 彩票未中奖`, 'rent');
      }
    });

    this.game.on('casino', (data) => {
      if (data.prize > 0) {
        this.addLog(`${data.player.name} 赌场掷出 ${data.diceResult}，赢得 ${data.prize} 元`, 'money');
      } else {
        this.addLog(`${data.player.name} 赌场掷出 ${data.diceResult}，损失 ${data.cost} 元`, 'rent');
      }
    });

    this.game.on('casinoFailed', (data) => {
      this.addLog(`${data.player.name} 到达赌场，资金不足无法参与`, 'system');
    });

    this.game.on('bankInterest', (data) => {
      this.addLog(`${data.player.name} 到达银行，收取 ${data.amount} 元利息`, 'money');
    });

    this.game.on('auctionFee', (data) => {
      const suffix = data.requestedAmount && data.amount < data.requestedAmount
        ? `（应付 ${data.requestedAmount} 元，已破产）`
        : '';
      this.addLog(`${data.player.name} 到达拍卖行，支付 ${data.amount} 元手续费${suffix}`, 'rent');
    });

    this.game.on('goToJail', (data) => {
      this.addLog(`${data.player.name} 被送入监狱！`, 'system');
    });

    this.game.on('getOutOfJail', (data) => {
      const method = data.method === 'force' ? '服刑期满' : '使用出狱卡';
      this.addLog(`${data.player.name} 通过${method}出狱`, 'system');
    });

    this.game.on('jailWait', (data) => {
      this.addLog(`${data.player.name} 在狱中等待，剩余 ${data.turnsLeft} 回合`, 'system');
    });

    this.game.on('playerBankrupt', (data) => {
      this.addLog(`${data.player.name} 破产，退出后续回合`, 'system');
    });

    this.game.on('turnChange', (data) => {
      this.addLog(`轮到 ${data.player.name} 的回合（第 ${data.turnCount + 1} 轮）`, 'system');
    });

    this.game.on('gameEnd', (data) => {
      this.addLog(`游戏结束！${data.winner.name} 获胜！`, 'system');
    });

    this.game.on('requestExtraRoll', (data) => {
      this.pendingAction = {
        type: 'extraRoll',
        player: data.player,
        subType: data.type,
        cost: data.cost,
      };
      this.onUpdate();
    });
  }

  /**
   * 掷骰子
   */
  rollDice() {
    if (this.game.status !== 'playing') return null;
    const result = this.game.rollDice();
    if (result) {
      this.hasRolledThisTurn = true;
    }
    if (result.goToJail) {
      this.pendingAction = null;
    }
    this.onUpdate();
    return result;
  }

  /**
   * 移动玩家
   * @param {number} steps - 移动步数
   */
  movePlayer(steps) {
    const player = this.game.getCurrentPlayer();
    this.game.movePlayer(player, steps);
    this.onUpdate();
  }

  /**
   * 购买地产
   */
  buyProperty() {
    if (!this.pendingAction || this.pendingAction.type !== 'buy') return false;
    const { player, tile } = this.pendingAction;
    const result = this.game.buyProperty(player, tile);
    this.pendingAction = null;
    this.onUpdate();
    return result;
  }

  /**
   * 放弃购买
   */
  declineBuy() {
    if (!this.pendingAction || this.pendingAction.type !== 'buy') return;
    this.pendingAction = null;
    this.onUpdate();
  }

  /**
   * 确认卡牌效果
   */
  confirmCard() {
    if (!this.pendingAction || this.pendingAction.type !== 'card') return;
    const { player, card } = this.pendingAction;
    this.pendingAction = null;
    this.game.executeCard(player, card);
    this.onUpdate();
  }

  /**
   * 建造房屋
   * @param {number} tileId - 格子ID
   */
  getBuildAction(tileId) {
    const player = this.game.getCurrentPlayer();
    const tile = this.game.board.getTileById(tileId);
    if (!tile || tile.type !== 'property') return null;

    const property = player.getProperty(tileId);
    if (!property || property.hotel) return null;

    const colorGroup = this.game.board.getAllProperties().filter(t => t.color === tile.color);
    const buildCost = tile.buildCost || 50;

    if (!player.hasMonopoly(tile.color) || player.money < buildCost) return null;

    const groupProperties = colorGroup
      .map(groupTile => player.getProperty(groupTile.id))
      .filter(Boolean);

    if (groupProperties.length !== colorGroup.length) return null;

    const houseCounts = groupProperties.map(groupProperty => groupProperty.houses || 0);
    const minHouses = Math.min(...houseCounts);

    if (property.houses < 4) {
      if (property.houses !== minHouses) return null;
      return {
        type: 'house',
        cost: buildCost,
        label: `建造 ${tile.name} (¥${buildCost})`,
      };
    }

    if (property.houses === 4 && groupProperties.every(groupProperty => groupProperty.houses === 4 && !groupProperty.hotel)) {
      return {
        type: 'hotel',
        cost: buildCost,
        label: `升级酒店 ${tile.name} (¥${buildCost})`,
      };
    }

    return null;
  }

  buildHouse(tileId) {
    const player = this.game.getCurrentPlayer();
    const tile = this.game.board.getTileById(tileId);
    const property = player.getProperty(tileId);
    const buildAction = this.getBuildAction(tileId);

    if (!tile || !property || !buildAction) return false;

    player.payMoney(buildAction.cost);
    if (buildAction.type === 'house') {
      property.houses++;
    } else {
      property.hotel = true;
    }

    this.addLog(`${player.name} 在 ${tile.name} 建造了${property.hotel ? '酒店' : '房屋'}`, 'buy');
    this.onUpdate();
    return true;
  }

  /**
   * 完成额外掷骰（赌场/彩票站）
   * @param {number} diceValue - 骰子点数（1-6）
   */
  completeExtraRoll(diceValue) {
    if (!this.pendingAction || this.pendingAction.type !== 'extraRoll') return;
    const { player, subType } = this.pendingAction;
    this.pendingAction = null;
    this.game.completeExtraRoll(player, diceValue, subType);
    this.onUpdate();
  }

  /**
   * 结束回合
   */
  endTurn() {
    this.pendingAction = null;
    this.hasRolledThisTurn = false;
    this.game.nextTurn();
    this.onUpdate();
  }

  /**
   * 获取当前玩家
   */
  getCurrentPlayer() {
    return this.game.getCurrentPlayer();
  }

  /**
   * 获取格子信息
   * @param {number} position - 位置
   */
  getTile(position) {
    return this.game.board.getTile(position);
  }

  /**
   * 获取所有玩家
   */
  getPlayers() {
    return this.game.players;
  }

  /**
   * 获取游戏状态
   */
  getGameState() {
    return this.game.getState();
  }

  /**
   * 添加日志
   * @param {string} message - 日志消息
   * @param {string} type - 日志类型
   */
  addLog(message, type = 'info') {
    this.logs.push({
      message,
      type,
      timestamp: Date.now(),
    });
    // 保留最近 100 条日志
    if (this.logs.length > 100) {
      this.logs = this.logs.slice(-100);
    }
  }

  /**
   * 获取日志
   */
  getLogs() {
    return [...this.logs];
  }
}
