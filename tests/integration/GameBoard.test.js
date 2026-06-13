/**
 * GameBoard 组件集成测试
 */

import { describe, it, expect } from 'vitest';
import { Game } from '../../src/core/Game.js';
import { GameManager } from '../../src/ui/GameManager.js';
import { GameBoard } from '../../src/ui/components/GameBoard.js';

describe('GameBoard', () => {
  it('should invoke the game-over callback when the game ends', () => {
    const game = new Game();
    game.init(4);

    const manager = new GameManager(game, () => {});
    let winner = null;
    const gameBoard = new GameBoard(manager, (data) => {
      winner = data;
    });

    document.body.appendChild(gameBoard.render());

    game.players[1].isBankrupt = true;
    game.players[2].isBankrupt = true;
    game.players[3].isBankrupt = true;
    game.nextTurn();

    expect(winner).toBe(game.players[0]);
  });

  it('should allow a bankrupt current player to end the turn', () => {
    const game = new Game();
    game.init(4);

    const manager = new GameManager(game, () => {});
    const gameBoard = new GameBoard(manager, () => {});

    document.body.appendChild(gameBoard.render());

    game.players[0].isBankrupt = true;
    game.players[0].money = 0;
    gameBoard.update();

    expect(document.body.textContent).toContain('已破产');
    expect([...document.querySelectorAll('button')].some(button => button.textContent.includes('结束回合'))).toBe(true);
  });
});
