/**
 * Board 类测试
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Board } from '../../src/core/Board.js';
import {
  JAIL_POSITION,
  TRANSPORT_POSITIONS,
  TILE_TYPES,
} from '../../src/config/boardConfig.js';

describe('Board', () => {
  let board;

  beforeEach(() => {
    board = new Board();
  });

  describe('constructor', () => {
    it('should create a new board with correct size', () => {
      expect(board.size).toBe(40);
      expect(board.tiles.length).toBe(40);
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
      expect(() => board.getTile(40)).toThrow();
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
      expect(properties.length).toBe(12);
    });
  });

  describe('getAllTransports', () => {
    it('should return all transports', () => {
      const transports = board.getAllTransports();
      expect(transports.length).toBe(3);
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
      expect(board.getDistance(35, 5)).toBe(10);
    });
  });

  describe('getState', () => {
    it('should return board state', () => {
      const state = board.getState();
      expect(state).toBeDefined();
      expect(state.size).toBe(40);
      expect(state.tiles.length).toBe(40);
    });
  });

  describe('corner tiles', () => {
    it('should have GO at position 0', () => {
      const tile = board.getTile(0);
      expect(tile.type).toBe(TILE_TYPES.START);
      expect(tile.name).toBe('起点');
    });

    it('should have JAIL at the JAIL_POSITION', () => {
      expect(JAIL_POSITION).toBe(11);
      const tile = board.getTile(JAIL_POSITION);
      expect(tile.type).toBe(TILE_TYPES.JAIL);
      expect(tile.name).toBe('监狱');
    });

    it('should have FREE_PARKING at position 20', () => {
      const tile = board.getTile(20);
      expect(tile.type).toBe(TILE_TYPES.FREE_PARKING);
      expect(tile.name).toBe('免费停车');
    });

    it('should have GO_TO_JAIL at position 31', () => {
      const tile = board.getTile(31);
      expect(tile.type).toBe(TILE_TYPES.GO_TO_JAIL);
      expect(tile.name).toBe('进监狱');
    });
  });

  describe('transport positions', () => {
    it('should have 3 transport tiles at correct positions', () => {
      expect(TRANSPORT_POSITIONS).toEqual([5, 16, 24]);
      TRANSPORT_POSITIONS.forEach((pos) => {
        const tile = board.getTile(pos);
        expect(tile.type).toBe(TILE_TYPES.TRANSPORT);
      });
    });
  });

  describe('tile type distribution', () => {
    it('should have correct counts for each tile type', () => {
      const types = {};
      for (let i = 0; i < 40; i++) {
        const t = board.getTile(i).type;
        types[t] = (types[t] || 0) + 1;
      }
      expect(types[TILE_TYPES.START]).toBe(1);
      expect(types[TILE_TYPES.JAIL]).toBe(1);
      expect(types[TILE_TYPES.FREE_PARKING]).toBe(1);
      expect(types[TILE_TYPES.GO_TO_JAIL]).toBe(1);
      expect(types[TILE_TYPES.PROPERTY]).toBe(12);
      expect(types[TILE_TYPES.TRANSPORT]).toBe(3);
      expect(types[TILE_TYPES.UTILITY]).toBe(2);
      expect(types[TILE_TYPES.CHANCE]).toBe(3);
      expect(types[TILE_TYPES.FATE]).toBe(3);
      expect(types[TILE_TYPES.TAX]).toBe(1);
      expect(types[TILE_TYPES.SCENIC]).toBe(5);
      expect(types[TILE_TYPES.OTHER]).toBe(7);
    });
  });
});
