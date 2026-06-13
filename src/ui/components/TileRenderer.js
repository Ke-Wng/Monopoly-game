/**
 * 格子渲染器
 * 渲染单个棋盘格子 - 卡通风格增强版
 */

import { TILE_TYPES, PROPERTY_COLORS } from '../../config/boardConfig.js';

// 颜色映射
const COLOR_MAP = {
  [PROPERTY_COLORS.BROWN]: '#A0522D',
  [PROPERTY_COLORS.LIGHT_BLUE]: '#5DADE2',
  [PROPERTY_COLORS.PINK]: '#E84393',
  [PROPERTY_COLORS.ORANGE]: '#E67E22',
  [PROPERTY_COLORS.RED]: '#E74C3C',
  [PROPERTY_COLORS.YELLOW]: '#F1C40F',
  [PROPERTY_COLORS.GREEN]: '#27AE60',
  [PROPERTY_COLORS.DARK_BLUE]: '#2980B9',
  [PROPERTY_COLORS.PURPLE]: '#9B59B6',
  [PROPERTY_COLORS.GOLD]: '#D4AC0D',
  [PROPERTY_COLORS.SILVER]: '#BDC3C7',
};

// 格子类型图标映射 - 使用 emoji + Phosphor 图标
const TILE_ICONS = {
  [TILE_TYPES.START]: '⭐',
  [TILE_TYPES.JAIL]: '🔒',
  [TILE_TYPES.FREE_PARKING]: '🅿️',
  [TILE_TYPES.GO_TO_JAIL]: '👮',
  [TILE_TYPES.CHANCE]: '❓',
  [TILE_TYPES.FATE]: '🌟',
  [TILE_TYPES.TAX]: '💰',
  [TILE_TYPES.SCENIC]: '🏞️',
  [TILE_TYPES.TRANSPORT]: '🚇',
  [TILE_TYPES.UTILITY]: '⚡',
  [TILE_TYPES.OTHER]: '🔮',
};

// OTHER 类型格子按 effect 的图标映射
const OTHER_EFFECT_ICONS = {
  'lottery': '🎲',
  'invest': '📈',
  'insurance': '🛡️',
  'charity': '💝',
  'stock': '📊',
  'lottery_ticket': '🎫',
  'casino': '🎰',
  'bank_interest': '🏦',
  'auction': '🔨',
};

// Phosphor 图标类名映射
const TILE_ICON_CLASSES = {
  [TILE_TYPES.START]: 'ph-star',
  [TILE_TYPES.JAIL]: 'ph-lock-key',
  [TILE_TYPES.FREE_PARKING]: 'ph-car',
  [TILE_TYPES.GO_TO_JAIL]: 'ph-police-car',
  [TILE_TYPES.CHANCE]: 'ph-question',
  [TILE_TYPES.FATE]: 'ph-sparkle',
  [TILE_TYPES.TAX]: 'ph-coin',
  [TILE_TYPES.SCENIC]: 'ph-tree',
  [TILE_TYPES.TRANSPORT]: 'ph-train',
  [TILE_TYPES.UTILITY]: 'ph-lightning',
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

    // 格子图标
    const icon = this.getTileIcon(tile);
    if (icon) {
      const iconEl = document.createElement('div');
      iconEl.className = 'tile-icon';
      iconEl.textContent = icon;
      el.appendChild(iconEl);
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
        piece.style.borderColor = 'white';
        piece.title = player.name;
        // 显示玩家棋子图标
        if (player.piece) {
          piece.textContent = player.piece;
        }
        piecesContainer.appendChild(piece);
      });
      el.appendChild(piecesContainer);
    }

    // 拥有者标记
    if (tile.owner !== undefined && tile.owner !== null && tile.owner >= 0) {
      const ownerMarker = document.createElement('div');
      ownerMarker.className = 'owner-marker';
      // 颜色会在渲染时由 Board.js 设置
      el.appendChild(ownerMarker);
    }

    // 房屋标记
    if (tile.houses > 0) {
      for (let i = 0; i < tile.houses; i++) {
        const houseMarker = document.createElement('div');
        houseMarker.className = 'house-marker';
        houseMarker.style.right = `${2 + i * 7}px`;
        el.appendChild(houseMarker);
      }
    }
    if (tile.hotel) {
      const hotelMarker = document.createElement('div');
      hotelMarker.className = 'house-marker hotel';
      el.appendChild(hotelMarker);
    }

    // 悬停提示
    const tooltip = document.createElement('div');
    tooltip.className = 'tile-tooltip';
    tooltip.innerHTML = this.getTooltipContent(tile);
    el.appendChild(tooltip);

    return el;
  }

  /**
   * 获取格子图标
   */
  static getTileIcon(tile) {
    // 如果有自定义图标配置
    if (tile.icon) return tile.icon;
    // OTHER 类型按 effect 返回图标
    if (tile.type === TILE_TYPES.OTHER && tile.effect) {
      return OTHER_EFFECT_ICONS[tile.effect] || TILE_ICONS[TILE_TYPES.OTHER];
    }
    // 否则使用类型默认图标
    return TILE_ICONS[tile.type] || '';
  }

  /**
   * 获取格子强调色
   */
  static getTileAccentColor(type) {
    const colors = {
      [TILE_TYPES.START]: '#f1c40f',
      [TILE_TYPES.JAIL]: '#7f8c8d',
      [TILE_TYPES.FREE_PARKING]: '#27ae60',
      [TILE_TYPES.GO_TO_JAIL]: '#e74c3c',
      [TILE_TYPES.CHANCE]: '#e67e22',
      [TILE_TYPES.FATE]: '#9b59b6',
      [TILE_TYPES.TAX]: '#f39c12',
      [TILE_TYPES.SCENIC]: '#2ecc71',
      [TILE_TYPES.TRANSPORT]: '#3498db',
      [TILE_TYPES.UTILITY]: '#95a5a6',
      [TILE_TYPES.PROPERTY]: '#34495e',
    };
    return colors[type] || '#999';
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

  /**
   * 获取悬停提示内容
   */
  static getTooltipContent(tile) {
    let content = `<strong>${tile.name}</strong>`;
    if (tile.type === TILE_TYPES.PROPERTY) {
      content += `<br>价格: ¥${tile.price}`;
      if (tile.rent) {
        content += `<br>租金: ¥${tile.rent}`;
      }
    } else if (tile.price) {
      content += `<br>价格: ¥${tile.price}`;
    }
    return content;
  }
}
