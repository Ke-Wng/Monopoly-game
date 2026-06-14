/**
 * 游戏主类
 * 协调各模块，管理游戏流程
 */

import { Player } from './Player.js';
import { Board } from './Board.js';
import { Dice } from './Dice.js';
import { Bank } from './Bank.js';
import { CardDeck } from './CardDeck.js';
import { INITIAL_MONEY, SALARY, GAME_STATUS, GAME_MODES } from '../config/gameConfig.js';
import { SCENIC_CONFIG, OTHER_EFFECTS, TRANSPORT_POSITIONS } from '../config/boardConfig.js';
import { isValidPlayerCount, rollDice, randInt } from '../utils/helpers.js';

export class Game {
  constructor(options = {}) {
    this.mode = options.mode || GAME_MODES.LOCAL;
    this.status = GAME_STATUS.WAITING;
    this.players = [];
    this.currentPlayerIndex = 0;
    this.turnCount = 0;
    this.board = new Board();
    this.dice = new Dice();
    this.bank = new Bank();
    this.cardDeck = new CardDeck();
    this.winner = null;
    this.listeners = {};
  }

  /**
   * 初始化游戏
   * @param {number} playerCount - 玩家数量
   */
  init(playerCount) {
    if (!isValidPlayerCount(playerCount)) {
      throw new Error(`无效的玩家数量: ${playerCount}，必须在2-6之间`);
    }

    // 创建玩家
    this.players = [];
    for (let i = 0; i < playerCount; i++) {
      const player = new Player({
        id: i,
        name: `玩家${i + 1}`,
        money: INITIAL_MONEY[playerCount],
      });
      this.players.push(player);
    }

    // 重置游戏状态
    this.currentPlayerIndex = 0;
    this.turnCount = 0;
    this.winner = null;
    this.status = GAME_STATUS.PLAYING;

    this.emit('gameInit', { playerCount });
  }

  /**
   * 获取当前玩家
   * @returns {Player} 当前玩家
   */
  getCurrentPlayer() {
    return this.players[this.currentPlayerIndex];
  }

  /**
   * 获取下一个玩家索引
   * @returns {number} 下一个玩家索引
   */
  getNextPlayerIndex() {
    if (this.players.length === 0) return 0;

    let nextIndex = this.currentPlayerIndex;
    for (let i = 0; i < this.players.length; i++) {
      nextIndex = (nextIndex + 1) % this.players.length;
      if (!this.players[nextIndex].isBankrupt) {
        return nextIndex;
      }
    }

    return this.currentPlayerIndex;
  }

  /**
   * 切换到下一个玩家
   */
  nextTurn() {
    // 检查游戏是否结束
    if (this.checkGameEnd()) {
      this.endGame();
      return;
    }

    this.currentPlayerIndex = this.getNextPlayerIndex();
    this.turnCount++;

    this.emit('turnChange', {
      player: this.getCurrentPlayer(),
      turnCount: this.turnCount,
    });
  }

  /**
   * 掷骰子
   * @returns {object} 掷骰结果
   */
  rollDice() {
    const player = this.getCurrentPlayer();

    // 检查玩家是否在监狱
    if (player.isInJail) {
      return this.handleJailTurn(player);
    }

    const result = this.dice.roll();

    this.emit('diceRoll', {
      player,
      result,
    });

    return result;
  }

  /**
   * 移动玩家
   * @param {Player} player - 玩家
   * @param {number} steps - 移动步数
   */
  movePlayer(player, steps) {
    const oldPosition = player.position;
    player.move(steps, this.board.size);

    // 检查是否经过起点
    if (player.position < oldPosition && steps > 0) {
      player.addMoney(SALARY);
      this.emit('passStart', { player, amount: SALARY });
    }

    this.emit('playerMove', {
      player,
      from: oldPosition,
      to: player.position,
    });

    // 处理落地效果
    this.handleLandOn(player);
  }

  /**
   * 处理落地效果
   * @param {Player} player - 玩家
   */
  handleLandOn(player) {
    const tile = this.board.getTile(player.position);

    switch (tile.type) {
      case 'property':
        this.handleProperty(player, tile);
        break;
      case 'transport':
        this.handleTransport(player, tile);
        break;
      case 'utility':
        this.handleUtility(player, tile);
        break;
      case 'chance':
        this.handleChance(player);
        break;
      case 'fate':
        this.handleFate(player);
        break;
      case 'tax':
        this.handleTax(player, tile);
        break;
      case 'go_to_jail':
        this.sendToJail(player);
        break;
      case 'start':
        // 起点已经在movePlayer中处理
        break;
      case 'jail':
        // 只是探访，不做处理
        break;
      case 'free_parking':
        // 无特殊效果
        break;
      case 'scenic':
        this.handleScenic(player, tile);
        break;
      case 'other':
        this.handleOtherTile(player, tile);
        break;
      default:
        break;
    }
  }

  /**
   * 处理地产落地
   * @param {Player} player - 玩家
   * @param {object} tile - 格子配置
   */
  handleProperty(player, tile) {
    const owner = this.findPropertyOwner(tile.id);

    if (!owner) {
      // 无主地产，可以购买
      this.emit('canBuy', { player, tile });
    } else if (owner.id !== player.id) {
      // 他人地产，支付租金
      const rent = this.calculateRent(tile, owner);
      const paidAmount = this.payPlayer(player, rent);
      owner.addMoney(paidAmount);
      this.emit('payRent', { player, owner, amount: paidAmount, requestedAmount: rent, tile });
    }
  }

  /**
   * 处理交通设施落地
   * @param {Player} player - 玩家
   * @param {object} tile - 格子配置
   */
  handleTransport(player, tile) {
    const owner = this.findPropertyOwner(tile.id);

    if (!owner) {
      this.emit('canBuy', { player, tile });
    } else if (owner.id !== player.id) {
      const rent = this.calculateTransportRent(tile, owner);
      const paidAmount = this.payPlayer(player, rent);
      owner.addMoney(paidAmount);
      this.emit('payRent', { player, owner, amount: paidAmount, requestedAmount: rent, tile });
    }
  }

  /**
   * 处理公共设施落地
   * @param {Player} player - 玩家
   * @param {object} tile - 格子配置
   */
  handleUtility(player, tile) {
    const owner = this.findPropertyOwner(tile.id);

    if (!owner) {
      this.emit('canBuy', { player, tile });
    } else if (owner.id !== player.id) {
      const diceResult = this.dice.lastResult.total;
      const rent = this.calculateUtilityRent(tile, owner, diceResult);
      const paidAmount = this.payPlayer(player, rent);
      owner.addMoney(paidAmount);
      this.emit('payRent', { player, owner, amount: paidAmount, requestedAmount: rent, tile });
    }
  }

  /**
   * 处理机会卡
   * @param {Player} player - 玩家
   */
  handleChance(player) {
    const card = this.cardDeck.drawChance();
    // 卡牌效果由 UI 确认后通过 GameManager.confirmCard() 执行
    this.emit('drawCard', { player, card, type: 'chance' });
  }

  /**
   * 处理命运卡
   * @param {Player} player - 玩家
   */
  handleFate(player) {
    const card = this.cardDeck.drawFate();
    // 卡牌效果由 UI 确认后通过 GameManager.confirmCard() 执行
    this.emit('drawCard', { player, card, type: 'fate' });
  }

  /**
   * 处理税务
   * @param {Player} player - 玩家
   * @param {object} tile - 格子配置
   */
  handleTax(player, tile) {
    const paidAmount = this.payPlayer(player, tile.amount);
    this.bank.addMoney(paidAmount);
    this.emit('payTax', { player, amount: paidAmount, requestedAmount: tile.amount });
  }

  /**
   * 处理景点格子
   * @param {Player} player - 玩家
   * @param {object} tile - 格子配置
   */
  handleScenic(player, tile) {
    const config = SCENIC_CONFIG[tile.scenicType];
    if (!config) return;

    const amount = config.income;
    if (amount > 0) {
      player.addMoney(amount);
      this.emit('scenicIncome', { player, tile, amount });
    } else if (amount < 0) {
      const cost = Math.abs(amount);
      const paidAmount = this.payPlayer(player, cost);
      this.emit('scenicExpense', { player, tile, amount: paidAmount, requestedAmount: cost });
    } else {
      this.emit('scenicVisit', { player, tile });
    }
  }

  /**
   * 处理其他格子
   * @param {Player} player - 玩家
   * @param {object} tile - 格子配置
   */
  handleOtherTile(player, tile) {
    switch (tile.effect) {
      case OTHER_EFFECTS.LOTTERY:
        this.handleLottery(player);
        break;
      case OTHER_EFFECTS.INVEST:
        this.handleInvest(player, tile);
        break;
      case OTHER_EFFECTS.INSURANCE:
        this.handleInsurance(player, tile);
        break;
      case OTHER_EFFECTS.CHARITY:
        this.handleCharity(player, tile);
        break;
      case OTHER_EFFECTS.STOCK:
        this.handleStockMarket(player, tile);
        break;
      case OTHER_EFFECTS.LOTTERY_TICKET:
        this.handleLotteryTicket(player, tile);
        break;
      case OTHER_EFFECTS.CASINO:
        this.handleCasino(player);
        break;
      case OTHER_EFFECTS.BANK_INTEREST:
        this.handleBankInterest(player, tile);
        break;
      case 'auction':
        this.handleAuction(player, tile);
        break;
      default:
        break;
    }
  }

  /**
   * 处理抽奖
   * @param {Player} player - 玩家
   */
  handleLottery(player) {
    this.emit('requestExtraRoll', { player, type: 'lottery' });
  }

  /**
   * 处理投资
   * @param {Player} player - 玩家
   * @param {object} tile - 格子配置
   */
  handleInvest(player, tile) {
    const investAmount = tile.investAmount || 100;
    if (player.money < investAmount) {
      this.emit('investFailed', { player, reason: '资金不足' });
      return;
    }

    this.payPlayer(player, investAmount);
    const won = Math.random() < (tile.winChance || 0.5);
    if (won) {
      const winAmount = tile.winAmount || 200;
      player.addMoney(winAmount);
      this.emit('investResult', { player, won: true, invested: investAmount, received: winAmount });
    } else {
      this.emit('investResult', { player, won: false, invested: investAmount, received: 0 });
    }
  }

  /**
   * 处理保险
   * @param {Player} player - 玩家
   * @param {object} tile - 格子配置
   */
  handleInsurance(player, tile) {
    const cost = tile.cost || 50;
    if (player.money < cost) {
      this.emit('insuranceFailed', { player, reason: '资金不足' });
      return;
    }

    this.payPlayer(player, cost);
    player.insuranceActive = true;
    this.emit('insurance', { player, cost });
  }

  /**
   * 处理慈善
   * @param {Player} player - 玩家
   * @param {object} tile - 格子配置
   */
  handleCharity(player, tile) {
    const cost = tile.cost || 100;
    if (player.money < cost) {
      this.emit('charityFailed', { player, reason: '资金不足' });
      return;
    }

    this.payPlayer(player, cost);
    player.hasGetOutOfJailCard = true;
    this.emit('charity', { player, cost, reward: '出狱卡' });
  }

  /**
   * 处理股票市场
   * @param {Player} player - 玩家
   * @param {object} tile - 格子配置
   */
  handleStockMarket(player, tile) {
    const min = tile ? tile.min : -100;
    const max = tile ? tile.max : 200;
    const change = randInt(min, max);
    if (change > 0) {
      player.addMoney(change);
    } else if (change < 0) {
      this.payPlayer(player, Math.abs(change));
    }
    this.emit('stockMarket', { player, change });
  }

  /**
   * 处理彩票
   * @param {Player} player - 玩家
   * @param {object} tile - 格子配置
   */
  handleLotteryTicket(player, tile) {
    const cost = tile.cost || 10;
    if (player.money < cost) {
      this.emit('lotteryTicketFailed', { player, reason: '资金不足' });
      return;
    }

    this.payPlayer(player, cost);
    const won = Math.random() < (tile.winChance || 0.1);
    if (won) {
      const winAmount = tile.winAmount || 1000;
      player.addMoney(winAmount);
      this.emit('lotteryTicket', { player, won: true, cost, prize: winAmount });
    } else {
      this.emit('lotteryTicket', { player, won: false, cost, prize: 0 });
    }
  }

  /**
   * 处理赌场
   * @param {Player} player - 玩家
   */
  handleCasino(player) {
    const cost = 50;
    if (player.money < cost) {
      this.emit('casinoFailed', { player, reason: '资金不足' });
      return;
    }

    this.payPlayer(player, cost);
    this.emit('requestExtraRoll', { player, type: 'casino', cost });
  }

  /**
   * 处理银行利息
   * @param {Player} player - 玩家
   * @param {object} tile - 格子配置
   */
  handleBankInterest(player, tile) {
    const amount = tile.amount || 100;
    player.addMoney(amount);
    this.emit('bankInterest', { player, amount });
  }

  /**
   * 处理拍卖行
   * @param {Player} player - 玩家
   * @param {object} tile - 格子配置
   */
  handleAuction(player, tile) {
    const fee = tile.fee || 50;
    const paidAmount = this.payPlayer(player, fee);
    this.emit('auctionFee', { player, amount: paidAmount, requestedAmount: fee });
  }

  /**
   * 执行卡牌效果
   * @param {Player} player - 玩家
   * @param {object} card - 卡牌
   */
  executeCard(player, card) {
    switch (card.effect) {
      case 'collect_money':
        if (card.perPlayer) {
          let amount = 0;
          this.players.forEach(p => {
            if (p.id !== player.id) {
              amount += this.payPlayer(p, card.amount);
            }
          });
          player.addMoney(amount);
        } else {
          player.addMoney(card.amount);
        }
        break;
      case 'pay_money':
        this.bank.addMoney(this.payPlayer(player, card.amount));
        break;
      case 'move_to':
        if (card.target === 'nearest_transport') {
          this.moveToNearestTransport(player);
        } else {
          // 卡牌配置使用文档位置（1-40），运行时 position 使用数组索引（0-39）。
          const targetPosition = card.target - 1;
          const steps = ((targetPosition - player.position) % this.board.size + this.board.size) % this.board.size;
          this.movePlayer(player, steps);
        }
        break;
      case 'move_steps':
        this.movePlayer(player, card.steps);
        break;
      case 'get_out_of_jail':
        player.hasGetOutOfJailCard = true;
        break;
      case 'go_to_jail':
        this.sendToJail(player);
        break;
    }
  }

  /**
   * 移动到最近的交通设施
   * @param {Player} player - 玩家
   */
  moveToNearestTransport(player) {
    let nearest = TRANSPORT_POSITIONS[0];
    let minDist = Infinity;

    TRANSPORT_POSITIONS.forEach(pos => {
      let dist = (pos - player.position + this.board.size) % this.board.size;
      if (dist === 0) dist = this.board.size; // 如果恰好在上面，绕一圈
      if (dist < minDist) {
        minDist = dist;
        nearest = pos;
      }
    });

    const steps = minDist;
    this.movePlayer(player, steps);

    const tile = this.board.getTile(player.position);
    const owner = this.findPropertyOwner(tile.id);
    if (owner && owner.id !== player.id) {
      const bonusRent = this.calculateTransportRent(tile, owner);
      const paidAmount = this.payPlayer(player, bonusRent);
      owner.addMoney(paidAmount);
      this.emit('payRent', { player, owner, amount: paidAmount, requestedAmount: bonusRent, tile });
    }
  }

  /**
   * 支付指定金额；资金不足时支付剩余现金并破产。
   * @param {Player} player - 付款玩家
   * @param {number} amount - 应付金额
   * @returns {number} 实际支付金额
   */
  payPlayer(player, amount) {
    const wasBankrupt = player.isBankrupt;
    const available = Math.max(player.money, 0);
    const paidAmount = Math.min(available, amount);
    player.payMoney(amount);
    if (!wasBankrupt && player.isBankrupt) {
      this.emit('playerBankrupt', { player });
    }
    return paidAmount;
  }

  /**
   * 送玩家进监狱
   * @param {Player} player - 玩家
   */
  sendToJail(player) {
    player.goToJail();
    this.emit('goToJail', { player });
  }

  /**
   * 处理监狱回合
   * @param {Player} player - 玩家
   * @returns {object} 处理结果
   */
  handleJailTurn(player) {
    player.jailTurns++;

    if (player.jailTurns >= 3) {
      // 3回合后强制出狱
      player.getOutOfJail();
      this.emit('getOutOfJail', { player, method: 'force' });
      // 出狱后掷骰，移动仍由 UI 流程统一触发，避免重复移动。
      const result = this.dice.roll();
      this.emit('diceRoll', { player, result });
      return { ...result, escaped: true };
    }

    // 仍在狱中，跳过回合
    this.emit('jailWait', { player, turnsLeft: 3 - player.jailTurns });
    return { escaped: false, skipMove: true };
  }

  /**
   * 购买地产
   * @param {Player} player - 玩家
   * @param {object} tile - 格子配置
   * @returns {boolean} 是否成功
   */
  buyProperty(player, tile) {
    if (player.money < tile.price) {
      return false;
    }

    player.payMoney(tile.price);

    // 根据格子类型添加到对应的数组
    if (tile.type === 'transport') {
      player.addTransport(tile);
    } else if (tile.type === 'utility') {
      player.addUtility(tile);
    } else {
      player.addProperty(tile);
    }

    this.emit('buyProperty', { player, tile });

    return true;
  }

  /**
   * 计算租金
   * @param {object} tile - 格子配置
   * @param {Player} owner - 地产所有者
   * @returns {number} 租金
   */
  calculateRent(tile, owner) {
    const property = owner.getProperty(tile.id);
    let multiplier = 1;

    if (property.hotel) {
      multiplier = 6;
    } else if (property.houses) {
      multiplier = property.houses + 1;
    }

    let rent = tile.baseRent * multiplier;

    // 检查垄断
    if (owner.hasMonopoly(tile.color)) {
      rent *= 2;
    }

    return rent;
  }

  /**
   * 计算交通设施租金
   * @param {object} tile - 格子配置
   * @param {Player} owner - 所有者
   * @returns {number} 租金
   */
  calculateTransportRent(tile, owner) {
    const transportCount = owner.getTransportCount();
    const rentTable = { 1: 25, 2: 50, 3: 100, 4: 200 };
    return rentTable[transportCount] || 25;
  }

  /**
   * 计算公共设施租金
   * @param {object} tile - 格子配置
   * @param {Player} owner - 所有者
   * @param {number} diceResult - 骰子点数
   * @returns {number} 租金
   */
  calculateUtilityRent(tile, owner, diceResult) {
    const utilityCount = owner.getUtilityCount();
    const multiplier = utilityCount === 2 ? 10 : 4;
    return diceResult * multiplier;
  }

  /**
   * 查找地产所有者
   * @param {number} tileId - 格子ID
   * @returns {Player|null} 所有者
   */
  findPropertyOwner(tileId) {
    return this.players.find(player => player.ownsProperty(tileId)) || null;
  }

  /**
   * 检查游戏是否结束
   * @returns {boolean} 是否结束
   */
  checkGameEnd() {
    const activePlayers = this.players.filter(p => !p.isBankrupt);
    return activePlayers.length <= 1;
  }

  /**
   * 结束游戏
   */
  endGame() {
    this.status = GAME_STATUS.FINISHED;
    this.winner = this.players.find(p => !p.isBankrupt);
    this.emit('gameEnd', { winner: this.winner });
  }

  /**
   * 完成额外掷骰（赌场/彩票站）
   * @param {Player} player - 玩家
   * @param {number} diceValue - 骰子点数（1-6）
   * @param {string} type - 类型 'casino' | 'lottery'
   */
  completeExtraRoll(player, diceValue, type) {
    if (type === 'casino') {
      const cost = 50;
      let prize = 0;
      if (diceValue >= 5) {
        prize = 200;
      } else if (diceValue >= 3) {
        prize = 100;
      }
      if (prize > 0) {
        player.addMoney(prize);
      }
      this.emit('casino', { player, diceResult: diceValue, cost, prize });
    } else if (type === 'lottery') {
      const amount = diceValue * (200 / 6);
      const roundedAmount = Math.round(amount / 10) * 10;
      player.addMoney(roundedAmount);
      this.emit('lottery', { player, amount: roundedAmount, diceResult: diceValue });
    }
  }

  /**
   * 订阅事件
   * @param {string} event - 事件名称
   * @param {function} callback - 回调函数
   */
  on(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  /**
   * 发送事件
   * @param {string} event - 事件名称
   * @param {object} data - 事件数据
   */
  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  }

  /**
   * 获取游戏状态
   * @returns {object} 游戏状态
   */
  getState() {
    return {
      status: this.status,
      currentPlayerIndex: this.currentPlayerIndex,
      turnCount: this.turnCount,
      players: this.players.map(p => p.getState()),
      winner: this.winner ? this.winner.getState() : null,
    };
  }
}
