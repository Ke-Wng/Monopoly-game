/**
 * Dice 类测试
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Dice } from '../../src/core/Dice.js';

describe('Dice', () => {
  let dice;

  beforeEach(() => {
    dice = new Dice();
  });

  describe('constructor', () => {
    it('should create a new dice instance', () => {
      expect(dice).toBeDefined();
      expect(dice.lastResult).toBeNull();
      expect(dice.history).toEqual([]);
    });
  });

  describe('roll', () => {
    it('should roll dice and return result', () => {
      const result = dice.roll();
      expect(result).toBeDefined();
      expect(result.results).toBeDefined();
      expect(result.results.length).toBe(1);
      expect(result.total).toBeGreaterThanOrEqual(1);
      expect(result.total).toBeLessThanOrEqual(6);
      expect(typeof result.isDouble).toBe('boolean');
    });

    it('should update lastResult', () => {
      const result = dice.roll();
      expect(dice.lastResult).toBe(result);
    });

    it('should add to history', () => {
      dice.roll();
      expect(dice.history.length).toBe(1);
    });
  });

  describe('getLastResult', () => {
    it('should return last result', () => {
      const result = dice.roll();
      expect(dice.getLastResult()).toBe(result);
    });

    it('should return null if no rolls', () => {
      expect(dice.getLastResult()).toBeNull();
    });
  });

  describe('getHistory', () => {
    it('should return history', () => {
      dice.roll();
      dice.roll();
      const history = dice.getHistory();
      expect(history.length).toBe(2);
    });
  });

  describe('clearHistory', () => {
    it('should clear history', () => {
      dice.roll();
      dice.clearHistory();
      expect(dice.history).toEqual([]);
      expect(dice.lastResult).toBeNull();
    });
  });

  describe('getState', () => {
    it('should return dice state', () => {
      const state = dice.getState();
      expect(state).toBeDefined();
      expect(state.lastResult).toBeNull();
      expect(state.historyLength).toBe(0);
    });

    it('should return dice state with last result', () => {
      dice.roll();
      const state = dice.getState();
      expect(state.lastResult).toBeDefined();
      expect(state.historyLength).toBe(1);
    });
  });
});
