/**
 * 游戏配置文件
 * 定义游戏的核心参数和常量
 */

// 玩家配置
export const PLAYER_CONFIG = {
  MIN_PLAYERS: 2,
  MAX_PLAYERS: 6,
  DEFAULT_PLAYERS: 4,
  COLORS: ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c'],
  NAMES: ['红方', '蓝方', '绿方', '黄方', '紫方', '青方'],
  PIECES: ['🚗', '🚢', '🎩', '🐕', '🚀', '🚲'],
};

// 初始资金配置
export const INITIAL_MONEY = {
  2: 2000,
  3: 1800,
  4: 1500,
  5: 1500,
  6: 1200,
};

// 工资配置
export const SALARY = 200;

// 骰子配置
export const DICE_CONFIG = {
  MIN: 1,
  MAX: 6,
  COUNT: 1,
};

// 监狱配置
export const JAIL_CONFIG = {
  POSITION: 15,
  BAIL_AMOUNT: 50,
};

// 破产配置
export const BANKRUPTCY_CONFIG = {
  MIN_MONEY: 0,
};

// 回合配置
export const TURN_CONFIG = {
  MAX_TURNS: 100,
  TIME_LIMIT: 120 * 60 * 1000, // 2小时
};

// 游戏模式
export const GAME_MODES = {
  LOCAL: 'local',
  ONLINE: 'online',
};

// 游戏状态
export const GAME_STATUS = {
  WAITING: 'waiting',
  PLAYING: 'playing',
  FINISHED: 'finished',
};
