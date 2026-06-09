/**
 * 大富翁游戏入口文件
 */

import { App } from './ui/App.js';

// 启动应用
const app = new App(document.getElementById('app'));
app.init();

// 导出核心模块（供测试使用）
export { Game } from './core/Game.js';
export { Player } from './core/Player.js';
export { Board } from './core/Board.js';
export { Dice } from './core/Dice.js';
export { Bank } from './core/Bank.js';
export { CardDeck } from './core/CardDeck.js';
export * from './config/gameConfig.js';
export * from './config/boardConfig.js';
export * from './config/cardConfig.js';
export * from './utils/helpers.js';
