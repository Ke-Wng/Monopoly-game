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
      const tile = this.gameManager.getTile(tileInfo.position);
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
      tileEl.addEventListener('click', () => this.showTileInfo(tile, tileInfo.position));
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
   * 显示格子详情
   */
  showTileInfo(tile, position) {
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

    content.innerHTML = html;

    this.tileModal.show('格子详情', content, [
      { text: '关闭', className: 'primary', onClick: () => this.tileModal.hide() },
    ]);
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
