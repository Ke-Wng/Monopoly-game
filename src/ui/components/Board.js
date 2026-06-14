/**
 * 棋盘组件
 * 使用 CSS Grid 渲染 40 个格子的棋盘
 * 布局：12列 × 10行（顶部/底部各12格，左右各8格）
 */

import { TileRenderer } from './TileRenderer.js';
import { Modal } from './Modal.js';

export class Board {
  constructor(gameManager) {
    this.gameManager = gameManager;
    this.element = null;
    this.boardEl = null;
    this.tileModal = new Modal();
    this.landingInfo = null; // { tile, position, extraContent, actions, modalType }
  }

  /**
   * 渲染棋盘
   * @param {HTMLElement} centerContent - 中心区域要显示的内容（信息面板）
   * @returns {HTMLElement} 棋盘元素
   */
  render(centerContent) {
    const wrapper = document.createElement('div');
    wrapper.className = 'board-wrapper';

    const board = document.createElement('div');
    board.className = 'board';

    // 棋盘格子布局（12列 × 10行）
    const layout = this.getGridLayout();

    // 先放置中心区域（透明背景，放信息面板）
    const center = document.createElement('div');
    center.className = 'board-center';
    center.style.gridRow = '2 / 10';
    center.style.gridColumn = '2 / 12';
    if (centerContent) {
      center.appendChild(centerContent);
    }
    board.appendChild(center);

    // 放置四周的格子，使用显式 grid-row/grid-column 定位
    for (const tileInfo of layout) {
      const rawTile = this.gameManager.getTile(tileInfo.position);
      const tile = this.enrichTile(rawTile);
      const players = this.getPlayersAtPosition(tileInfo.position);
      const currentPlayer = this.gameManager.getCurrentPlayer();
      const isCurrentPosition = currentPlayer?.position === tileInfo.position;

      const tileEl = TileRenderer.render(
        tile,
        tileInfo.position,
        tileInfo.positionClass,
        players,
        isCurrentPosition
      );
      // 显式指定网格位置
      tileEl.style.gridRow = tileInfo.row;
      tileEl.style.gridColumn = tileInfo.col;
      tileEl.addEventListener('click', () => {
        // 如果点击当前玩家的落地格子且有待处理操作，弹出带操作的详情弹窗
        if (this.landingInfo && this.landingInfo.position === tileInfo.position) {
          this.showTileInfo(tile, tileInfo.position, this.landingInfo.extraContent, this.landingInfo.actions, this.landingInfo.modalType);
        } else {
          this.showTileInfo(tile, tileInfo.position);
        }
      });
      board.appendChild(tileEl);
    }

    wrapper.appendChild(board);
    this.element = wrapper;
    this.boardEl = board;
    return wrapper;
  }

  /**
   * 获取棋盘网格布局
   * 12列 × 10行 布局
   * 40个格子围绕周长排列：
   *   顶部 12格（位置 0-11）→ 右侧 8格（位置 12-19）→
   *   底部 12格（位置 20-31）← 左侧 8格（位置 32-39）
   */
  getGridLayout() {
    const layout = [];
    const COLS = 12; // 顶部/底部格子数
    const ROWS = 10; // Grid 总行数 = 左右格子数 + 2

    // 顶部：位置 0-11，从左到右（row=1, col=1..12）
    for (let i = 0; i < COLS; i++) {
      layout.push({
        position: i,
        row: 1,
        col: i + 1,
        positionClass: i === 0 || i === COLS - 1 ? 'tile-corner' : 'tile-edge',
      });
    }

    // 右侧：位置 12-19，从上到下（col=12, row=2..9）
    for (let i = 0; i < ROWS - 2; i++) {
      layout.push({
        position: COLS + i,
        row: i + 2,
        col: COLS,
        positionClass: i === ROWS - 3 ? 'tile-corner' : 'tile-edge',
      });
    }

    // 底部：位置 20-31，从右到左（row=10, col=12..1）
    for (let i = 0; i < COLS; i++) {
      layout.push({
        position: COLS + (ROWS - 2) + i,
        row: ROWS,
        col: COLS - i,
        positionClass: i === 0 || i === COLS - 1 ? 'tile-corner' : 'tile-edge',
      });
    }

    // 左侧：位置 32-39，从下到上（col=1, row=9..2）
    for (let i = 0; i < ROWS - 2; i++) {
      layout.push({
        position: COLS + (ROWS - 2) + COLS + i,
        row: ROWS - 1 - i,
        col: 1,
        positionClass: i === 0 || i === ROWS - 3 ? 'tile-corner' : 'tile-edge',
      });
    }

    return layout;
  }

  /**
   * 获取在指定位置的玩家
   */
  getPlayersAtPosition(position) {
    return this.gameManager.getPlayers().filter(p => p.position === position && !p.isBankrupt);
  }

  /**
   * 丰富格子数据：注入所有者、房屋、酒店等运行时状态
   * @param {object} tile - 原始格子配置
   * @returns {object} 丰富后的格子数据
   */
  enrichTile(tile) {
    const enriched = { ...tile };
    const players = this.gameManager.getPlayers();
    for (const player of players) {
      if (player.isBankrupt) continue;
      const prop = player.getProperty(tile.id);
      if (prop) {
        enriched.owner = player.id;
        enriched.ownerName = player.name;
        enriched.ownerColor = player.color;
        enriched.houses = prop.houses || 0;
        enriched.hotel = prop.hotel || false;
        break;
      }
    }
    return enriched;
  }

  /**
   * 显示格子详情
   * @param {object} tile - 格子数据
   * @param {number} position - 位置索引
   * @param {string} extraContent - 额外HTML内容（如卡牌信息、购买提示等）
   * @param {Array} actions - 操作按钮配置 [{text, className, onClick}]
   * @param {string} modalType - 弹窗类型
   */
  showTileInfo(tile, position, extraContent = '', actions = null, modalType = 'default') {
    const content = document.createElement('div');
    let html = `<p style="font-size:18px;font-weight:bold;margin-bottom:8px;">${tile.name}</p>`;

    if (tile.description) {
      html += `<p style="margin-bottom:8px;color:var(--text-secondary);">${tile.description}</p>`;
    }

    html += `<p style="font-size:12px;color:var(--text-secondary);">位置: ${position + 1} / 类型: ${this.getTypeName(tile.type)}</p>`;

    if (tile.price) {
      html += `<p style="margin-top:6px;">价格: <strong>¥${tile.price}</strong></p>`;
    }
    if (tile.baseRent) {
      html += `<p>基础租金: <strong>¥${tile.baseRent}</strong></p>`;
    }
    if (tile.buildCost) {
      html += `<p>建造费用: <strong>¥${tile.buildCost}</strong></p>`;
    }
    if (tile.amount && tile.type === 'tax') {
      html += `<p>税额: <strong>¥${tile.amount}</strong></p>`;
    }

    // 显示拥有者及房产信息
    const owner = this.findTileOwner(tile);
    if (owner) {
      const prop = owner.getProperty(tile.id);
      html += `<p style="margin-top:4px;">拥有者: <strong style="color:${owner.color}">${owner.name}</strong></p>`;

      if (prop) {
        // 建筑信息（仅地产类型）
        if (tile.type === 'property') {
          if (prop.hotel) {
            html += `<p>建筑: 🏨 <strong>酒店</strong></p>`;
          } else if (prop.houses > 0) {
            html += `<p>建筑: ${'🏠'.repeat(prop.houses)} <strong>(${prop.houses}间)</strong></p>`;
          } else {
            html += `<p>建筑: 无</p>`;
          }
        }

        // 当前租金
        if (tile.type === 'property') {
          const currentRent = this.gameManager.game.calculateRent(tile, owner);
          html += `<p>当前租金: <strong style="color:var(--color-danger);">¥${currentRent}</strong></p>`;
        } else if (tile.type === 'transport') {
          const rent = this.gameManager.game.calculateTransportRent(tile, owner);
          html += `<p>当前租金: <strong style="color:var(--color-danger);">¥${rent}</strong></p>`;
        } else if (tile.type === 'utility') {
          html += `<p>当前租金: <strong style="color:var(--color-danger);">¥${owner.getUtilityCount() === 2 ? '10×' : '4×'}骰子点数</strong></p>`;
        }
      }
    }

    // 额外内容（卡牌信息、购买提示等）
    if (extraContent) {
      html += extraContent;
    }

    content.innerHTML = html;

    let buttons;
    if (actions && actions.length > 0) {
      // 有操作按钮时，显示操作按钮 + 关闭按钮
      buttons = [
        ...actions,
        { text: '关闭', className: 'secondary', onClick: () => this.tileModal.hide() },
      ];
    } else {
      // 无操作时，只显示关闭按钮
      buttons = [
        { text: '关闭', className: 'primary', onClick: () => this.tileModal.hide() },
      ];
    }

    this.tileModal.show('格子详情', content, buttons, modalType);
  }

  /**
   * 查找格子拥有者（含交通和公共设施）
   */
  findTileOwner(tile) {
    const players = this.gameManager.getPlayers();
    return players.find(p =>
      !p.isBankrupt &&
      p.ownsProperty(tile.id)
    );
  }

  /**
   * 设置落地信息（用于关闭后再次点击格子时重新弹出）
   */
  setLandingInfo(info) {
    this.landingInfo = info;
  }

  /**
   * 清除落地信息
   */
  clearLandingInfo() {
    this.landingInfo = null;
  }

  /**
   * 获取类型中文名
   */
  getTypeName(type) {
    const names = {
      property: '地产', transport: '交通', utility: '公共设施',
      chance: '机会', fate: '命运', tax: '税务', scenic: '景点',
      other: '特殊', start: '起点', jail: '监狱', free_parking: '免费停车', go_to_jail: '入狱',
    };
    return names[type] || type;
  }

  /**
   * 更新棋盘
   */
  update() {
    if (this.element) {
      const oldElement = this.element;
      const parent = oldElement.parentNode;
      if (parent) {
        // 保留中心区域内容
        const oldCenter = oldElement.querySelector('.board-center');
        const centerContent = oldCenter ? oldCenter.firstChild : null;
        const newElement = this.render(centerContent);
        parent.replaceChild(newElement, oldElement);
      }
    }
  }
}
