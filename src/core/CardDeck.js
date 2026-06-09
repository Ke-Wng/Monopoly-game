/**
 * 卡牌系统类
 * 管理命运卡和机会卡
 */

import { FATE_CARDS, CHANCE_CARDS } from '../config/cardConfig.js';
import { shuffle } from '../utils/helpers.js';

export class CardDeck {
  constructor() {
    this.fateDeck = shuffle([...FATE_CARDS]);
    this.chanceDeck = shuffle([...CHANCE_CARDS]);
    this.fateIndex = 0;
    this.chanceIndex = 0;
  }

  /**
   * 抽取命运卡
   * @returns {object} 命运卡
   */
  drawFate() {
    if (this.fateIndex >= this.fateDeck.length) {
      this.fateDeck = shuffle([...FATE_CARDS]);
      this.fateIndex = 0;
    }
    return this.fateDeck[this.fateIndex++];
  }

  /**
   * 抽取机会卡
   * @returns {object} 机会卡
   */
  drawChance() {
    if (this.chanceIndex >= this.chanceDeck.length) {
      this.chanceDeck = shuffle([...CHANCE_CARDS]);
      this.chanceIndex = 0;
    }
    return this.chanceDeck[this.chanceIndex++];
  }

  /**
   * 重置卡牌堆
   */
  reset() {
    this.fateDeck = shuffle([...FATE_CARDS]);
    this.chanceDeck = shuffle([...CHANCE_CARDS]);
    this.fateIndex = 0;
    this.chanceIndex = 0;
  }

  /**
   * 获取卡牌堆状态
   * @returns {object} 卡牌堆状态
   */
  getState() {
    return {
      fateRemaining: this.fateDeck.length - this.fateIndex,
      chanceRemaining: this.chanceDeck.length - this.chanceIndex,
    };
  }
}
