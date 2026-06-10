/**
 * 通用工具函数
 */

/**
 * 生成指定范围内的随机整数
 * @param {number} min - 最小值（包含）
 * @param {number} max - 最大值（包含）
 * @returns {number} 随机整数
 */
export function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 掷骰子
 * @param {number} count - 骰子数量
 * @param {number} sides - 每个骰子的面数
 * @returns {object} 掷骰结果
 */
export function rollDice(count = 1, sides = 6) {
  const results = [];
  let total = 0;

  for (let i = 0; i < count; i++) {
    const value = randInt(1, sides);
    results.push(value);
    total += value;
  }

  return {
    results,
    total,
    isDouble: count === 2 && results[0] === results[1],
  };
}

/**
 * 深拷贝对象
 * @param {any} obj - 要拷贝的对象
 * @returns {any} 拷贝后的对象
 */
export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * 格式化金额
 * @param {number} amount - 金额
 * @returns {string} 格式化后的金额
 */
export function formatMoney(amount) {
  return `¥${amount.toLocaleString()}`;
}

/**
 * 延迟执行
 * @param {number} ms - 延迟毫秒数
 * @returns {Promise} Promise对象
 */
export function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 生成唯一ID
 * @returns {string} 唯一ID
 */
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * 洗牌算法（Fisher-Yates）
 * @param {Array} array - 要洗牌的数组
 * @returns {Array} 洗牌后的数组
 */
export function shuffle(array) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

/**
 * 验证玩家数量
 * @param {number} playerCount - 玩家数量
 * @returns {boolean} 是否有效
 */
export function isValidPlayerCount(playerCount) {
  return playerCount >= 2 && playerCount <= 6;
}

/**
 * 计算租金
 * @param {number} baseRent - 基础租金
 * @param {number} multiplier - 倍率
 * @param {boolean} hasMonopoly - 是否垄断
 * @returns {number} 租金
 */
export function calculateRent(baseRent, multiplier, hasMonopoly = false) {
  let rent = baseRent * multiplier;
  if (hasMonopoly) {
    rent *= 2;
  }
  return rent;
}

/**
 * 检查是否形成垄断
 * @param {Array} properties - 玩家拥有的地产列表
 * @param {string} color - 颜色组
 * @returns {boolean} 是否垄断
 */
export function checkMonopoly(properties, color) {
  const colorProperties = properties.filter(p => p.color === color);
  // 每个颜色组有3个地产
  return colorProperties.length === 3;
}

/**
 * 计算玩家总资产
 * @param {object} player - 玩家对象
 * @returns {number} 总资产
 */
export function calculateTotalAssets(player) {
  let total = player.money;

  // 计算地产价值
  if (player.properties) {
    player.properties.forEach(prop => {
      total += prop.price;
      // 计算建筑价值
      if (prop.houses) {
        total += prop.houses * prop.buildCost;
      }
      if (prop.hotel) {
        total += prop.buildCost;
      }
    });
  }

  // 计算交通设施价值
  if (player.transports) {
    player.transports.forEach(transport => {
      total += transport.price;
    });
  }

  // 计算公共设施价值
  if (player.utilities) {
    player.utilities.forEach(utility => {
      total += utility.price;
    });
  }

  return total;
}
