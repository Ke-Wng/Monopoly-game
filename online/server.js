const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static(path.join(__dirname, 'public')));

// ============================================================
//  UTILITIES
// ============================================================
const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
function genRoomCode() {
    const C = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = ''; for (let i = 0; i < 4; i++) s += C[randInt(0, C.length - 1)];
    return s;
}
function clone(o) { return JSON.parse(JSON.stringify(o)); }

// ============================================================
//  AI OPPONENT
// ============================================================
const AI_DELAY = 800;
const delay = ms => new Promise(r => setTimeout(r, ms));
const AI_NAMES = ['小智', '小勇', '小美'];

// ============================================================
//  GAME DATA (serializable — no functions)
// ============================================================
const TILES = [
    {r:4,c:6},{r:4,c:5},{r:4,c:4},{r:4,c:3},{r:4,c:2},{r:4,c:1},  // bottom edge (6 tiles, right to left)
    {r:4,c:0},{r:3,c:0},{r:2,c:0},{r:1,c:0},                        // left edge (4 tiles, bottom to top)
    {r:0,c:0},{r:0,c:1},{r:0,c:2},{r:0,c:3},{r:0,c:4},{r:0,c:5},{r:0,c:6},  // top edge (7 tiles, left to right)
    {r:1,c:6},{r:2,c:6},{r:3,c:6},                                   // right edge (3 tiles, top to bottom)
];

const SHOP_ITEMS = [
    { id:'barrier', name:'路障', icon:'🚧', price:80, desc:'放在当前位置，阻挡下一位经过的玩家' },
    { id:'remoteDice', name:'遥控骰子', icon:'🎲', price:100, desc:'下一回合选择骰子点数' },
    { id:'priceCard', name:'涨价卡', icon:'💹', price:120, desc:'你的某块地产租金翻倍（持续3回合）' },
    { id:'shield', name:'护盾', icon:'🛡️', price:60, desc:'免疫一次负面命运/机会卡' },
    { id:'bomb', name:'炸弹', icon:'💣', price:150, desc:'摧毁任意一块建筑（降为空地）' },
];

const PLAYER_NAMES = ['红方','蓝方','绿方','黄方'];
const PLAYER_RAW = ['#e74c3c','#3498db','#2ecc71','#f39c12'];

// ============================================================
//  THEME DATA
// ============================================================
const THEMES = {
    food: {
        key:'food', name:'美食街', emoji:'🍔',
        colors: { board:'#2d5016', felt:'#3a6b24', dark:'#1a0e08' },
        tiles: [
            { type:'start', name:'起点', icon:'🏁', color:'#f9a825' },
            { type:'property', name:'咖啡馆', icon:'☕', color:'#e67e22', price:80, rent:12, group:'orange' },
            { type:'chance', name:'机会', icon:'❓', color:'#2980b9' },
            { type:'property', name:'面包店', icon:'🍞', color:'#e67e22', price:100, rent:15, group:'orange' },
            { type:'property', name:'甜品屋', icon:'🍰', color:'#e67e22', price:110, rent:16, group:'orange' },
            { type:'fate', name:'命运', icon:'🔮', color:'#8e44ad' },
            { type:'jail', name:'监狱', icon:'🔒', color:'#546e7a' },
            { type:'property', name:'书店', icon:'📚', color:'#27ae60', price:120, rent:18, group:'green' },
            { type:'shop', name:'商店', icon:'🏪', color:'#e67e22' },
            { type:'property', name:'花店', icon:'🌸', color:'#27ae60', price:140, rent:20, group:'green' },
            { type:'property', name:'茶馆', icon:'🍵', color:'#27ae60', price:150, rent:22, group:'green' },
            { type:'chance', name:'机会', icon:'❓', color:'#2980b9' },
            { type:'teleport', name:'传送门', icon:'🌀', color:'#00acc1' },
            { type:'property', name:'餐厅', icon:'🍽️', color:'#2980b9', price:160, rent:25, group:'blue' },
            { type:'property', name:'影院', icon:'🎬', color:'#2980b9', price:180, rent:28, group:'blue' },
            { type:'fate', name:'命运', icon:'🔮', color:'#8e44ad' },
            { type:'property', name:'游乐园', icon:'🎡', color:'#2980b9', price:200, rent:32, group:'blue' },
            { type:'tax', name:'税务', icon:'💰', color:'#c0392b' },
            { type:'property', name:'酒店', icon:'🏨', color:'#8e44ad', price:250, rent:40, group:'purple' },
            { type:'shop', name:'商店', icon:'🏪', color:'#e67e22' },
            { type:'property', name:'商场', icon:'🏬', color:'#8e44ad', price:280, rent:45, group:'purple' },
            { type:'chance', name:'机会', icon:'❓', color:'#2980b9' },
            { type:'property', name:'美食城', icon:'🍜', color:'#8e44ad', price:320, rent:50, group:'purple' },
            { type:'property', name:'皇宫宴会厅', icon:'👑', color:'#8e44ad', price:380, rent:55, group:'purple' },
        ],
        chance: [
            { text:'中彩票了！获得 200 金币', icon:'🎰', neg:false, fx:{t:'money',v:200} },
            { text:'年终奖！获得 150 金币', icon:'💼', neg:false, fx:{t:'money',v:150} },
            { text:'医疗费用，支付 80 金币', icon:'🏥', neg:true, fx:{t:'money',v:-80} },
            { text:'交通罚款，支付 60 金币', icon:'🚗', neg:true, fx:{t:'money',v:-60} },
            { text:'生日快乐！每位玩家送你 50 金币', icon:'🎂', neg:false, fx:{t:'take_all',v:50} },
            { text:'前进到起点！获得 200 金币', icon:'🏁', neg:false, fx:{t:'goto',v:0,bonus:200} },
            { text:'获得「遥控骰子」道具 ×1', icon:'🎲', neg:false, fx:{t:'item',v:'remoteDice'} },
            { text:'房屋维修，支付 100 金币', icon:'🔧', neg:true, fx:{t:'money',v:-100} },
            { text:'投资收益！获得 120 金币', icon:'📈', neg:false, fx:{t:'money',v:120} },
            { text:'被小偷光顾，损失 80 金币', icon:'🦹', neg:true, fx:{t:'money',v:-80} },
        ],
        fate: [
            { text:'外星人绑架！暂停一回合', icon:'👽', neg:true, fx:{t:'skip'} },
            { text:'瞬间移动！传送到随机地块', icon:'✨', neg:false, fx:{t:'random_tp'} },
            { text:'天降横财！获得 300 金币', icon:'💎', neg:false, fx:{t:'money',v:300} },
            { text:'地震！随机一块地产降一级', icon:'🌋', neg:true, fx:{t:'degrade'} },
            { text:'时光倒流！退回 3 步', icon:'⏪', neg:true, fx:{t:'back',v:3} },
            { text:'幸运星！获得 200 金币', icon:'⭐', neg:false, fx:{t:'money',v:200} },
            { text:'暴风雨！所有玩家支付 50 金币', icon:'🌊', neg:true, fx:{t:'all_pay',v:50} },
            { text:'获得「护盾」道具 ×1', icon:'🛡️', neg:false, fx:{t:'item',v:'shield'} },
            { text:'获得「炸弹」道具 ×1', icon:'💣', neg:false, fx:{t:'item',v:'bomb'} },
            { text:'进监狱！暂停一回合', icon:'🔒', neg:true, fx:{t:'jail'} },
        ],
    },
    space: {
        key:'space', name:'太空站', emoji:'🚀',
        colors: { board:'#0a1628', felt:'#122040', dark:'#050a14' },
        tiles: [
            { type:'start', name:'起点', icon:'🏁', color:'#f9a825' },
            { type:'property', name:'月球基地', icon:'🌙', color:'#5c6bc0', price:80, rent:12, group:'indigo' },
            { type:'chance', name:'探索', icon:'🔭', color:'#2980b9' },
            { type:'property', name:'火星殖民地', icon:'🔴', color:'#5c6bc0', price:100, rent:15, group:'indigo' },
            { type:'property', name:'土星环站', icon:'🪐', color:'#5c6bc0', price:110, rent:16, group:'indigo' },
            { type:'fate', name:'虫洞', icon:'🕳️', color:'#7b1fa2' },
            { type:'jail', name:'禁闭舱', icon:'⛓️', color:'#546e7a' },
            { type:'property', name:'小行星矿场', icon:'☄️', color:'#00897b', price:120, rent:18, group:'teal' },
            { type:'shop', name:'补给站', icon:'🛒', color:'#e67e22' },
            { type:'property', name:'星云实验室', icon:'🔬', color:'#00897b', price:140, rent:20, group:'teal' },
            { type:'property', name:'彗星观测台', icon:'🌠', color:'#00897b', price:150, rent:22, group:'teal' },
            { type:'chance', name:'探索', icon:'🔭', color:'#2980b9' },
            { type:'teleport', name:'虫洞', icon:'🌀', color:'#00acc1' },
            { type:'property', name:'空间站', icon:'🛸', color:'#1565c0', price:160, rent:25, group:'blue' },
            { type:'property', name:'星际港口', icon:'⚓', color:'#1565c0', price:180, rent:28, group:'blue' },
            { type:'fate', name:'虫洞', icon:'🕳️', color:'#7b1fa2' },
            { type:'property', name:'深空探测器', icon:'📡', color:'#1565c0', price:200, rent:32, group:'blue' },
            { type:'tax', name:'关税', icon:'💰', color:'#c0392b' },
            { type:'property', name:'母舰', icon:'🛰️', color:'#6a1b9a', price:250, rent:40, group:'purple' },
            { type:'shop', name:'补给站', icon:'🛒', color:'#e67e22' },
            { type:'property', name:'银河中心', icon:'🌌', color:'#6a1b9a', price:280, rent:45, group:'purple' },
            { type:'chance', name:'探索', icon:'🔭', color:'#2980b9' },
            { type:'property', name:'暗物质实验室', icon:'⚛️', color:'#6a1b9a', price:320, rent:50, group:'purple' },
            { type:'property', name:'黑洞之门', icon:'🕳️', color:'#6a1b9a', price:380, rent:55, group:'purple' },
        ],
        chance: [
            { text:'发现陨石矿脉！获得 200 星币', icon:'☄️', neg:false, fx:{t:'money',v:200} },
            { text:'联邦津贴！获得 150 星币', icon:'🏛️', neg:false, fx:{t:'money',v:150} },
            { text:'太空辐射维修，支付 80 星币', icon:'☢️', neg:true, fx:{t:'money',v:-80} },
            { text:'违规变轨罚款，支付 60 星币', icon:'🚦', neg:true, fx:{t:'money',v:-60} },
            { text:'星际贸易！每位船员送你 50 星币', icon:'🤝', neg:false, fx:{t:'take_all',v:50} },
            { text:'超光速跳跃到起点！获得 200 星币', icon:'⚡', neg:false, fx:{t:'goto',v:0,bonus:200} },
            { text:'获得「量子骰子」×1', icon:'🎲', neg:false, fx:{t:'item',v:'remoteDice'} },
            { text:'引擎故障，支付 100 星币', icon:'🔧', neg:true, fx:{t:'money',v:-100} },
            { text:'量子计算收益！获得 120 星币', icon:'💎', neg:false, fx:{t:'money',v:120} },
            { text:'太空海盗！损失 80 星币', icon:'🏴‍☠️', neg:true, fx:{t:'money',v:-80} },
        ],
        fate: [
            { text:'冬眠舱故障！暂停一回合', icon:'❄️', neg:true, fx:{t:'skip'} },
            { text:'虫洞跳跃！传送到随机区域', icon:'🌀', neg:false, fx:{t:'random_tp'} },
            { text:'发现宜居星球！获得 300 星币', icon:'🌍', neg:false, fx:{t:'money',v:300} },
            { text:'太阳耀斑！随机一个基地降一级', icon:'☀️', neg:true, fx:{t:'degrade'} },
            { text:'时空逆流！退回 3 步', icon:'⏪', neg:true, fx:{t:'back',v:3} },
            { text:'超新星能量！获得 200 星币', icon:'💫', neg:false, fx:{t:'money',v:200} },
            { text:'陨石雨！所有船员支付 50 星币', icon:'🌠', neg:true, fx:{t:'all_pay',v:50} },
            { text:'获得「力场护盾」×1', icon:'🛡️', neg:false, fx:{t:'item',v:'shield'} },
            { text:'获得「反物质弹」×1', icon:'💣', neg:false, fx:{t:'item',v:'bomb'} },
            { text:'被送入禁闭舱！暂停一回合', icon:'⛓️', neg:true, fx:{t:'jail'} },
        ],
    },
    magic: {
        key:'magic', name:'魔法学院', emoji:'🧙',
        colors: { board:'#1a0a2e', felt:'#2d1453', dark:'#0d0518' },
        tiles: [
            { type:'start', name:'学院门', icon:'🏰', color:'#f9a825' },
            { type:'property', name:'魔药学', icon:'🧪', color:'#ab47bc', price:80, rent:12, group:'violet' },
            { type:'chance', name:'预言', icon:'🔮', color:'#2980b9' },
            { type:'property', name:'符咒室', icon:'✨', color:'#ab47bc', price:100, rent:15, group:'violet' },
            { type:'property', name:'占卜屋', icon:'🔯', color:'#ab47bc', price:110, rent:16, group:'violet' },
            { type:'fate', name:'命运之轮', icon:'🎡', color:'#7b1fa2' },
            { type:'jail', name:'地牢', icon:'⛓️', color:'#546e7a' },
            { type:'property', name:'炼金工坊', icon:'⚗️', color:'#ef6c00', price:120, rent:18, group:'amber' },
            { type:'shop', name:'魔法商店', icon:'🏪', color:'#e67e22' },
            { type:'property', name:'召唤阵', icon:'⭕', color:'#ef6c00', price:140, rent:20, group:'amber' },
            { type:'property', name:'魔杖工坊', icon:'🪄', color:'#ef6c00', price:150, rent:22, group:'amber' },
            { type:'chance', name:'预言', icon:'🔮', color:'#2980b9' },
            { type:'teleport', name:'传送法阵', icon:'🌀', color:'#00acc1' },
            { type:'property', name:'咒语塔', icon:'🗼', color:'#1565c0', price:160, rent:25, group:'royal' },
            { type:'property', name:'幻兽园', icon:'🦄', color:'#1565c0', price:180, rent:28, group:'royal' },
            { type:'fate', name:'命运之轮', icon:'🎡', color:'#7b1fa2' },
            { type:'property', name:'星辰台', icon:'⭐', color:'#1565c0', price:200, rent:32, group:'royal' },
            { type:'tax', name:'魔法税', icon:'💰', color:'#c0392b' },
            { type:'property', name:'龙巢', icon:'🐉', color:'#8e24aa', price:250, rent:40, group:'elder' },
            { type:'shop', name:'魔法商店', icon:'🏪', color:'#e67e22' },
            { type:'property', name:'圣殿', icon:'⛪', color:'#8e24aa', price:280, rent:45, group:'elder' },
            { type:'chance', name:'预言', icon:'🔮', color:'#2980b9' },
            { type:'property', name:'禁忌图书馆', icon:'📖', color:'#8e24aa', price:320, rent:50, group:'elder' },
            { type:'property', name:'永恒之塔', icon:'🏛️', color:'#8e24aa', price:380, rent:55, group:'elder' },
        ],
        chance: [
            { text:'点石成金！获得 200 金币', icon:'🪄', neg:false, fx:{t:'money',v:200} },
            { text:'炼金成功！获得 150 金币', icon:'⚗️', neg:false, fx:{t:'money',v:150} },
            { text:'魔药爆炸，支付 80 金币', icon:'💥', neg:true, fx:{t:'money',v:-80} },
            { text:'违规施法罚款，支付 60 金币', icon:'📜', neg:true, fx:{t:'money',v:-60} },
            { text:'丰收咒！每位巫师送你 50 金币', icon:'🌾', neg:false, fx:{t:'take_all',v:50} },
            { text:'飞路粉传送回起点！获得 200 金币', icon:'🔥', neg:false, fx:{t:'goto',v:0,bonus:200} },
            { text:'获得「预言水晶球」×1', icon:'🎲', neg:false, fx:{t:'item',v:'remoteDice'} },
            { text:'法杖损坏，支付 100 金币', icon:'🔧', neg:true, fx:{t:'money',v:-100} },
            { text:'古代宝藏！获得 120 金币', icon:'🏺', neg:false, fx:{t:'money',v:120} },
            { text:'诅咒之雾，损失 80 金币', icon:'🌫️', neg:true, fx:{t:'money',v:-80} },
        ],
        fate: [
            { text:'石化咒！暂停一回合', icon:'🗿', neg:true, fx:{t:'skip'} },
            { text:'幻影移形！传送到随机区域', icon:'💨', neg:false, fx:{t:'random_tp'} },
            { text:'发现贤者之石！获得 300 金币', icon:'💎', neg:false, fx:{t:'money',v:300} },
            { text:'魔法地震！随机一座建筑降一级', icon:'🌋', neg:true, fx:{t:'degrade'} },
            { text:'时间倒流咒！退回 3 步', icon:'⏪', neg:true, fx:{t:'back',v:3} },
            { text:'幸运星祝福！获得 200 金币', icon:'⭐', neg:false, fx:{t:'money',v:200} },
            { text:'黑魔法风暴！所有巫师支付 50 金币', icon:'🌪️', neg:true, fx:{t:'all_pay',v:50} },
            { text:'获得「铁甲护符」×1', icon:'🛡️', neg:false, fx:{t:'item',v:'shield'} },
            { text:'获得「龙息弹」×1', icon:'💣', neg:false, fx:{t:'item',v:'bomb'} },
            { text:'被关入地牢！暂停一回合', icon:'⛓️', neg:true, fx:{t:'jail'} },
        ],
    },
    pirate: {
        key:'pirate', name:'海盗岛', emoji:'🏴‍☠️',
        colors: { board:'#1a2a38', felt:'#243a4a', dark:'#0d1a22' },
        tiles: [
            { type:'start', name:'港口', icon:'⚓', color:'#f9a825' },
            { type:'property', name:'朗姆酒馆', icon:'🍺', color:'#8d6e63', price:80, rent:12, group:'brown' },
            { type:'chance', name:'藏宝图', icon:'🗺️', color:'#2980b9' },
            { type:'property', name:'造船厂', icon:'⛵', color:'#8d6e63', price:100, rent:15, group:'brown' },
            { type:'property', name:'渔村', icon:'🎣', color:'#8d6e63', price:110, rent:16, group:'brown' },
            { type:'fate', name:'海神', icon:'🔱', color:'#7b1fa2' },
            { type:'jail', name:'水牢', icon:'⛓️', color:'#546e7a' },
            { type:'property', name:'珊瑚礁', icon:'🪸', color:'#00897b', price:120, rent:18, group:'teal' },
            { type:'shop', name:'黑市', icon:'🏴', color:'#e67e22' },
            { type:'property', name:'灯塔', icon:'🗼', color:'#00897b', price:140, rent:20, group:'teal' },
            { type:'property', name:'走私洞穴', icon:'🕯️', color:'#00897b', price:150, rent:22, group:'teal' },
            { type:'chance', name:'藏宝图', icon:'🗺️', color:'#2980b9' },
            { type:'teleport', name:'漩涡', icon:'🌀', color:'#00acc1' },
            { type:'property', name:'藏宝洞', icon:'💎', color:'#1565c0', price:160, rent:25, group:'navy' },
            { type:'property', name:'战舰', icon:'🚢', color:'#1565c0', price:180, rent:28, group:'navy' },
            { type:'fate', name:'海神', icon:'🔱', color:'#7b1fa2' },
            { type:'property', name:'军火库', icon:'💣', color:'#1565c0', price:200, rent:32, group:'navy' },
            { type:'tax', name:'过路费', icon:'💰', color:'#c0392b' },
            { type:'property', name:'海盗要塞', icon:'🏰', color:'#6a1b9a', price:250, rent:40, group:'royal' },
            { type:'shop', name:'黑市', icon:'🏴', color:'#e67e22' },
            { type:'property', name:'海神殿', icon:'🏛️', color:'#6a1b9a', price:280, rent:45, group:'royal' },
            { type:'chance', name:'藏宝图', icon:'🗺️', color:'#2980b9' },
            { type:'property', name:'幽灵船', icon:'👻', color:'#6a1b9a', price:320, rent:50, group:'royal' },
            { type:'property', name:'骷髅岛', icon:'💀', color:'#6a1b9a', price:380, rent:55, group:'royal' },
        ],
        chance: [
            { text:'发现沉船宝藏！获得 200 金币', icon:'🚢', neg:false, fx:{t:'money',v:200} },
            { text:'劫掠商船！获得 150 金币', icon:'⚔️', neg:false, fx:{t:'money',v:150} },
            { text:'船体维修，支付 80 金币', icon:'🔧', neg:true, fx:{t:'money',v:-80} },
            { text:'海军追捕罚款，支付 60 金币', icon:'🏛️', neg:true, fx:{t:'money',v:-60} },
            { text:'分赃！每位海盗送你 50 金币', icon:'🤑', neg:false, fx:{t:'take_all',v:50} },
            { text:'顺风回到了港口！获得 200 金币', icon:'⚓', neg:false, fx:{t:'goto',v:0,bonus:200} },
            { text:'获得「幸运骰子」×1', icon:'🎲', neg:false, fx:{t:'item',v:'remoteDice'} },
            { text:'船帆损坏，支付 100 金币', icon:'💨', neg:true, fx:{t:'money',v:-100} },
            { text:'发现海底遗迹！获得 120 金币', icon:'🏺', neg:false, fx:{t:'money',v:120} },
            { text:'鲨鱼袭击！损失 80 金币', icon:'🦈', neg:true, fx:{t:'money',v:-80} },
        ],
        fate: [
            { text:'被海妖迷惑！暂停一回合', icon:'🧜', neg:true, fx:{t:'skip'} },
            { text:'漩涡传送！传送到随机区域', icon:'🌀', neg:false, fx:{t:'random_tp'} },
            { text:'发现传说宝藏！获得 300 金币', icon:'💰', neg:false, fx:{t:'money',v:300} },
            { text:'海啸！随机一座建筑降一级', icon:'🌊', neg:true, fx:{t:'degrade'} },
            { text:'逆流！退回 3 步', icon:'⏪', neg:true, fx:{t:'back',v:3} },
            { text:'月光宝盒！获得 200 金币', icon:'🌙', neg:false, fx:{t:'money',v:200} },
            { text:'暴风雨！所有海盗支付 50 金币', icon:'⛈️', neg:true, fx:{t:'all_pay',v:50} },
            { text:'获得「船盾」×1', icon:'🛡️', neg:false, fx:{t:'item',v:'shield'} },
            { text:'获得「火药桶」×1', icon:'💣', neg:false, fx:{t:'item',v:'bomb'} },
            { text:'被关入水牢！暂停一回合', icon:'⛓️', neg:true, fx:{t:'jail'} },
        ],
    },
};

// ============================================================
//  ROOMS & GAME ENGINE
// ============================================================
const rooms = new Map();

function createRoom(hostWs, nickname, theme) {
    let code;
    do { code = genRoomCode(); } while (rooms.has(code));
    const room = {
        code,
        theme: theme || 'food',
        phase: 'lobby', // lobby | playing | gameOver
        hostId: null,
        players: [],
        game: null,
        lastEvents: [],
    };
    const p = addPlayer(room, hostWs, nickname);
    room.hostId = p.id;
    rooms.set(code, room);
    return room;
}

function addPlayer(room, ws, nickname, isAI = false) {
    const id = room.players.length;
    const p = {
        id, nickname: nickname || PLAYER_NAMES[id],
        money: 1500, pos: 0, bankrupt: false,
        inJail: 0, skipTurn: false,
        items: { barrier:0, remoteDice:0, priceCard:0, shield:0, bomb:0 },
        isAI,
        ws: isAI ? { send: ()=>{}, readyState: 1, _roomCode: null, _playerId: null } : ws,
    };
    room.players.push(p);
    p.ws._roomCode = room.code;
    p.ws._playerId = id;
    return p;
}

function addAIPlayer(room) {
    const aiCount = room.players.filter(p => p.isAI).length;
    if (aiCount >= 3 || room.players.length >= 4) return null;
    return addPlayer(room, null, AI_NAMES[aiCount], true);
}

function findRoom(code) { return rooms.get(code); }

function removePlayerFromRoom(room, playerId) {
    const idx = room.players.findIndex(p => p.id === playerId);
    if (idx === -1) return;
    room.players[idx].ws = null;
    // If in lobby, remove; if in game, mark as bankrupt/disconnected
    if (room.phase === 'lobby') {
        room.players.splice(idx, 1);
        // Re-index remaining
        room.players.forEach((p, i) => { p.id = i; if (p.ws) p.ws._playerId = i; });
        if (room.players.length === 0) { rooms.delete(room.code); return; }
        if (room.hostId === playerId) room.hostId = room.players[0].id;
    } else if (room.phase === 'playing') {
        const gp = room.game.players[playerId];
        if (gp && !gp.bankrupt) {
            gp.isAI = true;
            addLog(room, `🤖 ${gp.name} 转为AI托管`, 'highlight');
            broadcastState(room, [{ t:'msg', text:`${gp.name} 转为AI托管`, type:'highlight' }]);
            // If it was this player's turn, trigger AI
            if (room.game.cur === playerId) {
                maybeAITurn(room);
            }
        }
    }
}

function initGame(room) {
    const theme = THEMES[room.theme];
    const n = room.players.length;
    const tileStates = theme.tiles.map((td, i) => ({
        idx: i, owner: null, level: 1, barrier: null, priceBoost: 0,
    }));
    room.game = {
        players: room.players.map((p, i) => ({
            id: i, name: p.nickname || PLAYER_NAMES[i],
            money: 1500, pos: 0, bankrupt: false,
            inJail: 0, skipTurn: false,
            items: { barrier:0, remoteDice:0, priceCard:0, shield:0, bomb:0 },
            isAI: !!p.isAI,
        })),
        cur: 0, dice: [1, 1], phase: 'roll',
        tileStates, doubleCount: 0,
        round: 1, turnCount: 0, numPlayers: n,
        themeKey: room.theme, winner: null,
        pending: null,
    };
    room.phase = 'playing';
    addLog(room, `游戏开始！${n} 位玩家，主题: ${theme.name}`, 'highlight');
    addLog(room, `${room.game.players[0].name} 的回合`, 'highlight');
}

function addLog(room, text, type) {
    room.lastEvents.push({ t:'msg', text, type: type||'' });
}

function currentPlayer(room) { return room.game.players[room.game.cur]; }
function countAlive(room) { return room.game.players.filter(p => !p.bankrupt).length; }
function nextAlive(room) {
    let idx = room.game.cur;
    do { idx = (idx + 1) % room.game.numPlayers; } while (room.game.players[idx].bankrupt && idx !== room.game.cur);
    return idx;
}

// ============================================================
//  GAME ACTIONS (server-side processing)
// ============================================================
function handleRoll(room, playerId, forceValues) {
    if (room.game.phase !== 'roll' || room.game.cur !== playerId) return;
    room.game.phase = 'moving';
    room.lastEvents = [];

    const p = currentPlayer(room);
    const theme = THEMES[room.game.themeKey];
    const numTiles = theme.tiles.length;

    // Determine dice
    let d1, d2;
    if (forceValues) {
        [d1, d2] = forceValues;
        p.items.remoteDice = Math.max(0, (p.items.remoteDice || 0) - 1);
    } else {
        d1 = randInt(1, 6); d2 = randInt(1, 6);
    }
    room.game.dice = [d1, d2];
    const total = d1 + d2;
    const isDouble = d1 === d2;

    room.lastEvents.push({ t:'dice', d1, d2, double: isDouble });
    addLog(room, `${p.name} 掷出了 ${d1}+${d2}=${total}${isDouble ? ' (双数！)' : ''}`, 'highlight');

    // Jail check
    if (p.inJail > 0) {
        if (isDouble) {
            p.inJail = 0;
            addLog(room, `${p.name} 掷出双数，成功越狱！`, 'good');
        } else {
            p.inJail--;
            if (p.inJail <= 0) {
                p.inJail = 0;
                addLog(room, `${p.name} 刑满释放`, '');
            } else {
                addLog(room, `${p.name} 未能越狱，还需等待 ${p.inJail} 回合`, 'bad');
                room.game.phase = 'roll';
                advanceTurn(room);
                broadcastState(room);
                return;
            }
        }
    }

    if (isDouble) room.game.doubleCount++;
    else room.game.doubleCount = 0;

    // Three doubles = jail
    if (room.game.doubleCount >= 3) {
        addLog(room, `${p.name} 连续三次双数，进监狱！`, 'bad');
        p.pos = 5; p.inJail = 2; room.game.doubleCount = 0;
        room.game.phase = 'roll';
        advanceTurn(room);
        broadcastState(room);
        return;
    }

    // Move player
    const oldPos = p.pos;
    for (let i = 0; i < total; i++) {
        p.pos = (p.pos + 1) % numTiles;
        if (p.pos === 0 && oldPos !== 0) {
            p.money += 200;
            addLog(room, `${p.name} 经过起点，获得 $200`, 'good');
        }
    }
    room.lastEvents.push({ t:'move', player: playerId, from: oldPos, to: p.pos });

    // Resolve tile
    resolveTile(room, playerId);

    // Double = roll again
    if (isDouble && room.game.doubleCount > 0 && room.game.doubleCount < 3 && !p.bankrupt) {
        room.game.phase = 'roll';
        addLog(room, `${p.name} 掷出双数，可以再掷一次！`, 'highlight');
        broadcastState(room);
        maybeAITurn(room);
        return;
    }

    // End turn
    if (room.game.phase !== 'gameOver') {
        room.game.phase = 'roll';
        advanceTurn(room);
    }
    broadcastState(room);
    maybeAITurn(room);
}

function resolveTile(room, playerId) {
    const p = room.game.players[playerId];
    const theme = THEMES[room.game.themeKey];
    const idx = p.pos;
    const td = theme.tiles[idx];
    const ts = room.game.tileStates[idx];

    // Barrier check
    if (ts.barrier !== null && ts.barrier !== playerId) {
        addLog(room, `${p.name} 撞上了 ${PLAYER_NAMES[ts.barrier]} 的路障！停止前进`, 'bad');
        room.lastEvents.push({ t:'barrier', idx });
        ts.barrier = null;
        return;
    }
    if (ts.barrier === playerId) ts.barrier = null;

    switch (td.type) {
        case 'start': break;
        case 'jail':
            addLog(room, `${p.name} 只是路过监狱`, '');
            break;
        case 'tax': {
            const tax = Math.max(50, Math.floor(p.money * 0.15));
            p.money -= tax;
            addLog(room, `${p.name} 缴纳了 $${tax} 税款`, 'bad');
            room.lastEvents.push({ t:'money_fx', player: playerId, amount: -tax });
            break;
        }
        case 'teleport': {
            const dest = randInt(0, theme.tiles.length - 1);
            addLog(room, `${p.name} 被传送到了「${theme.tiles[dest].name}」！`, 'highlight');
            room.lastEvents.push({ t:'teleport', player: playerId, from: idx, to: dest });
            p.pos = dest;
            resolveTile(room, playerId);
            break;
        }
        case 'property':
            resolveProperty(room, playerId, idx);
            break;
        case 'chance':
            resolveCard(room, playerId, 'chance');
            break;
        case 'fate':
            resolveCard(room, playerId, 'fate');
            break;
        case 'shop':
            // Set pending shop action
            room.game.pending = { type: 'shop', player: playerId };
            room.game.phase = 'shop';
            break;
    }
}

function resolveProperty(room, playerId, idx) {
    const theme = THEMES[room.game.themeKey];
    const p = room.game.players[playerId];
    const td = theme.tiles[idx];
    const ts = room.game.tileStates[idx];

    if (ts.owner === null) {
        if (p.money >= td.price) {
            // Ask player to buy
            room.game.pending = { type: 'buy', player: playerId, tileIdx: idx };
            room.game.phase = 'pending';
        } else {
            addLog(room, `${p.name} 路过「${td.name}」，但买不起`, '');
        }
    } else if (ts.owner === playerId) {
        const cost = Math.floor(td.price * 0.5 * ts.level);
        if (ts.level < 4 && p.money >= cost) {
            room.game.pending = { type: 'upgrade', player: playerId, tileIdx: idx };
            room.game.phase = 'pending';
        } else {
            addLog(room, `${p.name} 回到了自己的「${td.name}」`, '');
        }
    } else {
        const owner = room.game.players[ts.owner];
        if (owner.bankrupt) return;
        let rent = td.rent * ts.level;
        if (ts.priceBoost > 0) rent *= 2;
        p.money -= rent;
        owner.money += rent;
        addLog(room, `${p.name} 向 ${owner.name} 支付了 $${rent} 租金`, 'bad');
        room.lastEvents.push({ t:'rent', from: playerId, to: ts.owner, amount: rent, idx });
        checkBankrupt(room, playerId);
    }
}

function resolveCard(room, playerId, deckType) {
    const theme = THEMES[room.game.themeKey];
    const deck = deckType === 'chance' ? theme.chance : theme.fate;
    const card = deck[randInt(0, deck.length - 1)];
    const p = room.game.players[playerId];
    const G = room.game;

    room.lastEvents.push({ t:'card', deckType, card: { text: card.text, icon: card.icon, neg: card.neg } });
    addLog(room, `${p.name}: ${card.icon} ${card.text}`, card.neg ? 'bad' : 'good');

    // Check shield for negative cards
    if (card.neg && p.items.shield > 0) {
        p.items.shield--;
        addLog(room, `${p.name} 的护盾抵挡了效果！`, 'good');
        room.lastEvents.push({ t:'shield', player: playerId });
        return;
    }

    // Apply effect
    const fx = card.fx;
    switch (fx.t) {
        case 'money':
            p.money += fx.v;
            room.lastEvents.push({ t:'money_fx', player: playerId, amount: fx.v });
            break;
        case 'take_all':
            G.players.forEach(o => {
                if (o !== p && !o.bankrupt) { o.money -= fx.v; p.money += fx.v; }
            });
            break;
        case 'goto':
            p.pos = fx.v;
            if (fx.bonus) p.money += fx.bonus;
            break;
        case 'item':
            p.items[fx.v] = (p.items[fx.v] || 0) + 1;
            break;
        case 'skip':
            p.skipTurn = true;
            break;
        case 'random_tp': {
            const numTiles = theme.tiles.length;
            p.pos = randInt(0, numTiles - 1);
            room.lastEvents.push({ t:'teleport', player: playerId, to: p.pos });
            break;
        }
        case 'degrade': {
            const owned = G.tileStates.filter(t => t.owner !== null && t.owner !== undefined);
            if (owned.length) {
                const t = owned[randInt(0, owned.length - 1)];
                if (t.level > 1) t.level--;
            }
            break;
        }
        case 'back': {
            const numTiles = theme.tiles.length;
            p.pos = (p.pos - fx.v + numTiles) % numTiles;
            break;
        }
        case 'all_pay':
            G.players.forEach(o => { if (!o.bankrupt) o.money -= fx.v; });
            break;
        case 'jail':
            p.pos = 5; p.inJail = 2;
            break;
    }

    // Check all players for bankruptcy
    G.players.forEach((pp, i) => checkBankrupt(room, i));
}

function checkBankrupt(room, playerId) {
    const p = room.game.players[playerId];
    if (p.money <= 0 && !p.bankrupt) {
        p.money = 0;
        p.bankrupt = true;
        addLog(room, `💀 ${p.name} 破产了！`, 'bad');
        room.lastEvents.push({ t:'bankrupt', player: playerId });
        // Release properties
        room.game.tileStates.forEach(ts => {
            if (ts.owner === playerId) { ts.owner = null; ts.level = 1; ts.priceBoost = 0; }
        });
        if (countAlive(room) <= 1) {
            room.game.phase = 'gameOver';
            const winner = room.game.players.find(pp => !pp.bankrupt);
            room.game.winner = winner ? winner.id : null;
            addLog(room, `🏆 ${winner ? winner.name : '无人'} 获得胜利！`, 'highlight');
            room.lastEvents.push({ t:'victory', winner: room.game.winner });
        }
    }
}

function advanceTurn(room) {
    if (room.game.phase === 'gameOver') return;
    room.game.turnCount++;
    const prev = room.game.cur;
    room.game.cur = nextAlive(room);
    if (room.game.cur <= prev) room.game.round++;
    room.game.tileStates.forEach(ts => { if (ts.priceBoost > 0) ts.priceBoost--; });
    room.game.doubleCount = 0;
    room.game.pending = null;
    const cp = currentPlayer(room);
    addLog(room, `—— ${cp.name} 的回合 ——`, 'highlight');
    room.lastEvents.push({ t:'turn', player: room.game.cur });
}

// ============================================================
//  CLIENT ACTION HANDLERS
// ============================================================
function handleClientMessage(room, playerId, msg) {
    if (!room || room.phase !== 'playing') return;
    const G = room.game;
    if (!G) return;

    switch (msg.action) {
        case 'roll': {
            if (G.phase !== 'roll' || G.cur !== playerId) return;
            const p = G.players[playerId];
            if (p.skipTurn) {
                p.skipTurn = false;
                addLog(room, `${p.name} 跳过了回合`, '');
                room.lastEvents = [];
                G.phase = 'roll';
                advanceTurn(room);
                broadcastState(room);
                maybeAITurn(room);
                return;
            }
            let forceValues = null;
            if (p.items.remoteDice > 0 && msg.d1 && msg.d2) {
                forceValues = [msg.d1, msg.d2];
            }
            handleRoll(room, playerId, forceValues);
            break;
        }
        case 'buy': {
            if (G.pending?.type !== 'buy' || G.pending.player !== playerId) return;
            const idx = G.pending.tileIdx;
            const theme = THEMES[G.themeKey];
            const td = theme.tiles[idx];
            const ts = G.tileStates[idx];
            const p = G.players[playerId];
            room.lastEvents = [];
            if (msg.accept && p.money >= td.price) {
                p.money -= td.price;
                ts.owner = playerId;
                ts.level = 1;
                addLog(room, `${p.name} 购买了「${td.name}」 $${td.price}`, 'good');
                room.lastEvents.push({ t:'buy', player: playerId, idx });
            } else {
                addLog(room, `${p.name} 跳过了「${td.name}」`, '');
            }
            G.pending = null;
            G.phase = 'roll';
            // Continue turn (check for doubles, etc.)
            finishResolve(room, playerId);
            maybeAITurn(room);
            break;
        }
        case 'upgrade': {
            if (G.pending?.type !== 'upgrade' || G.pending.player !== playerId) return;
            const idx = G.pending.tileIdx;
            const theme = THEMES[G.themeKey];
            const td = theme.tiles[idx];
            const ts = G.tileStates[idx];
            const p = G.players[playerId];
            room.lastEvents = [];
            const cost = Math.floor(td.price * 0.5 * ts.level);
            if (msg.accept && ts.level < 4 && p.money >= cost) {
                p.money -= cost;
                ts.level++;
                addLog(room, `${p.name} 升级了「${td.name}」到 Lv${ts.level}  $${cost}`, 'good');
                room.lastEvents.push({ t:'upgrade', player: playerId, idx, level: ts.level });
            } else {
                addLog(room, `${p.name} 跳过了升级`, '');
            }
            G.pending = null;
            G.phase = 'roll';
            finishResolve(room, playerId);
            maybeAITurn(room);
            break;
        }
        case 'shop_buy': {
            if (G.pending?.type !== 'shop' || G.pending.player !== playerId) return;
            const p = G.players[playerId];
            const item = SHOP_ITEMS.find(s => s.id === msg.itemId);
            room.lastEvents = [];
            if (item && p.money >= item.price) {
                p.money -= item.price;
                p.items[item.id] = (p.items[item.id] || 0) + 1;
                addLog(room, `${p.name} 购买了 ${item.icon}${item.name}  $${item.price}`, 'good');
                room.lastEvents.push({ t:'shop_buy', player: playerId, item: item.id });
                // Stay in shop for more purchases
            } else {
                addLog(room, '金币不足！', 'bad');
            }
            broadcastState(room);
            maybeAITurn(room);
            break;
        }
        case 'shop_close': {
            if (G.pending?.type !== 'shop' || G.pending.player !== playerId) return;
            room.lastEvents = [];
            G.pending = null;
            G.phase = 'roll';
            addLog(room, `${G.players[playerId].name} 离开了商店`, '');
            finishResolve(room, playerId);
            maybeAITurn(room);
            break;
        }
        case 'use_barrier': {
            if (G.phase !== 'roll' || G.cur !== playerId) return;
            const p = G.players[playerId];
            if (p.items.barrier <= 0) return;
            p.items.barrier--;
            G.tileStates[p.pos].barrier = playerId;
            room.lastEvents = [{ t:'barrier_place', player: playerId, idx: p.pos }];
            addLog(room, `${p.name} 在当前位置放置了路障`, '');
            broadcastState(room);
            maybeAITurn(room);
            break;
        }
        case 'use_priceCard': {
            if (G.phase !== 'roll' || G.cur !== playerId) return;
            const p = G.players[playerId];
            if (p.items.priceCard <= 0 || !msg.tileIdx) return;
            const ts = G.tileStates[msg.tileIdx];
            if (ts.owner !== playerId) return;
            p.items.priceCard--;
            ts.priceBoost = 3;
            room.lastEvents = [{ t:'price_boost', player: playerId, idx: msg.tileIdx }];
            addLog(room, `${p.name} 对「${THEMES[G.themeKey].tiles[msg.tileIdx].name}」使用了涨价卡`, 'good');
            broadcastState(room);
            maybeAITurn(room);
            break;
        }
        case 'use_bomb': {
            if (G.phase !== 'roll' || G.cur !== playerId) return;
            const p = G.players[playerId];
            if (p.items.bomb <= 0 || msg.tileIdx === undefined) return;
            const ts = G.tileStates[msg.tileIdx];
            const theme = THEMES[G.themeKey];
            const td = theme.tiles[msg.tileIdx];
            if (td.type !== 'property' || ts.owner === null) return;
            p.items.bomb--;
            const prevOwner = ts.owner;
            ts.owner = null; ts.level = 1; ts.priceBoost = 0;
            room.lastEvents = [{ t:'bomb', player: playerId, idx: msg.tileIdx }];
            addLog(room, `${p.name} 炸毁了「${td.name}」！`, 'bad');
            broadcastState(room);
            maybeAITurn(room);
            break;
        }
        case 'pay_jail': {
            if (G.phase !== 'roll' || G.cur !== playerId) return;
            const p = G.players[playerId];
            if (p.inJail <= 0 || p.money < 100) return;
            p.money -= 100;
            p.inJail = 0;
            room.lastEvents = [];
            addLog(room, `${p.name} 支付了出狱费 $100`, 'bad');
            broadcastState(room);
            maybeAITurn(room);
            break;
        }
    }
}

function finishResolve(room, playerId) {
    const G = room.game;
    const p = G.players[playerId];
    const isDouble = G.dice[0] === G.dice[1];

    // If came from a dice roll and got doubles, same player rolls again
    if (isDouble && G.doubleCount > 0 && G.doubleCount < 3 && !p.bankrupt && G.phase === 'roll') {
        addLog(room, `${p.name} 掷出双数，可以再掷一次！`, 'highlight');
        broadcastState(room);
        maybeAITurn(room);
        return;
    }

    if (G.phase !== 'gameOver') {
        G.phase = 'roll';
        advanceTurn(room);
    }
    broadcastState(room);
    maybeAITurn(room);
}

// ============================================================
//  AI DECISION LOGIC
// ============================================================
async function aiTakeAction(room) {
    if (!room || room.phase !== 'playing') return;
    const G = room.game;
    if (!G || G.phase === 'gameOver') return;
    const p = G.players[G.cur];
    if (!p || !p.isAI || p.bankrupt) return;

    await delay(AI_DELAY);
    // Re-check after delay
    if (!room.game || room.game.phase === 'gameOver') return;
    if (room.game.cur !== p.id) return;

    const theme = THEMES[G.themeKey];

    switch (G.phase) {
        case 'roll': {
            if (p.skipTurn) {
                p.skipTurn = false;
                addLog(room, `${p.name} 跳过了回合`, '');
                G.phase = 'roll';
                advanceTurn(room);
                broadcastState(room);
                maybeAITurn(room);
                return;
            }
            if (p.inJail > 0 && p.money >= 200) {
                p.money -= 100;
                p.inJail = 0;
                addLog(room, `${p.name} 支付了出狱费 $100`, '');
            }
            let forceValues = null;
            if (p.items.remoteDice > 0) {
                forceValues = [randInt(1,6), randInt(1,6)];
            }
            handleRoll(room, p.id, forceValues);
            break;
        }
        case 'pending': {
            const pending = G.pending;
            if (!pending || pending.player !== p.id) return;

            if (pending.type === 'buy') {
                const td = theme.tiles[pending.tileIdx];
                const cost = td.price;
                const accept = p.money >= cost * 1.3;

                room.lastEvents = [];
                if (accept) {
                    p.money -= cost;
                    G.tileStates[pending.tileIdx].owner = p.id;
                    G.tileStates[pending.tileIdx].level = 1;
                    addLog(room, `${p.name} 购买了「${td.name}」 $${cost}`, 'good');
                    room.lastEvents.push({ t:'buy', player: p.id, idx: pending.tileIdx });
                } else {
                    addLog(room, `${p.name} 跳过了「${td.name}」`, '');
                }
                G.pending = null;
                G.phase = 'roll';
                finishResolve(room, p.id);
            }
            else if (pending.type === 'upgrade') {
                const td = theme.tiles[pending.tileIdx];
                const ts = G.tileStates[pending.tileIdx];
                const cost = Math.floor(td.price * 0.5 * ts.level);
                const sameGroup = G.tileStates.filter((t, i) =>
                    t.owner === p.id && theme.tiles[i].group === td.group
                ).length;
                const accept = p.money >= cost * 2 && ts.level < 3 && sameGroup >= 2;

                room.lastEvents = [];
                if (accept) {
                    p.money -= cost;
                    ts.level++;
                    addLog(room, `${p.name} 升级了「${td.name}」到 Lv${ts.level} $${cost}`, 'good');
                    room.lastEvents.push({ t:'upgrade', player: p.id, idx: pending.tileIdx, level: ts.level });
                } else {
                    addLog(room, `${p.name} 跳过了升级`, '');
                }
                G.pending = null;
                G.phase = 'roll';
                finishResolve(room, p.id);
            }
            break;
        }
        case 'shop': {
            if (G.pending?.type !== 'shop' || G.pending.player !== p.id) return;

            let bought = true;
            while (bought) {
                bought = false;
                if (p.money >= 120) {
                    const choice = p.items.bomb < 2 ? SHOP_ITEMS.find(s => s.id === 'bomb') :
                                   p.items.shield < 2 ? SHOP_ITEMS.find(s => s.id === 'shield') :
                                   p.items.remoteDice < 1 ? SHOP_ITEMS.find(s => s.id === 'remoteDice') : null;
                    if (choice && p.money >= choice.price) {
                        p.money -= choice.price;
                        p.items[choice.id] = (p.items[choice.id] || 0) + 1;
                        addLog(room, `${p.name} 购买了 ${choice.icon}${choice.name} $${choice.price}`, 'good');
                        room.lastEvents = [{ t:'shop_buy', player: p.id, item: choice.id }];
                        broadcastState(room);
                        bought = true;
                        await delay(300);
                    }
                }
            }

            room.lastEvents = [];
            G.pending = null;
            G.phase = 'roll';
            addLog(room, `${p.name} 离开了商店`, '');
            finishResolve(room, p.id);
            break;
        }
    }
}

function maybeAITurn(room) {
    if (!room || room.phase !== 'playing' || !room.game) return;
    const G = room.game;
    if (G.phase === 'gameOver') return;
    const cur = G.players[G.cur];
    if (cur && cur.isAI && !cur.bankrupt) {
        if (G.phase === 'roll' || G.phase === 'pending' || G.phase === 'shop') {
            setTimeout(() => aiTakeAction(room), 100);
        }
    }
}

// ============================================================
//  BROADCAST
// ============================================================
function buildPublicState(room) {
    const G = room.game;
    if (!G) return null;
    const theme = THEMES[G.themeKey];
    return {
        players: G.players.map(p => ({
            id: p.id, name: p.name, money: p.money, pos: p.pos,
            bankrupt: p.bankrupt, inJail: p.inJail, skipTurn: p.skipTurn,
            items: { ...p.items }, isAI: !!p.isAI,
        })),
        cur: G.cur, dice: G.dice, phase: G.phase,
        tileStates: G.tileStates.map(ts => ({ ...ts })),
        doubleCount: G.doubleCount, round: G.round, turnCount: G.turnCount,
        numPlayers: G.numPlayers, themeKey: G.themeKey,
        winner: G.winner, pending: G.pending ? { ...G.pending } : null,
        themeTiles: theme.tiles,
        themeColors: theme.colors,
    };
}

function broadcastState(room, extraEvents) {
    const events = extraEvents || room.lastEvents || [];
    const state = buildPublicState(room);
    const payload = { type: 'state', state, events, shopItems: SHOP_ITEMS };
    const msg = JSON.stringify(payload);
    room.players.forEach(p => {
        if (p.ws && p.ws.readyState === WebSocket.OPEN) {
            p.ws.send(msg);
        }
    });
    room.lastEvents = [];
}

function broadcastLobby(room) {
    const payload = {
        type: 'lobby',
        code: room.code,
        theme: room.theme,
        hostId: room.hostId,
        players: room.players.map(p => ({ id: p.id, nickname: p.nickname || PLAYER_NAMES[p.id], isAI: !!p.isAI })),
        themes: Object.keys(THEMES).map(k => ({ key: k, name: THEMES[k].name, emoji: THEMES[k].emoji })),
    };
    const msg = JSON.stringify(payload);
    room.players.forEach(p => {
        if (p.ws && p.ws.readyState === WebSocket.OPEN) p.ws.send(msg);
    });
}

// ============================================================
//  WEBSOCKET HANDLER
// ============================================================
wss.on('connection', (ws) => {
    ws._roomCode = null;
    ws._playerId = null;

    ws.on('message', (raw) => {
        let msg;
        try { msg = JSON.parse(raw); } catch { return; }

        switch (msg.type) {
            case 'create': {
                const room = createRoom(ws, msg.nickname, msg.theme);
                ws.send(JSON.stringify({ type: 'created', code: room.code, playerId: ws._playerId }));
                broadcastLobby(room);
                break;
            }
            case 'join': {
                const room = findRoom(msg.code?.toUpperCase());
                if (!room) { ws.send(JSON.stringify({ type: 'error', msg: '房间不存在' })); return; }
                if (room.phase !== 'lobby') { ws.send(JSON.stringify({ type: 'error', msg: '游戏已开始' })); return; }
                if (room.players.length >= 4) { ws.send(JSON.stringify({ type: 'error', msg: '房间已满' })); return; }
                addPlayer(room, ws, msg.nickname);
                ws.send(JSON.stringify({ type: 'joined', code: room.code, playerId: ws._playerId }));
                broadcastLobby(room);
                break;
            }
            case 'set_theme': {
                const room = findRoom(ws._roomCode);
                if (!room || room.hostId !== ws._playerId) return;
                if (THEMES[msg.theme]) { room.theme = msg.theme; broadcastLobby(room); }
                break;
            }
            case 'add_ai': {
                const room = findRoom(ws._roomCode);
                if (!room || room.hostId !== ws._playerId) return;
                if (room.phase !== 'lobby') return;
                const aiP = addAIPlayer(room);
                if (aiP) broadcastLobby(room);
                break;
            }
            case 'remove_ai': {
                const room = findRoom(ws._roomCode);
                if (!room || room.hostId !== ws._playerId) return;
                if (room.phase !== 'lobby') return;
                const lastAI = room.players.map((p, i) => p.isAI ? i : -1).filter(i => i >= 0).pop();
                if (lastAI !== undefined) {
                    room.players.splice(lastAI, 1);
                    room.players.forEach((p, i) => { p.id = i; if (p.ws) p.ws._playerId = i; });
                    broadcastLobby(room);
                }
                break;
            }
            case 'start': {
                const room = findRoom(ws._roomCode);
                if (!room || room.hostId !== ws._playerId) return;
                if (room.players.length < 2) { ws.send(JSON.stringify({ type: 'error', msg: '至少需要2位玩家' })); return; }
                initGame(room);
                room.lastEvents = [];
                addLog(room, `游戏开始！每位玩家获得 $1500`, 'highlight');
                addLog(room, `${currentPlayer(room).name} 的回合`, 'highlight');
                broadcastState(room);
                maybeAITurn(room);
                break;
            }
            case 'action': {
                const room = findRoom(ws._roomCode);
                if (!room) return;
                handleClientMessage(room, ws._playerId, msg);
                break;
            }
        }
    });

    ws.on('close', () => {
        if (ws._roomCode) {
            const room = findRoom(ws._roomCode);
            if (room) {
                removePlayerFromRoom(room, ws._playerId);
                if (room.phase === 'lobby') broadcastLobby(room);
                else if (room.phase === 'playing') broadcastState(room);
            }
        }
    });
});

// ============================================================
//  START
// ============================================================
const PORT = process.env.PORT || 5007;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Board Tycoon Online server running at http://0.0.0.0:${PORT}`);
});
