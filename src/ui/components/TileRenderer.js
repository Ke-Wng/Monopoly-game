/**
 * 格子渲染器
 * 渲染单个棋盘格子
 */

import { TILE_TYPES, PROPERTY_COLORS } from '../../config/boardConfig.js';

// 颜色映射
const COLOR_MAP = {
  [PROPERTY_COLORS.BROWN]: '#8B4513',
  [PROPERTY_COLORS.LIGHT_BLUE]: '#87CEEB',
  [PROPERTY_COLORS.PINK]: '#FF69B4',
  [PROPERTY_COLORS.ORANGE]: '#FF8C00',
  [PROPERTY_COLORS.RED]: '#DC143C',
  [PROPERTY_COLORS.YELLOW]: '#FFD700',
  [PROPERTY_COLORS.GREEN]: '#228B22',
  [PROPERTY_COLORS.DARK_BLUE]: '#191970',
  [PROPERTY_COLORS.PURPLE]: '#9370DB',
  [PROPERTY_COLORS.GOLD]: '#DAA520',
  [PROPERTY_COLORS.SILVER]: '#C0C0C0',
};

export class TileRenderer {
  /**
   * 渲染格子
   * @param {object} tile - 格子配置
   * @param {number} position - 位置索引
   * @param {string} positionClass - 位置样式类
   * @param {Array} players - 在该位置的玩家列表
   * @param {boolean} isCurrentPosition - 是否是当前玩家位置
   * @returns {HTMLElement} 格子元素
   */
  static render(tile, position, positionClass, players = [], isCurrentPosition = false) {
    const el = document.createElement('div');
    el.className = `tile ${positionClass} tile-${tile.type}`;
    el.dataset.tileId = tile.id;
    el.dataset.position = position;

    if (isCurrentPosition) {
      el.classList.add('current-position');
    }

    // 颜色条（地产）
    if (tile.type === TILE_TYPES.PROPERTY && tile.color) {
      const colorBar = document.createElement('div');
      colorBar.className = 'tile-color-bar';
      colorBar.style.backgroundColor = COLOR_MAP[tile.color] || '#999';
      el.appendChild(colorBar);
    }

    // 格子名称
    const nameEl = document.createElement('div');
    nameEl.className = 'tile-name';
    nameEl.textContent = this.getShortName(tile);
    el.appendChild(nameEl);

    // 价格（地产/交通/公共设施）
    if (tile.price) {
      const priceEl = document.createElement('div');
      priceEl.className = 'tile-price';
      priceEl.textContent = `¥${tile.price}`;
      el.appendChild(priceEl);
    }

    // 玩家棋子
    if (players.length > 0) {
      const piecesContainer = document.createElement('div');
      piecesContainer.className = 'tile-pieces';
      players.forEach(player => {
        const piece = document.createElement('div');
        piece.className = 'player-piece';
        piece.style.backgroundColor = player.color;
        piece.title = player.name;
        piecesContainer.appendChild(piece);
      });
      el.appendChild(piecesContainer);
    }

    return el;
  }

  /**
   * 获取格子短名称
   * @param {object} tile - 格子配置
   * @returns {string} 短名称
   */
  static getShortName(tile) {
    const name = tile.name;
    // 对于长名称，取前2-3个字
    if (name.length > 4) {
      return name.substring(0, 3);
    }
    return name;
  }
}
