/**
 * Game 类测试
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Game } from '../../src/core/Game.js';
import { GameManager } from '../../src/ui/GameManager.js';
import { GAME_STATUS } from '../../src/config/gameConfig.js';
import {
  JAIL_POSITION,
  SCENIC_CONFIG,
} from '../../src/config/boardConfig.js';

describe('Game', () => {
  let game;

  beforeEach(() => {
    game = new Game();
  });

  describe('constructor', () => {
    it('should create a new game instance', () => {
      expect(game).toBeDefined();
      expect(game.status).toBe(GAME_STATUS.WAITING);
      expect(game.players).toEqual([]);
      expect(game.currentPlayerIndex).toBe(0);
      expect(game.turnCount).toBe(0);
    });
  });

  describe('init', () => {
    it('should initialize game with correct player count', () => {
      game.init(4);
      expect(game.players.length).toBe(4);
      expect(game.status).toBe(GAME_STATUS.PLAYING);
    });

    it('should set correct initial money for each player count', () => {
      game.init(2);
      expect(game.players[0].money).toBe(2000);
      expect(game.players[1].money).toBe(2000);

      game.init(4);
      expect(game.players[0].money).toBe(1500);
      expect(game.players[3].money).toBe(1500);
    });

    it('should throw error for invalid player count', () => {
      expect(() => game.init(1)).toThrow();
      expect(() => game.init(7)).toThrow();
    });

    it('should emit gameInit event', () => {
      let eventFired = false;
      game.on('gameInit', () => {
        eventFired = true;
      });
      game.init(4);
      expect(eventFired).toBe(true);
    });
  });

  describe('getCurrentPlayer', () => {
    it('should return current player', () => {
      game.init(4);
      const player = game.getCurrentPlayer();
      expect(player).toBeDefined();
      expect(player.id).toBe(0);
    });
  });

  describe('nextTurn', () => {
    it('should switch to next player', () => {
      game.init(4);
      game.nextTurn();
      expect(game.currentPlayerIndex).toBe(1);
    });

    it('should wrap around to first player', () => {
      game.init(4);
      game.currentPlayerIndex = 3;
      game.nextTurn();
      expect(game.currentPlayerIndex).toBe(0);
    });

    it('should increment turn count', () => {
      game.init(4);
      game.nextTurn();
      expect(game.turnCount).toBe(1);
    });

    it('should emit turnChange event', () => {
      game.init(4);
      let eventFired = false;
      game.on('turnChange', () => {
        eventFired = true;
      });
      game.nextTurn();
      expect(eventFired).toBe(true);
    });

    it('should skip bankrupt players', () => {
      game.init(4);
      game.players[1].isBankrupt = true;

      game.nextTurn();

      expect(game.currentPlayerIndex).toBe(2);
    });

    it('should end the game before advancing when only one player remains active', () => {
      game.init(4);
      game.players[1].isBankrupt = true;
      game.players[2].isBankrupt = true;
      game.players[3].isBankrupt = true;

      let winner = null;
      game.on('gameEnd', (data) => {
        winner = data.winner;
      });

      game.nextTurn();

      expect(game.status).toBe(GAME_STATUS.FINISHED);
      expect(game.winner).toBe(game.players[0]);
      expect(winner).toBe(game.players[0]);
      expect(game.currentPlayerIndex).toBe(0);
    });
  });

  describe('rollDice', () => {
    it('should return dice result', () => {
      game.init(4);
      const result = game.rollDice();
      expect(result).toBeDefined();
      expect(result.results).toBeDefined();
      expect(result.total).toBeGreaterThanOrEqual(1);
      expect(result.total).toBeLessThanOrEqual(6);
    });

    it('should emit diceRoll event', () => {
      game.init(4);
      let eventFired = false;
      game.on('diceRoll', () => {
        eventFired = true;
      });
      game.rollDice();
      expect(eventFired).toBe(true);
    });
  });

  describe('movePlayer', () => {
    it('should move player correctly', () => {
      game.init(4);
      const player = game.getCurrentPlayer();
      game.movePlayer(player, 5);
      expect(player.position).toBe(5);
    });

    it('should wrap around the board', () => {
      game.init(4);
      const player = game.getCurrentPlayer();
      player.position = 38;
      game.movePlayer(player, 5);
      expect(player.position).toBe(3);
    });

    it('should emit playerMove event', () => {
      game.init(4);
      const player = game.getCurrentPlayer();
      let eventFired = false;
      game.on('playerMove', () => {
        eventFired = true;
      });
      game.movePlayer(player, 5);
      expect(eventFired).toBe(true);
    });
  });

  describe('buyProperty', () => {
    it('should buy property if player has enough money', () => {
      game.init(4);
      const player = game.getCurrentPlayer();
      const tile = {
        id: 2,
        name: '老街坊',
        type: 'property',
        price: 60,
      };
      const result = game.buyProperty(player, tile);
      expect(result).toBe(true);
      expect(player.money).toBe(1440);
      expect(player.properties.length).toBe(1);
    });

    it('should not buy property if player does not have enough money', () => {
      game.init(4);
      const player = game.getCurrentPlayer();
      player.money = 50;
      const tile = {
        id: 2,
        name: '老街坊',
        type: 'property',
        price: 60,
      };
      const result = game.buyProperty(player, tile);
      expect(result).toBe(false);
      expect(player.money).toBe(50);
      expect(player.properties.length).toBe(0);
    });

    it('should emit buyProperty event', () => {
      game.init(4);
      const player = game.getCurrentPlayer();
      const tile = {
        id: 2,
        name: '老街坊',
        type: 'property',
        price: 60,
      };
      let eventFired = false;
      game.on('buyProperty', () => {
        eventFired = true;
      });
      game.buyProperty(player, tile);
      expect(eventFired).toBe(true);
    });
  });

  describe('payment settlement', () => {
    it('should only transfer the cash a bankrupt player can actually pay as rent', () => {
      game.init(4);
      const owner = game.players[0];
      const payer = game.players[1];
      const tile = game.board.getTileById(2);

      game.buyProperty(owner, tile);
      payer.money = 1;
      owner.money = 1000;

      game.handleProperty(payer, tile);

      expect(payer.money).toBe(0);
      expect(payer.isBankrupt).toBe(true);
      expect(owner.money).toBe(1001);
    });

    it('should emit playerBankrupt once when a player cannot pay', () => {
      game.init(4);
      const player = game.players[1];
      player.money = 10;

      let bankruptEvents = 0;
      game.on('playerBankrupt', () => {
        bankruptEvents++;
      });

      expect(game.payPlayer(player, 20)).toBe(10);
      expect(game.payPlayer(player, 20)).toBe(0);
      expect(bankruptEvents).toBe(1);
    });
  });

  describe('card movement', () => {
    it('should move to document position 1 when card targets GO', () => {
      game.init(4);
      const player = game.getCurrentPlayer();
      player.position = 10;
      player.money = 1500;

      game.executeCard(player, { effect: 'move_to', target: 1 });

      expect(player.position).toBe(0);
      expect(player.money).toBe(1700);
    });

    it('should move to nearest transport and pay double rent when owned', () => {
      game.init(4);
      const owner = game.players[0];
      const player = game.players[1];
      const station = game.board.getTile(16);

      game.buyProperty(owner, station);
      player.position = 13;
      player.money = 1500;
      owner.money = 1300;

      game.executeCard(player, { effect: 'move_to', target: 'nearest_transport' });

      expect(player.position).toBe(16);
      expect(player.money).toBe(1450);
      expect(owner.money).toBe(1350);
    });
  });

  describe('jail', () => {
    it('should send player to the jail position', () => {
      game.init(4);
      const player = game.getCurrentPlayer();

      game.sendToJail(player);

      expect(player.isInJail).toBe(true);
      expect(player.position).toBe(JAIL_POSITION);
    });

    it('should not move the player while waiting in jail', () => {
      game.init(4);
      const player = game.getCurrentPlayer();
      game.sendToJail(player);

      const result = game.rollDice();

      expect(result.skipMove).toBe(true);
      expect(player.position).toBe(JAIL_POSITION);
      expect(player.jailTurns).toBe(1);
    });
  });

  describe('building', () => {
    it('should require even building across a monopoly group', () => {
      game.init(4);
      const manager = new GameManager(game, () => {});
      const player = game.getCurrentPlayer();

      [2, 4].forEach(id => game.buyProperty(player, game.board.getTileById(id)));

      expect(manager.buildHouse(2)).toBe(true);
      expect(manager.getBuildAction(2)).toBeNull();
      expect(manager.getBuildAction(4)).toBeDefined();
    });

    it('should upgrade to hotel after all properties have four houses', () => {
      game.init(4);
      const manager = new GameManager(game, () => {});
      const player = game.getCurrentPlayer();
      player.money = 5000;

      [2, 4].forEach(id => game.buyProperty(player, game.board.getTileById(id)));
      for (let round = 0; round < 4; round++) {
        [2, 4].forEach(id => {
          expect(manager.buildHouse(id)).toBe(true);
        });
      }

      expect(manager.getBuildAction(2)?.type).toBe('hotel');
      expect(manager.buildHouse(2)).toBe(true);
      expect(player.getProperty(2).hotel).toBe(true);
    });
  });

  describe('checkGameEnd', () => {
    it('should return true when only one player is not bankrupt', () => {
      game.init(4);
      game.players[0].isBankrupt = true;
      game.players[1].isBankrupt = true;
      game.players[2].isBankrupt = true;
      expect(game.checkGameEnd()).toBe(true);
    });

    it('should return false when more than one player is not bankrupt', () => {
      game.init(4);
      game.players[0].isBankrupt = true;
      expect(game.checkGameEnd()).toBe(false);
    });
  });

  describe('handleScenic', () => {
    it('should do nothing for free scenic spots (PARK at 故宫)', () => {
      game.init(4);
      const player = game.getCurrentPlayer();
      player.money = 1500;
      const tile = game.board.getTile(9);

      game.handleScenic(player, tile);

      expect(player.money).toBe(1500);
    });

    it('should do nothing for free scenic spots (LIBRARY at 外滩)', () => {
      game.init(4);
      const player = game.getCurrentPlayer();
      player.money = 1500;
      const tile = game.board.getTile(36);

      game.handleScenic(player, tile);

      expect(player.money).toBe(1500);
    });

    it('should charge player at expense-type scenic spots (MUSEUM at 长城)', () => {
      game.init(4);
      const player = game.getCurrentPlayer();
      player.money = 1500;
      const tile = game.board.getTile(25);

      game.handleScenic(player, tile);

      expect(player.money).toBe(1500 + SCENIC_CONFIG.MUSEUM.income);
    });

    it('should charge player at expense-type scenic spots (STADIUM at 黄山)', () => {
      game.init(4);
      const player = game.getCurrentPlayer();
      player.money = 1500;
      const tile = game.board.getTile(34);

      game.handleScenic(player, tile);

      const cost = Math.abs(SCENIC_CONFIG.STADIUM.income);
      expect(player.money).toBe(1500 - cost);
    });

    it('should only charge what player can afford at expense scenic', () => {
      game.init(4);
      const player = game.getCurrentPlayer();
      player.money = 30;
      const tile = game.board.getTile(34);

      game.handleScenic(player, tile);

      expect(player.money).toBe(0);
      expect(player.isBankrupt).toBe(true);
    });
  });

  describe('handleOtherTile', () => {
    it('should handle lottery tile (彩票站 at 10)', () => {
      game.init(4);
      const player = game.getCurrentPlayer();
      player.money = 500;
      const tile = game.board.getTile(10);
      let requestFired = false;
      let lotteryFired = false;

      game.on('requestExtraRoll', (data) => {
        expect(data.player).toBe(player);
        expect(data.type).toBe('lottery');
        requestFired = true;
      });

      game.on('lottery', (data) => {
        expect(data.player).toBe(player);
        expect(data.amount).toBeGreaterThanOrEqual(0);
        lotteryFired = true;
      });

      game.handleOtherTile(player, tile);
      expect(requestFired).toBe(true);

      // complete the roll
      game.completeExtraRoll(player, 3, 'lottery');
      expect(lotteryFired).toBe(true);
      expect(player.money).toBeGreaterThan(500);
    });

    it('should handle stock market tile (股票交易所 at 26)', () => {
      game.init(4);
      const player = game.getCurrentPlayer();
      player.money = 500;
      const tile = game.board.getTile(26);
      let eventFired = false;

      game.on('stockMarket', () => {
        eventFired = true;
      });

      game.handleOtherTile(player, tile);
      expect(eventFired).toBe(true);
    });
  });

  describe('rollDice race-condition guard', () => {
    it('should set hasRolledThisTurn = true after a successful roll', () => {
      game.init(4);
      const manager = new GameManager(game, () => {});

      const result = manager.rollDice();
      expect(result).toBeDefined();
      expect(manager.hasRolledThisTurn).toBe(true);
    });

    it('should not set hasRolledThisTurn when rollDice fails', () => {
      // Game not initialized → rollDice should return null
      const manager = new GameManager(game, () => {});
      const result = manager.rollDice();
      expect(result).toBeNull();
      expect(manager.hasRolledThisTurn).toBe(false);
    });
  });

  describe('getState', () => {
    it('should return game state', () => {
      game.init(4);
      const state = game.getState();
      expect(state).toBeDefined();
      expect(state.status).toBe(GAME_STATUS.PLAYING);
      expect(state.players.length).toBe(4);
      expect(state.turnCount).toBe(0);
    });
  });
});
