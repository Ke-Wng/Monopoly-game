/**
 * Board 类测试
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Board } from '../../src/core/Board.js';

describe('Board', () => {
  let board;

  beforeEach(() => {
    board = new Board();
  });

  describe('constructor', () => {
    it('should create a new board with correct size', () => {
      expect(board.size).toBe(60);
      expect(board.tiles.length).toBe(60);
    });
  });

  describe('getTile', () => {
    it('should return correct tile for valid position', () => {
      const tile = board.getTile(0);
      expect(tile).toBeDefined();
      expect(tile.id).toBe(1);
      expect(tile.name).toBe('起点');
    });

    it('should throw error for invalid position', () => {
      expect(() => board.getTile(-1)).toThrow();
      expect(() => board.getTile(60)).toThrow();
    });
  });

  describe('getTileById', () => {
    it('should return correct tile by id', () => {
      const tile = board.getTileById(2);
      expect(tile).toBeDefined();
      expect(tile.name).toBe('老街坊');
    });
  });

  describe('getTilePosition', () => {
    it('should return correct position for tile id', () => {
      const position = board.getTilePosition(2);
      expect(position).toBe(1);
    });
  });

  describe('getAllProperties', () => {
    it('should return all properties', () => {
      const properties = board.getAllProperties();
      expect(properties.length).toBe(24);
    });
  });

  describe('getAllTransports', () => {
    it('should return all transports', () => {
      const transports = board.getAllTransports();
      expect(transports.length).toBe(4);
    });
  });

  describe('getAllUtilities', () => {
    it('should return all utilities', () => {
      const utilities = board.getAllUtilities();
      expect(utilities.length).toBe(2);
    });
  });

  describe('getDistance', () => {
    it('should calculate distance correctly', () => {
      expect(board.getDistance(0, 5)).toBe(5);
      expect(board.getDistance(55, 5)).toBe(10);
    });
  });

  describe('getState', () => {
    it('should return board state', () => {
      const state = board.getState();
      expect(state).toBeDefined();
      expect(state.size).toBe(60);
      expect(state.tiles.length).toBe(60);
    });
  });
});
