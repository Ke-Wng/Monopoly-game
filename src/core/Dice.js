/**
 * 骰子类
 * 管理掷骰子逻辑
 */

import { rollDice } from '../utils/helpers.js';
import { DICE_CONFIG } from '../config/gameConfig.js';

export class Dice {
  constructor() {
    this.lastResult = null;
    this.history = [];
  }

  /**
   * 掷骰子
   * @returns {object} 掷骰结果
   */
  roll() {
    const result = rollDice(DICE_CONFIG.COUNT, DICE_CONFIG.MAX);
    this.lastResult = result;
    this.history.push(result);
    return result;
  }

  /**
   * 获取上次掷骰结果
   * @returns {object|null} 掷骰结果
   */
  getLastResult() {
    return this.lastResult;
  }

  /**
   * 获取掷骰历史
   * @returns {Array} 历史记录
   */
  getHistory() {
    return [...this.history];
  }

  /**
   * 清空历史
   */
  clearHistory() {
    this.history = [];
    this.lastResult = null;
  }

  /**
   * 获取骰子状态
   * @returns {object} 骰子状态
   */
  getState() {
    return {
      lastResult: this.lastResult ? { ...this.lastResult } : null,
      historyLength: this.history.length,
    };
  }
}
