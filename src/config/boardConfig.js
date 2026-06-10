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

// 地产颜色组
export const PROPERTY_COLORS = {
  BROWN: 'brown',
  LIGHT_BLUE: 'light_blue',
  PINK: 'pink',
  ORANGE: 'orange',
  RED: 'red',
  YELLOW: 'yellow',
  GREEN: 'green',
  DARK_BLUE: 'dark_blue',
  PURPLE: 'purple',
  GOLD: 'gold',
  SILVER: 'silver',
};

// 颜色组配置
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
  [PROPERTY_COLORS.YELLOW]: {
    name: '黄色',
    buildCost: 150,
  },
  [PROPERTY_COLORS.GREEN]: {
    name: '绿色',
    buildCost: 200,
  },
  [PROPERTY_COLORS.DARK_BLUE]: {
    name: '深蓝',
    buildCost: 200,
  },
  [PROPERTY_COLORS.PURPLE]: {
    name: '紫色',
    buildCost: 100,
  },
  [PROPERTY_COLORS.GOLD]: {
    name: '金色',
    buildCost: 200,
  },
  [PROPERTY_COLORS.SILVER]: {
    name: '银色',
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

// 交通设施租金
export const TRANSPORT_RENT = {
  1: 25,
  2: 50,
  3: 100,
  4: 200,
};

// 公共设施租金倍数
export const UTILITY_MULTIPLIER = {
  1: 4,
  2: 10,
};

// 文档位置使用 1-60，运行时 position 使用 0-59。
export const JAIL_POSITION = 14;
export const TRANSPORT_POSITIONS = [9, 23, 32, 43];

// 景点门票配置
export const SCENIC_CONFIG = {
  PARK: { income: 0 },        // 公园：免费
  PLAZA: { income: 50 },      // 广场：收取50元
  THEATER: { income: -100 },  // 剧院：支付100元
  MUSEUM: { income: 30 },     // 博物馆：收取30元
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

// 60个格子定义（以设计文档为准）
export const TILES = [
  // 位置1: 起点
  {
    id: 1,
    name: '起点',
    type: TILE_TYPES.START,
    description: '经过或落在起点时收取200元工资',
  },
  // 位置2: 老街坊 - 棕色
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
  // 位置3: 胡同口 - 棕色
  {
    id: 3,
    name: '胡同口',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.BROWN,
    price: 60,
    baseRent: 2,
    buildCost: 50,
    description: '热闹的胡同入口，小吃摊林立',
  },
  // 位置4: 菜市场 - 棕色
  {
    id: 4,
    name: '菜市场',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.BROWN,
    price: 80,
    baseRent: 4,
    buildCost: 50,
    description: '早市最热闹的地方，人流量大',
  },
  // 位置5: 命运卡
  {
    id: 5,
    name: '命运卡',
    type: TILE_TYPES.FATE,
    description: '抽取一张命运卡，立即执行',
  },
  // 位置6: 学校路 - 浅蓝
  {
    id: 6,
    name: '学校路',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.LIGHT_BLUE,
    price: 100,
    baseRent: 4,
    buildCost: 50,
    description: '靠近重点学校，学区房热门地段',
  },
  // 位置7: 图书馆街 - 浅蓝
  {
    id: 7,
    name: '图书馆街',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.LIGHT_BLUE,
    price: 100,
    baseRent: 4,
    buildCost: 50,
    description: '文化气息浓厚，安静宜居',
  },
  // 位置8: 公园旁 - 浅蓝
  {
    id: 8,
    name: '公园旁',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.LIGHT_BLUE,
    price: 120,
    baseRent: 6,
    buildCost: 50,
    description: '紧邻城市公园，环境优美',
  },
  // 位置9: 所得税
  {
    id: 9,
    name: '所得税',
    type: TILE_TYPES.TAX,
    amount: 200,
    description: '向银行支付200元所得税',
  },
  // 位置10: 火车站
  {
    id: 10,
    name: '火车站',
    type: TILE_TYPES.TRANSPORT,
    price: 200,
    description: '城市主要火车站，连接东西南北',
  },
  // 位置11: 商业街 - 粉色
  {
    id: 11,
    name: '商业街',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.PINK,
    price: 140,
    baseRent: 8,
    buildCost: 100,
    description: '繁华的商业步行街',
  },
  // 位置12: 步行街 - 粉色
  {
    id: 12,
    name: '步行街',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.PINK,
    price: 140,
    baseRent: 8,
    buildCost: 100,
    description: '人流密集的购物天堂',
  },
  // 位置13: 美食城 - 粉色
  {
    id: 13,
    name: '美食城',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.PINK,
    price: 160,
    baseRent: 10,
    buildCost: 100,
    description: '汇集各地美食的综合美食广场',
  },
  // 位置14: 机会卡
  {
    id: 14,
    name: '机会卡',
    type: TILE_TYPES.CHANCE,
    description: '抽取一张机会卡，立即执行',
  },
  // 位置15: 监狱/探访
  {
    id: 15,
    name: '监狱',
    type: TILE_TYPES.JAIL,
    description: '探访状态：只是路过；入狱状态：被送入监狱',
  },
  // 位置16: 电影院 - 橙色
  {
    id: 16,
    name: '电影院',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.ORANGE,
    price: 180,
    baseRent: 12,
    buildCost: 100,
    description: '老电影院改造的娱乐综合体',
  },
  // 位置17: 游乐场 - 橙色
  {
    id: 17,
    name: '游乐场',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.ORANGE,
    price: 180,
    baseRent: 12,
    buildCost: 100,
    description: '大型主题游乐场，周末人气爆棚',
  },
  // 位置18: 广场 - 景点
  {
    id: 18,
    name: '广场',
    type: TILE_TYPES.SCENIC,
    scenicType: 'PLAZA',
    description: '收取50元门票',
  },
  // 位置19: 电力公司
  {
    id: 19,
    name: '电力公司',
    type: TILE_TYPES.UTILITY,
    price: 150,
    description: '城市供电中心',
  },
  // 位置20: 投资 - 其他
  {
    id: 20,
    name: '投资',
    type: TILE_TYPES.OTHER,
    effect: OTHER_EFFECTS.INVEST,
    investAmount: 100,
    winChance: 0.5,
    winAmount: 200,
    description: '投资100元，50%获得200元',
  },
  // 位置21: 科技园 - 红色
  {
    id: 21,
    name: '科技园',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.RED,
    price: 220,
    baseRent: 16,
    buildCost: 150,
    description: '高新技术企业孵化基地',
  },
  // 位置22: 医院路 - 红色
  {
    id: 22,
    name: '医院路',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.RED,
    price: 240,
    baseRent: 18,
    buildCost: 150,
    description: '三甲医院所在地，交通便利',
  },
  // 位置23: 命运卡
  {
    id: 23,
    name: '命运卡',
    type: TILE_TYPES.FATE,
    description: '抽取一张命运卡，立即执行',
  },
  // 位置24: 机场
  {
    id: 24,
    name: '机场',
    type: TILE_TYPES.TRANSPORT,
    price: 200,
    description: '国际机场，连接世界各地',
  },
  // 位置25: 使馆区 - 黄色
  {
    id: 25,
    name: '使馆区',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.YELLOW,
    price: 260,
    baseRent: 22,
    buildCost: 150,
    description: '各国使馆聚集，安保严格',
  },
  // 位置26: 外交路 - 黄色
  {
    id: 26,
    name: '外交路',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.YELLOW,
    price: 260,
    baseRent: 22,
    buildCost: 150,
    description: '外交公寓和国际学校',
  },
  // 位置27: 剧院 - 景点
  {
    id: 27,
    name: '剧院',
    type: TILE_TYPES.SCENIC,
    scenicType: 'THEATER',
    description: '支付100元门票',
  },
  // 位置28: 机会卡
  {
    id: 28,
    name: '机会卡',
    type: TILE_TYPES.CHANCE,
    description: '抽取一张机会卡，立即执行',
  },
  // 位置29: 免费停车
  {
    id: 29,
    name: '免费停车',
    type: TILE_TYPES.FREE_PARKING,
    description: '安全停留，无特殊效果',
  },
  // 位置30: 保险 - 其他
  {
    id: 30,
    name: '保险',
    type: TILE_TYPES.OTHER,
    effect: OTHER_EFFECTS.INSURANCE,
    cost: 50,
    description: '支付50元，下次受伤获赔偿',
  },
  // 位置31: 海滨大道 - 绿色
  {
    id: 31,
    name: '海滨大道',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.GREEN,
    price: 300,
    baseRent: 28,
    buildCost: 200,
    description: '临海黄金地段，海景一流',
  },
  // 位置32: 湖畔花园 - 绿色
  {
    id: 32,
    name: '湖畔花园',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.GREEN,
    price: 320,
    baseRent: 30,
    buildCost: 200,
    description: '湖景别墅区，环境幽静',
  },
  // 位置33: 港口
  {
    id: 33,
    name: '港口',
    type: TILE_TYPES.TRANSPORT,
    price: 200,
    description: '国际贸易港口',
  },
  // 位置34: 帝王大厦 - 深蓝
  {
    id: 34,
    name: '帝王大厦',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.DARK_BLUE,
    price: 350,
    baseRent: 35,
    buildCost: 200,
    description: '城市地标建筑，顶层观景台',
  },
  // 位置35: 皇宫广场 - 深蓝
  {
    id: 35,
    name: '皇宫广场',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.DARK_BLUE,
    price: 350,
    baseRent: 35,
    buildCost: 200,
    description: '仿古建筑群，文化商业区',
  },
  // 位置36: 博物馆 - 景点
  {
    id: 36,
    name: '博物馆',
    type: TILE_TYPES.SCENIC,
    scenicType: 'MUSEUM',
    description: '收取30元门票',
  },
  // 位置37: 奢侈税
  {
    id: 37,
    name: '奢侈税',
    type: TILE_TYPES.TAX,
    amount: 100,
    description: '向银行支付100元奢侈税',
  },
  // 位置38: 命运卡
  {
    id: 38,
    name: '命运卡',
    type: TILE_TYPES.FATE,
    description: '抽取一张命运卡，立即执行',
  },
  // 位置39: 进监狱
  {
    id: 39,
    name: '进监狱',
    type: TILE_TYPES.GO_TO_JAIL,
    description: '立即移动到监狱位置，进入入狱状态',
  },
  // 位置40: 慈善 - 其他
  {
    id: 40,
    name: '慈善',
    type: TILE_TYPES.OTHER,
    effect: OTHER_EFFECTS.CHARITY,
    cost: 100,
    description: '支付100元，获得出狱卡',
  },
  // 位置41: 名流府 - 紫色
  {
    id: 41,
    name: '名流府',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.PURPLE,
    price: 160,
    baseRent: 12,
    buildCost: 100,
    description: '名人豪宅聚集区',
  },
  // 位置42: 贵族苑 - 紫色
  {
    id: 42,
    name: '贵族苑',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.PURPLE,
    price: 180,
    baseRent: 14,
    buildCost: 100,
    description: '高端私人会所和别墅',
  },
  // 位置43: 水务公司
  {
    id: 43,
    name: '水务公司',
    type: TILE_TYPES.UTILITY,
    price: 150,
    description: '城市供水中心',
  },
  // 位置44: 地铁站
  {
    id: 44,
    name: '地铁站',
    type: TILE_TYPES.TRANSPORT,
    price: 200,
    description: '地铁换乘枢纽站',
  },
  // 位置45: 体育馆 - 景点
  {
    id: 45,
    name: '体育馆',
    type: TILE_TYPES.SCENIC,
    scenicType: 'STADIUM',
    description: '支付80元门票',
  },
  // 位置46: 股票 - 其他
  {
    id: 46,
    name: '股票',
    type: TILE_TYPES.OTHER,
    effect: OTHER_EFFECTS.STOCK,
    min: -100,
    max: 200,
    description: '随机涨跌（-100到+200元）',
  },
  // 位置47: 景点 - 仙境花园（原青色地产，现为景点）
  {
    id: 47,
    name: '仙境花园',
    type: TILE_TYPES.SCENIC,
    scenicType: 'PARK',
    description: '免费休息，无效果',
  },
  // 位置48: 机会卡
  {
    id: 48,
    name: '机会卡',
    type: TILE_TYPES.CHANCE,
    description: '抽取一张机会卡，立即执行',
  },
  // 位置49: 命运卡
  {
    id: 49,
    name: '命运卡',
    type: TILE_TYPES.FATE,
    description: '抽取一张命运卡，立即执行',
  },
  // 位置50: 黄金海岸 - 金色
  {
    id: 50,
    name: '黄金海岸',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.GOLD,
    price: 300,
    baseRent: 28,
    buildCost: 200,
    description: '阳光沙滩，度假胜地',
  },
  // 位置51: 钻石广场 - 金色
  {
    id: 51,
    name: '钻石广场',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.GOLD,
    price: 300,
    baseRent: 28,
    buildCost: 200,
    description: '钻石级商业广场',
  },
  // 位置52: 彩票 - 其他
  {
    id: 52,
    name: '彩票',
    type: TILE_TYPES.OTHER,
    effect: OTHER_EFFECTS.LOTTERY_TICKET,
    cost: 10,
    winChance: 0.1,
    winAmount: 1000,
    description: '支付10元，10%获得1000元',
  },
  // 位置53: 股票市场 - 其他
  {
    id: 53,
    name: '股票市场',
    type: TILE_TYPES.OTHER,
    effect: OTHER_EFFECTS.STOCK,
    min: -100,
    max: 200,
    description: '随机涨跌（-100到+200元）',
  },
  // 位置54: 图书馆 - 景点
  {
    id: 54,
    name: '图书馆',
    type: TILE_TYPES.SCENIC,
    scenicType: 'LIBRARY',
    description: '免费休息，无效果',
  },
  // 位置55: 白金汉宫 - 银色
  {
    id: 55,
    name: '白金汉宫',
    type: TILE_TYPES.PROPERTY,
    color: PROPERTY_COLORS.SILVER,
    price: 350,
    baseRent: 35,
    buildCost: 200,
    description: '英伦风格豪华酒店',
  },
  // 位置56: 赌场 - 其他
  {
    id: 56,
    name: '赌场',
    type: TILE_TYPES.OTHER,
    effect: OTHER_EFFECTS.CASINO,
    cost: 50,
    description: '支付50元，掷骰决定收益',
  },
  // 位置57: 机会卡
  {
    id: 57,
    name: '机会卡',
    type: TILE_TYPES.CHANCE,
    description: '抽取一张机会卡，立即执行',
  },
  // 位置58: 银行 - 其他
  {
    id: 58,
    name: '银行',
    type: TILE_TYPES.OTHER,
    effect: OTHER_EFFECTS.BANK_INTEREST,
    amount: 100,
    description: '收取100元利息',
  },
  // 位置59: 命运卡
  {
    id: 59,
    name: '命运卡',
    type: TILE_TYPES.FATE,
    description: '抽取一张命运卡，立即执行',
  },
  // 位置60: 拍卖行 - 其他
  {
    id: 60,
    name: '拍卖行',
    type: TILE_TYPES.OTHER,
    effect: 'auction',
    fee: 50,
    description: '支付50元手续费，可拍卖一件地产',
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
