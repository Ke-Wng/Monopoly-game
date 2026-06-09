/**
 * 应用主控
 * 管理页面切换（setup → game → gameover）
 */

import { Game } from '../core/Game.js';
import { GameManager } from './GameManager.js';
import { GameSetup } from './components/GameSetup.js';
import { GameBoard } from './components/GameBoard.js';
import { GameOver } from './components/GameOver.js';

export class App {
  constructor(root) {
    this.root = root;
    this.currentView = null;
    this.gameManager = null;
  }

  /**
   * 初始化应用
   */
  init() {
    this.showSetup();
  }

  /**
   * 显示游戏设置页面
   */
  showSetup() {
    this.cleanup();
    const setup = new GameSetup((playerCount) => {
      this.showGame(playerCount);
    });
    this.currentView = setup;
    this.root.innerHTML = '';
    this.root.appendChild(setup.render());
  }

  /**
   * 显示游戏主界面
   * @param {number} playerCount - 玩家数量
   */
  showGame(playerCount) {
    this.cleanup();

    const game = new Game();
    game.init(playerCount);

    this.gameManager = new GameManager(game, () => {
      if (this.currentView instanceof GameBoard) {
        this.currentView.update();
      }
    });

    const gameBoard = new GameBoard(this.gameManager, () => {
      this.showGameOver(this.gameManager.game.winner);
    });

    this.currentView = gameBoard;
    this.root.innerHTML = '';
    this.root.appendChild(gameBoard.render());
  }

  /**
   * 显示游戏结束页面
   * @param {object} winner - 获胜者
   */
  showGameOver(winner) {
    this.cleanup();
    const gameOver = new GameOver(winner, () => {
      this.showSetup();
    });
    this.currentView = gameOver;
    this.root.innerHTML = '';
    this.root.appendChild(gameOver.render());
  }

  /**
   * 清理当前视图
   */
  cleanup() {
    if (this.currentView && this.currentView.destroy) {
      this.currentView.destroy();
    }
    this.currentView = null;
  }
}
