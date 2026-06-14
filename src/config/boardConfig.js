/**
 * 棋盘配置文件
 * 定义60个格子的内容和属性
 * 以设计文档 doc/board-squares.md 为权威来源
 */

// 格子类型
export const TILE_TYPES = {
  START: 'start',
  PROPERTY: 'property',
  TRANSPORT: 'transport',
  UTILITY: 'utility',
  CHANCE: 'chance',
  FATE: 'fate',
  TAX: 'tax',
  JAIL: 'jail',
  FREE_PARKING: 'free_parking',
  GO_TO_JAIL: 'go_to_jail',
  SCENIC: 'scenic',
  OTHER: 'other',
};

// 地产颜色组（6组，每组2格，共12格地产）
export const PROPERTY_COLORS = {
  BROWN: 'brown',
  LIGHT_BLUE: 'light_blue',
  PINK: 'pink',
  ORANGE: 'orange',
  RED: 'red',
  GREEN: 'green',
};

// 颜色组配置（仅保留6组）
export const COLOR_GROUP_CONFIG = {
  [PROPERTY_COLORS.BROWN]: {
    name: '棕色',
    buildCost: 50,
  },
  [PROPERTY_COLORS.LIGHT_BLUE]: {
    name: '浅蓝',
    buildCost: 50,
  },
  [PROPERTY_COLORS.PINK]: {
    name: '粉色',
    buildCost: 100,
  },
  [PROPERTY_COLORS.ORANGE]: {
    name: '橙色',
    buildCost: 100,
  },
  [PROPERTY_COLORS.RED]: {
    name: '红色',
    buildCost: 150,
  },
  [PROPERTY_COLORS.GREEN]: {
    name: '绿色',
    buildCost: 200,
  },
};

// 租金倍率
export const RENT_MULTIPLIERS = {
  EMPTY: 1,
  HOUSE_1: 2,
  HOUSE_2: 3,
  HOUSE_3: 4,
  HOUSE_4: 5,
  HOTEL: 6,
};

// 垄断加成
export const MONOPOLY_MULTIPLIER = 2;

// 交通设施租金（3个交通设施）
export const TRANSPORT_RENT = {
  1: 25,
  2: 50,
  3: 100,
};

// 公共设施租金倍数
export const UTILITY_MULTIPLIER = {
  1: 4,
  2: 10,
};

// 文档位置使用 1-40，运行时 position 使用 0-39。
// 12×10 棋盘：顶行0-11 → 右列12-19 → 底行20-31 → 左列32-39
// 四个角: 0=起点, 11=监狱, 20=免费停车, 31=进监狱
export const JAIL_POSITION = 11;
export const TRANSPORT_POSITIONS = [5, 16, 24];

// 景点门票配置
export const SCENIC_CONFIG = {
  PARK: { income: 0 },        // 公园：免费
  PLAZA: { income: -50 },     // 广场：支付50元
  THEATER: { income: -100 },  // 剧院：支付100元
  MUSEUM: { income: -30 },   // 博物馆：支付30元
  STADIUM: { income: -80 },   // 体育馆：支付80元
  LIBRARY: { income: 0 },     // 图书馆：免费
};

// 其他格子效果配置
export const OTHER_EFFECTS = {
  LOTTERY: 'lottery',           // 抽奖：掷骰决定奖金（0-200元）
  INVEST: 'invest',             // 投资：投资100元，50%获得200元
  INSURANCE: 'insurance',       // 保险：支付50元，下次受伤获赔偿
  CHARITY: 'charity',           // 慈善：支付100元，获得出狱卡
  STOCK: 'stock',               // 股票：随机涨跌（-100到+200元）
  LOTTERY_TICKET: 'lottery_ticket', // 彩票：支付10元，10%获得1000元
  CASINO: 'casino',             // 赌场：支付50元，掷骰决定收益
  BANK_INTEREST: 'bank_interest',   // 银行：收取100元利息
};

// ============================================================
// 40个格子定义（按12×10棋盘环绕顺序排列）
// 顶行(0-11) → 右列(12-19) → 底行(20-31) → 左列(32-39)
// 四个角: 0=起点, 11=监狱, 20=免费停车, 31=进监狱
// ============================================================
export const TILES = [
  // ========== 顶行 (索引 0-11, 12格) ==========
  // 位置1: 起点（左上角）
  {
    id: 1,
    name: '起点',
    type: TILE_TYPES.START,
    description: '经过或落在起点时收取200元工资',
  },
  // 棕色地产组 (2格)
  {
    id: 2,
    name: '老街坊',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.BROWN,
    price: 60,
    baseRent: 2,
    buildCost: 50,
    description: '老旧但充满生活气息的居民区',
  },
  // 机会卡
  {
    id: 3,
    name: '机会卡',
    type: TILE_TYPES.CHANCE,
    description: '抽取一张机会卡，立即执行',
  },
  {
    id: 4,
    name: '胡同口',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.BROWN,
    price: 60,
    baseRent: 2,
    buildCost: 50,
    description: '热闹的胡同入口，小吃摊林立',
  },
  // 所得税
  {
    id: 5,
    name: '所得税',
    type: TILE_TYPES.TAX,
    amount: 200,
    description: '向银行支付200元所得税',
  },
  // 交通-火车站
  {
    id: 6,
    name: '火车站',
    type: TILE_TYPES.TRANSPORT,
    price: 200,
    description: '城市主要火车站，连接东西南北',
  },
  // 浅蓝地产组 (2格)
  {
    id: 7,
    name: '学校路',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.LIGHT_BLUE,
    price: 100,
    baseRent: 4,
    buildCost: 50,
    description: '靠近重点学校，学区房热门地段',
  },
  // 命运卡
  {
    id: 8,
    name: '命运卡',
    type: TILE_TYPES.FATE,
    description: '抽取一张命运卡，立即执行',
  },
  {
    id: 9,
    name: '图书馆街',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.LIGHT_BLUE,
    price: 100,
    baseRent: 4,
    buildCost: 50,
    description: '文化气息浓厚，安静宜居',
  },
  // 景点-故宫
  {
    id: 10,
    name: '故宫',
    type: TILE_TYPES.SCENIC,
    scenicType: 'PARK',
    description: '免费参观，感受历史文化',
  },
  // 趣味-彩票站
  {
    id: 11,
    name: '彩票站',
    type: TILE_TYPES.OTHER,
    effect: OTHER_EFFECTS.LOTTERY,
    description: '免费抽奖，掷骰决定奖金(0-200元)',
  },
  // 监狱（右上角）
  {
    id: 12,
    name: '监狱',
    type: TILE_TYPES.JAIL,
    description: '探访状态：只是路过；入狱状态：被送入监狱',
  },

  // ========== 右列 (索引 12-19, 8格) ==========
  // 粉色地产组 (2格)
  {
    id: 13,
    name: '商业街',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.PINK,
    price: 140,
    baseRent: 8,
    buildCost: 100,
    description: '繁华的商业步行街',
  },
  // 公共设施-电力公司
  {
    id: 14,
    name: '电力公司',
    type: TILE_TYPES.UTILITY,
    price: 150,
    description: '城市供电中心',
  },
  {
    id: 15,
    name: '步行街',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.PINK,
    price: 140,
    baseRent: 8,
    buildCost: 100,
    description: '人流密集的购物天堂',
  },
  // 趣味-神秘宝箱
  {
    id: 16,
    name: '神秘宝箱',
    type: TILE_TYPES.OTHER,
    effect: OTHER_EFFECTS.INVEST,
    investAmount: 50,
    winChance: 0.5,
    winAmount: 200,
    description: '花50元开宝箱，50%获得200元',
  },
  // 交通-地铁站
  {
    id: 17,
    name: '地铁站',
    type: TILE_TYPES.TRANSPORT,
    price: 200,
    description: '地铁换乘枢纽站',
  },
  // 橙色地产组 (2格)
  {
    id: 18,
    name: '电影院',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.ORANGE,
    price: 180,
    baseRent: 12,
    buildCost: 100,
    description: '老电影院改造的娱乐综合体',
  },
  // 命运卡
  {
    id: 19,
    name: '命运卡',
    type: TILE_TYPES.FATE,
    description: '抽取一张命运卡，立即执行',
  },
  {
    id: 20,
    name: '游乐场',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.ORANGE,
    price: 180,
    baseRent: 12,
    buildCost: 100,
    description: '大型主题游乐场，周末人气爆棚',
  },

  // ========== 底行 (索引 20-31, 12格, 从右到左) ==========
  // 免费停车（右下角）
  {
    id: 21,
    name: '免费停车',
    type: TILE_TYPES.FREE_PARKING,
    description: '安全停留，无特殊效果',
  },
  // 红色地产组 (2格)
  {
    id: 22,
    name: '科技园',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.RED,
    price: 220,
    baseRent: 16,
    buildCost: 150,
    description: '高新技术企业孵化基地',
  },
  // 机会卡
  {
    id: 23,
    name: '机会卡',
    type: TILE_TYPES.CHANCE,
    description: '抽取一张机会卡，立即执行',
  },
  // 趣味-漂流
  {
    id: 34,
    name: '漂流冒险',
    type: TILE_TYPES.OTHER,
    effect: OTHER_EFFECTS.CASINO,
    cost: 20,
    description: '支付20元漂流费，掷骰决定收益',
  },
  // 交通-机场
  {
    id: 25,
    name: '机场',
    type: TILE_TYPES.TRANSPORT,
    price: 200,
    description: '国际机场，连接世界各地',
  },
  // 景点-长城
  {
    id: 26,
    name: '长城',
    type: TILE_TYPES.SCENIC,
    scenicType: 'MUSEUM',
    description: '收取30元门票',
  },
  // 趣味-股票交易所
  {
    id: 27,
    name: '股票交易所',
    type: TILE_TYPES.OTHER,
    effect: OTHER_EFFECTS.STOCK,
    min: -100,
    max: 200,
    description: '随机涨跌(-100到+200元)',
  },
  // 绿色地产组 (2格)
  {
    id: 28,
    name: '海滨大道',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.GREEN,
    price: 300,
    baseRent: 28,
    buildCost: 200,
    description: '临海黄金地段，海景一流',
  },
  // 公共设施-自来水厂
  {
    id: 29,
    name: '自来水厂',
    type: TILE_TYPES.UTILITY,
    price: 150,
    description: '城市供水中心',
  },
  {
    id: 30,
    name: '湖畔花园',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.GREEN,
    price: 320,
    baseRent: 30,
    buildCost: 200,
    description: '湖景别墅区，环境幽静',
  },
  // 命运卡
  {
    id: 31,
    name: '命运卡',
    type: TILE_TYPES.FATE,
    description: '抽取一张命运卡，立即执行',
  },
  // 进监狱（左下角）
  {
    id: 32,
    name: '进监狱',
    type: TILE_TYPES.GO_TO_JAIL,
    description: '立即移动到监狱位置，进入入狱状态',
  },

  // ========== 左列 (索引 32-39, 8格, 从下到上) ==========
  // 景点-西湖
  {
    id: 33,
    name: '西湖',
    type: TILE_TYPES.SCENIC,
    scenicType: 'PLAZA',
    description: '收取50元门票',
  },
  // 红色地产-医院路
  {
    id: 24,
    name: '医院路',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.RED,
    price: 240,
    baseRent: 18,
    buildCost: 150,
    description: '三甲医院所在地，交通便利',
  },
  // 景点-黄山
  {
    id: 35,
    name: '黄山',
    type: TILE_TYPES.SCENIC,
    scenicType: 'STADIUM',
    description: '支付80元门票',
  },
  // 趣味-许愿池
  {
    id: 36,
    name: '许愿池',
    type: TILE_TYPES.OTHER,
    effect: OTHER_EFFECTS.LOTTERY_TICKET,
    cost: 10,
    winChance: 0.3,
    winAmount: 300,
    description: '投10元硬币许愿，30%获得300元',
  },
  // 景点-外滩
  {
    id: 37,
    name: '外滩',
    type: TILE_TYPES.SCENIC,
    scenicType: 'LIBRARY',
    description: '免费游览，欣赏黄浦江美景',
  },
  // 机会卡
  {
    id: 38,
    name: '机会卡',
    type: TILE_TYPES.CHANCE,
    description: '抽取一张机会卡，立即执行',
  },
  // 趣味-翻牌挑战
  {
    id: 39,
    name: '翻牌挑战',
    type: TILE_TYPES.OTHER,
    effect: OTHER_EFFECTS.STOCK,
    min: -50,
    max: 150,
    description: '免费翻牌，随机得失(-50到+150元)',
  },
  // 趣味-时光机
  {
    id: 40,
    name: '时光机',
    type: TILE_TYPES.OTHER,
    effect: OTHER_EFFECTS.INVEST,
    investAmount: 80,
    winChance: 0.4,
    winAmount: 250,
    description: '投入80元穿越时空，40%获得250元',
  },
];

// 获取格子配置
export function getTileById(id) {
  return TILES.find(tile => tile.id === id);
}

// 获取所有地产
export function getAllProperties() {
  return TILES.filter(tile => tile.type === TILE_TYPES.PROPERTY);
}

// 获取所有交通设施
export function getAllTransports() {
  return TILES.filter(tile => tile.type === TILE_TYPES.TRANSPORT);
}

// 获取所有公共设施
export function getAllUtilities() {
  return TILES.filter(tile => tile.type === TILE_TYPES.UTILITY);
}

// 获取颜色组地产
export function getPropertiesByColor(color) {
  return TILES.filter(
    tile => tile.type === TILE_TYPES.PROPERTY && tile.color === color
  );
}

// 获取所有景点
export function getAllScenics() {
  return TILES.filter(tile => tile.type === TILE_TYPES.SCENIC);
}

// 获取所有其他格子
export function getAllOthers() {
  return TILES.filter(tile => tile.type === TILE_TYPES.OTHER);
}
