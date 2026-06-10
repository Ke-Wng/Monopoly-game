/**
 * 工具函数测试
 */

import { describe, it, expect } from 'vitest';
import {
  randInt,
  rollDice,
  deepClone,
  formatMoney,
  shuffle,
  isValidPlayerCount,
  calculateRent,
  checkMonopoly,
  calculateTotalAssets,
} from '../../src/utils/helpers.js';

describe('helpers', () => {
  describe('randInt', () => {
    it('should return random integer within range', () => {
      for (let i = 0; i < 100; i++) {
        const result = randInt(1, 6);
        expect(result).toBeGreaterThanOrEqual(1);
        expect(result).toBeLessThanOrEqual(6);
        expect(Number.isInteger(result)).toBe(true);
      }
    });
  });

  describe('rollDice', () => {
    it('should roll dice with default parameters', () => {
      const result = rollDice();
      expect(result.results.length).toBe(1);
      expect(result.total).toBeGreaterThanOrEqual(1);
      expect(result.total).toBeLessThanOrEqual(6);
      expect(result.isDouble).toBe(false);
    });

    it('should roll dice with custom parameters', () => {
      const result = rollDice(3, 4);
      expect(result.results.length).toBe(3);
      expect(result.total).toBeGreaterThanOrEqual(3);
      expect(result.total).toBeLessThanOrEqual(12);
    });

    it('should detect double when rolling two dice explicitly', () => {
      let foundDouble = false;
      for (let i = 0; i < 100; i++) {
        const result = rollDice(2, 6);
        if (result.isDouble) {
          foundDouble = true;
          expect(result.results[0]).toBe(result.results[1]);
          break;
        }
      }
      expect(foundDouble).toBe(true);
    });
  });

  describe('deepClone', () => {
    it('should deep clone object', () => {
      const obj = { a: 1, b: { c: 2 } };
      const cloned = deepClone(obj);
      expect(cloned).toEqual(obj);
      expect(cloned).not.toBe(obj);
      expect(cloned.b).not.toBe(obj.b);
    });

    it('should deep clone array', () => {
      const arr = [1, [2, 3]];
      const cloned = deepClone(arr);
      expect(cloned).toEqual(arr);
      expect(cloned).not.toBe(arr);
      expect(cloned[1]).not.toBe(arr[1]);
    });
  });

  describe('formatMoney', () => {
    it('should format money correctly', () => {
      expect(formatMoney(1000)).toBe('¥1,000');
      expect(formatMoney(1500)).toBe('¥1,500');
      expect(formatMoney(0)).toBe('¥0');
    });
  });

  describe('shuffle', () => {
    it('should shuffle array', () => {
      const arr = [1, 2, 3, 4, 5];
      const shuffled = shuffle(arr);
      expect(shuffled.length).toBe(arr.length);
      expect(shuffled).not.toBe(arr);
      // 注意：这个测试有极小概率会失败，因为洗牌后可能保持原顺序
    });
  });

  describe('isValidPlayerCount', () => {
    it('should return true for valid player count', () => {
      expect(isValidPlayerCount(2)).toBe(true);
      expect(isValidPlayerCount(3)).toBe(true);
      expect(isValidPlayerCount(4)).toBe(true);
      expect(isValidPlayerCount(5)).toBe(true);
      expect(isValidPlayerCount(6)).toBe(true);
    });

    it('should return false for invalid player count', () => {
      expect(isValidPlayerCount(1)).toBe(false);
      expect(isValidPlayerCount(7)).toBe(false);
    });
  });

  describe('calculateRent', () => {
    it('should calculate rent correctly', () => {
      expect(calculateRent(10, 1)).toBe(10);
      expect(calculateRent(10, 2)).toBe(20);
      expect(calculateRent(10, 1, true)).toBe(20);
      expect(calculateRent(10, 2, true)).toBe(40);
    });
  });

  describe('checkMonopoly', () => {
    it('should return true for monopoly', () => {
      const properties = [
        { color: 'brown' },
        { color: 'brown' },
        { color: 'brown' },
      ];
      expect(checkMonopoly(properties, 'brown')).toBe(true);
    });

    it('should return false for no monopoly', () => {
      const properties = [
        { color: 'brown' },
        { color: 'brown' },
      ];
      expect(checkMonopoly(properties, 'brown')).toBe(false);
    });
  });

  describe('calculateTotalAssets', () => {
    it('should calculate total assets correctly', () => {
      const player = {
        money: 1000,
        properties: [
          { price: 100, houses: 2, buildCost: 50 },
          { price: 200, hotel: true, buildCost: 100 },
        ],
        transports: [{ price: 200 }],
        utilities: [{ price: 150 }],
      };
      const total = calculateTotalAssets(player);
      expect(total).toBe(1000 + 100 + 2 * 50 + 200 + 100 + 200 + 150);
    });
  });
});
