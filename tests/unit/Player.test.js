/**
 * Player 类测试
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Player } from '../../src/core/Player.js';
import { JAIL_POSITION } from '../../src/config/boardConfig.js';

describe('Player', () => {
  let player;

  beforeEach(() => {
    player = new Player({ id: 0, name: '测试玩家', money: 1500 });
  });

  describe('constructor', () => {
    it('should create a new player with default values', () => {
      expect(player.id).toBe(0);
      expect(player.name).toBe('测试玩家');
      expect(player.money).toBe(1500);
      expect(player.position).toBe(0);
      expect(player.properties).toEqual([]);
      expect(player.isInJail).toBe(false);
      expect(player.isBankrupt).toBe(false);
    });
  });

  describe('move', () => {
    it('should move player correctly', () => {
      player.move(5);
      expect(player.position).toBe(5);
    });

    it('should wrap around the board', () => {
      player.position = 58;
      player.move(5);
      expect(player.position).toBe(3);
    });

    it('should not move if player is in jail', () => {
      player.isInJail = true;
      player.position = 15;
      player.move(5);
      expect(player.position).toBe(15);
    });
  });

  describe('addMoney', () => {
    it('should add money correctly', () => {
      player.addMoney(200);
      expect(player.money).toBe(1700);
    });
  });

  describe('payMoney', () => {
    it('should pay money correctly', () => {
      const result = player.payMoney(200);
      expect(result).toBe(true);
      expect(player.money).toBe(1300);
    });

    it('should set bankrupt if not enough money', () => {
      player.money = 100;
      const result = player.payMoney(200);
      expect(result).toBe(false);
      expect(player.money).toBe(0);
      expect(player.isBankrupt).toBe(true);
    });
  });

  describe('addProperty', () => {
    it('should add property correctly', () => {
      const property = {
        id: 2,
        name: '老街坊',
        type: 'property',
        price: 60,
      };
      player.addProperty(property);
      expect(player.properties.length).toBe(1);
      expect(player.properties[0].id).toBe(2);
      expect(player.properties[0].houses).toBe(0);
      expect(player.properties[0].hotel).toBe(false);
    });
  });

  describe('ownsProperty', () => {
    it('should return true if player owns property', () => {
      const property = {
        id: 2,
        name: '老街坊',
        type: 'property',
        price: 60,
      };
      player.addProperty(property);
      expect(player.ownsProperty(2)).toBe(true);
    });

    it('should return false if player does not own property', () => {
      expect(player.ownsProperty(2)).toBe(false);
    });
  });

  describe('hasMonopoly', () => {
    it('should return true if player has monopoly', () => {
      player.addProperty({ id: 2, color: 'brown' });
      player.addProperty({ id: 3, color: 'brown' });
      player.addProperty({ id: 4, color: 'brown' });
      expect(player.hasMonopoly('brown')).toBe(true);
    });

    it('should return false if player does not have monopoly', () => {
      player.addProperty({ id: 2, color: 'brown' });
      player.addProperty({ id: 3, color: 'brown' });
      expect(player.hasMonopoly('brown')).toBe(false);
    });
  });

  describe('goToJail', () => {
    it('should send player to jail', () => {
      player.goToJail();
      expect(player.isInJail).toBe(true);
      expect(player.position).toBe(JAIL_POSITION);
      expect(player.jailTurns).toBe(0);
    });
  });

  describe('getOutOfJail', () => {
    it('should release player from jail', () => {
      player.goToJail();
      player.getOutOfJail();
      expect(player.isInJail).toBe(false);
      expect(player.jailTurns).toBe(0);
    });
  });

  describe('useGetOutOfJailCard', () => {
    it('should use get out of jail card', () => {
      player.hasGetOutOfJailCard = true;
      player.goToJail();
      const result = player.useGetOutOfJailCard();
      expect(result).toBe(true);
      expect(player.hasGetOutOfJailCard).toBe(false);
      expect(player.isInJail).toBe(false);
    });

    it('should return false if no get out of jail card', () => {
      player.goToJail();
      const result = player.useGetOutOfJailCard();
      expect(result).toBe(false);
      expect(player.isInJail).toBe(true);
    });
  });

  describe('payBail', () => {
    it('should pay bail and get out of jail', () => {
      player.goToJail();
      const result = player.payBail();
      expect(result).toBe(true);
      expect(player.money).toBe(1450);
      expect(player.isInJail).toBe(false);
    });

    it('should return false if not enough money', () => {
      player.money = 30;
      player.goToJail();
      const result = player.payBail();
      expect(result).toBe(false);
      expect(player.isInJail).toBe(true);
    });
  });

  describe('getState', () => {
    it('should return player state', () => {
      const state = player.getState();
      expect(state).toBeDefined();
      expect(state.id).toBe(0);
      expect(state.name).toBe('测试玩家');
      expect(state.money).toBe(1500);
      expect(state.position).toBe(0);
      expect(state.properties).toEqual([]);
      expect(state.isInJail).toBe(false);
      expect(state.isBankrupt).toBe(false);
    });
  });
});
