/**
 * 玩家类
 * 管理玩家的状态和资产
 */

import { PLAYER_CONFIG } from '../config/gameConfig.js';
import { JAIL_POSITION, getPropertiesByColor } from '../config/boardConfig.js';
import { calculateTotalAssets } from '../utils/helpers.js';

export class Player {
  constructor(options = {}) {
    this.id = options.id || 0;
    this.name = options.name || `玩家${this.id + 1}`;
    this.money = options.money || 1500;
    this.position = 0;
    this.properties = [];
    this.transports = [];
    this.utilities = [];
    this.isInJail = false;
    this.jailTurns = 0;
    this.hasGetOutOfJailCard = false;
    this.isBankrupt = false;
    this.doubleCount = 0;
    this.insuranceActive = false;
    this.color = PLAYER_CONFIG.COLORS[this.id] || '#000000';
    this.piece = PLAYER_CONFIG.PIECES[this.id] || '●';
  }

  /**
   * 移动玩家
   * @param {number} steps - 移动步数
   * @param {number} boardSize - 棋盘大小
   */
  move(steps, boardSize = 40) {
    if (this.isInJail) return;

    this.position = (this.position + steps) % boardSize;
    if (this.position < 0) {
      this.position += boardSize;
    }
  }

  /**
   * 增加金钱
   * @param {number} amount - 金额
   */
  addMoney(amount) {
    this.money += amount;
  }

  /**
   * 支付金钱
   * @param {number} amount - 金额
   * @returns {boolean} 是否成功
   */
  payMoney(amount) {
    if (this.money < amount) {
      this.money = 0;
      this.isBankrupt = true;
      return false;
    }
    this.money -= amount;
    return true;
  }

  /**
   * 添加地产
   * @param {object} property - 地产配置
   */
  addProperty(property) {
    this.properties.push({
      ...property,
      houses: 0,
      hotel: false,
    });
  }

  /**
   * 添加交通设施
   * @param {object} transport - 交通设施配置
   */
  addTransport(transport) {
    this.transports.push(transport);
  }

  /**
   * 添加公共设施
   * @param {object} utility - 公共设施配置
   */
  addUtility(utility) {
    this.utilities.push(utility);
  }

  /**
   * 检查是否拥有地产
   * @param {number} propertyId - 地产ID
   * @returns {boolean} 是否拥有
   */
  ownsProperty(propertyId) {
    return (
      this.properties.some(p => p.id === propertyId) ||
      this.transports.some(t => t.id === propertyId) ||
      this.utilities.some(u => u.id === propertyId)
    );
  }

  /**
   * 获取地产
   * @param {number} propertyId - 地产ID
   * @returns {object|null} 地产
   */
  getProperty(propertyId) {
    return (
      this.properties.find(p => p.id === propertyId) ||
      this.transports.find(t => t.id === propertyId) ||
      this.utilities.find(u => u.id === propertyId) ||
      null
    );
  }

  /**
   * 检查是否垄断某个颜色组
   * @param {string} color - 颜色组
   * @returns {boolean} 是否垄断
   */
  hasMonopoly(color) {
    const ownedCount = this.properties.filter(p => p.color === color).length;
    const totalCount = getPropertiesByColor(color).length;
    return totalCount > 0 && ownedCount === totalCount;
  }

  /**
   * 获取交通设施数量
   * @returns {number} 数量
   */
  getTransportCount() {
    return this.transports.length;
  }

  /**
   * 获取公共设施数量
   * @returns {number} 数量
   */
  getUtilityCount() {
    return this.utilities.length;
  }

  /**
   * 进入监狱
   */
  goToJail() {
    this.isInJail = true;
    this.position = JAIL_POSITION;
    this.jailTurns = 0;
    this.doubleCount = 0;
  }

  /**
   * 出狱
   */
  getOutOfJail() {
    this.isInJail = false;
    this.jailTurns = 0;
  }

  /**
   * 使用出狱卡
   * @returns {boolean} 是否成功
   */
  useGetOutOfJailCard() {
    if (this.hasGetOutOfJailCard) {
      this.hasGetOutOfJailCard = false;
      this.getOutOfJail();
      return true;
    }
    return false;
  }

  /**
   * 支付保释金
   * @returns {boolean} 是否成功
   */
  payBail() {
    if (this.money >= 50) {
      this.payMoney(50);
      this.getOutOfJail();
      return true;
    }
    return false;
  }

  /**
   * 计算总资产
   * @returns {number} 总资产
   */
  getTotalAssets() {
    return calculateTotalAssets(this);
  }

  /**
   * 获取玩家状态
   * @returns {object} 玩家状态
   */
  getState() {
    return {
      id: this.id,
      name: this.name,
      money: this.money,
      position: this.position,
      properties: this.properties.map(p => ({ ...p })),
      transports: this.transports.map(t => ({ ...t })),
      utilities: this.utilities.map(u => ({ ...u })),
      isInJail: this.isInJail,
      jailTurns: this.jailTurns,
      hasGetOutOfJailCard: this.hasGetOutOfJailCard,
      isBankrupt: this.isBankrupt,
      doubleCount: this.doubleCount,
      insuranceActive: this.insuranceActive,
      color: this.color,
      totalAssets: this.getTotalAssets(),
    };
  }
}
