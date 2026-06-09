/**
 * 卡牌配置文件
 * 定义命运卡和机会卡的内容
 */

// 卡牌类型
export const CARD_TYPES = {
  FATE: 'fate',
  CHANCE: 'chance',
};

// 卡牌效果类型
export const CARD_EFFECT_TYPES = {
  COLLECT_MONEY: 'collect_money',
  PAY_MONEY: 'pay_money',
  MOVE_TO: 'move_to',
  MOVE_STEPS: 'move_steps',
  GET_OUT_OF_JAIL: 'get_out_of_jail',
  GO_TO_JAIL: 'go_to_jail',
};

// 命运卡配置（5张）
export const FATE_CARDS = [
  {
    id: 1,
    name: '银行出错',
    type: CARD_TYPES.FATE,
    effect: CARD_EFFECT_TYPES.COLLECT_MONEY,
    amount: 200,
    description: '银行操作失误，你获得200元补偿',
  },
  {
    id: 2,
    name: '医疗费用',
    type: CARD_TYPES.FATE,
    effect: CARD_EFFECT_TYPES.PAY_MONEY,
    amount: 100,
    description: '突发疾病，需要支付100元医疗费',
  },
  {
    id: 3,
    name: '股票收益',
    type: CARD_TYPES.FATE,
    effect: CARD_EFFECT_TYPES.COLLECT_MONEY,
    amount: 150,
    description: '你投资的股票大涨，获得150元收益',
  },
  {
    id: 4,
    name: '生日快乐',
    type: CARD_TYPES.FATE,
    effect: CARD_EFFECT_TYPES.COLLECT_MONEY,
    amount: 25,
    perPlayer: true,
    description: '今天是你的生日！每位玩家送你25元礼金',
  },
  {
    id: 5,
    name: '出狱卡',
    type: CARD_TYPES.FATE,
    effect: CARD_EFFECT_TYPES.GET_OUT_OF_JAIL,
    description: '获得一张出狱卡，可在入狱时使用',
  },
];

// 机会卡配置（5张）
export const CHANCE_CARDS = [
  {
    id: 1,
    name: '前进到起点',
    type: CARD_TYPES.CHANCE,
    effect: CARD_EFFECT_TYPES.MOVE_TO,
    target: 1,
    description: '立即前进到起点位置，收取200元工资',
  },
  {
    id: 2,
    name: '前进到最近的交通站',
    type: CARD_TYPES.CHANCE,
    effect: CARD_EFFECT_TYPES.MOVE_TO,
    target: 'nearest_transport',
    description: '立即前进到最近的交通设施，支付双倍租金',
  },
  {
    id: 3,
    name: '银行支付',
    type: CARD_TYPES.CHANCE,
    effect: CARD_EFFECT_TYPES.COLLECT_MONEY,
    amount: 100,
    description: '银行支付给你100元',
  },
  {
    id: 4,
    name: '后退3格',
    type: CARD_TYPES.CHANCE,
    effect: CARD_EFFECT_TYPES.MOVE_STEPS,
    steps: -3,
    description: '后退3格',
  },
  {
    id: 5,
    name: '出狱卡',
    type: CARD_TYPES.CHANCE,
    effect: CARD_EFFECT_TYPES.GET_OUT_OF_JAIL,
    description: '获得一张出狱卡，可在入狱时使用',
  },
];

// 获取所有卡牌
export function getAllCards() {
  return [...FATE_CARDS, ...CHANCE_CARDS];
}

// 获取命运卡
export function getFateCards() {
  return [...FATE_CARDS];
}

// 获取机会卡
export function getChanceCards() {
  return [...CHANCE_CARDS];
}

// 根据ID获取卡牌
export function getCardById(id, type) {
  const cards = type === CARD_TYPES.FATE ? FATE_CARDS : CHANCE_CARDS;
  return cards.find(card => card.id === id);
}
