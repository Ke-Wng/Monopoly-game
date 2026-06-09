/**
 * 棋盘类
 * 管理棋盘和格子
 */

import { TILES, getTileById } from '../config/boardConfig.js';

export class Board {
  constructor() {
    this.size = TILES.length;
    this.tiles = [...TILES];
  }

  /**
   * 获取格子
   * @param {number} position - 位置
   * @returns {object} 格子配置
   */
  getTile(position) {
    if (position < 0 || position >= this.size) {
      throw new Error(`无效的位置: ${position}`);
    }
    return this.tiles[position];
  }

  /**
   * 根据ID获取格子
   * @param {number} id - 格子ID
   * @returns {object} 格子配置
   */
  getTileById(id) {
    return getTileById(id);
  }

  /**
   * 获取格子位置
   * @param {number} id - 格子ID
   * @returns {number} 位置
   */
  getTilePosition(id) {
    return this.tiles.findIndex(tile => tile.id === id);
  }

  /**
   * 获取所有地产
   * @returns {Array} 地产列表
   */
  getAllProperties() {
    return this.tiles.filter(tile => tile.type === 'property');
  }

  /**
   * 获取所有交通设施
   * @returns {Array} 交通设施列表
   */
  getAllTransports() {
    return this.tiles.filter(tile => tile.type === 'transport');
  }

  /**
   * 获取所有公共设施
   * @returns {Array} 公共设施列表
   */
  getAllUtilities() {
    return this.tiles.filter(tile => tile.type === 'utility');
  }

  /**
   * 获取两个位置之间的距离
   * @param {number} from - 起始位置
   * @param {number} to - 目标位置
   * @returns {number} 距离
   */
  getDistance(from, to) {
    let distance = to - from;
    if (distance < 0) {
      distance += this.size;
    }
    return distance;
  }

  /**
   * 获取棋盘状态
   * @returns {object} 棋盘状态
   */
  getState() {
    return {
      size: this.size,
      tiles: this.tiles.map(tile => ({ ...tile })),
    };
  }
}
