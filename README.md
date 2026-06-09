# 🎲 大富翁游戏 - 项目规划

## 项目概述

这是一个支持 **2-6人** 的经典大富翁游戏，采用现代前端技术栈，支持本地多人和在线多人模式。

## 技术栈

- **前端框架**：原生 JavaScript (ES6+)
- **UI 框架**：HTML5 + CSS3 + CSS Grid（20×12 长方形棋盘，横屏响应式布局）
- **状态管理**：发布-订阅模式（引擎内置 on/emit）
- **构建工具**：Vite
- **测试框架**：Vitest + jsdom
- **代码规范**：ESLint + Prettier

## 目录结构

```
Monopoly-game/
├── README.md                       # 项目说明
├── package.json                    # 项目配置
├── vite.config.js                  # Vite 配置
├── .gitignore                      # Git 忽略文件
│
├── doc/                            # 设计文档
│   ├── README.md                   # 文档索引
│   ├── game-rules.md              # 游戏规则
│   ├── board-squares.md           # 棋盘格子
│   ├── cards.md                   # 卡牌设计
│   └── maps.md                    # 地图设计
│
├── src/                            # 源代码
│   ├── index.html                  # 入口 HTML
│   ├── main.js                     # 入口文件
│   │
│   ├── core/                       # 核心游戏引擎
│   │   ├── Game.js                 # 游戏主类
│   │   ├── Board.js                # 棋盘管理
│   │   ├── Player.js               # 玩家管理
│   │   ├── Dice.js                 # 骰子系统
│   │   ├── Bank.js                 # 银行系统
│   │   └── CardDeck.js             # 卡牌系统
│   │
│   ├── config/                     # 配置文件
│   │   ├── gameConfig.js           # 游戏配置
│   │   ├── boardConfig.js          # 棋盘配置（60格定义）
│   │   └── cardConfig.js           # 卡牌配置
│   │
│   ├── utils/                      # 工具函数
│   │   └── helpers.js              # 通用工具
│   │
│   └── ui/                         # 用户界面
│       ├── App.js                  # 应用主控
│       ├── GameManager.js          # UI 与引擎桥接
│       │
│       ├── components/             # UI 组件
│       │   ├── GameSetup.js        # 游戏设置
│       │   ├── GameBoard.js        # 游戏主界面
│       │   ├── Board.js            # 棋盘渲染
│       │   ├── TileRenderer.js     # 格子渲染
│       │   ├── PlayerPiece.js      # 玩家棋子
│       │   ├── PlayerPanel.js      # 玩家面板
│       │   ├── DicePanel.js        # 骰子面板
│       │   ├── ActionPanel.js      # 操作面板
│       │   ├── GameLog.js          # 游戏日志
│       │   ├── GameOver.js         # 游戏结束
│       │   └── Modal.js            # 通用弹窗
│       │
│       └── styles/                 # 样式文件
│           ├── main.css            # 全局样式
│           ├── setup.css           # 设置页样式
│           ├── board.css           # 棋盘样式
│           ├── tile.css            # 格子样式
│           ├── panel.css           # 面板样式
│           ├── dice.css            # 骰子样式
│           ├── modal.css           # 弹窗样式
│           └── animations.css      # 动画效果
│
├── assets/                         # 静态资源
│   ├── images/                     # 图片资源
│   ├── audio/                      # 音频资源
│   └── fonts/                      # 字体资源
│
└── tests/                          # 测试文件
    ├── setup.js                    # 测试设置
    ├── unit/                       # 单元测试
    │   ├── Game.test.js
    │   ├── Board.test.js
    │   ├── Player.test.js
    │   ├── Dice.test.js
    │   └── helpers.test.js
    └── ui/                         # UI 测试
        ├── Board.test.js
        └── GameManager.test.js
```

## 模块设计

### 1. 核心游戏引擎 (src/core/)

负责游戏的核心逻辑，与 UI 解耦：

- **Game.js** - 游戏主类，协调各模块
- **Board.js** - 棋盘管理，格子定义和位置计算
- **Player.js** - 玩家管理，资产、位置、状态
- **Dice.js** - 骰子系统，随机数生成
- **Bank.js** - 银行系统，资金管理
- **CardDeck.js** - 卡牌系统，命运卡和机会卡

### 2. 用户界面 (src/ui/)

负责渲染和用户交互，通过发布-订阅模式与核心引擎通信：

- **App.js** - 应用主控，管理页面切换
- **GameManager.js** - UI 与引擎的桥接层
- **components/** - UI 组件（棋盘、面板、弹窗等）
- **styles/** - CSS 样式（CSS Grid 布局）

### 3. 工具函数 (src/utils/)

通用工具函数：

- **helpers.js** - 通用工具（随机数、洗牌、格式化等）

### 4. 配置文件 (src/config/)

游戏配置：

- **gameConfig.js** - 游戏配置（初始资金、工资等）
- **boardConfig.js** - 棋盘配置（60格定义）
- **cardConfig.js** - 卡牌配置（命运卡、机会卡）

---

## 实现路线图

### 路线图总览

| 阶段 | 周期 | 目标 |
|------|------|------|
| 阶段一 | 1-2周 | 基础框架搭建 |
| 阶段二 | 3-4周 | 核心游戏逻辑 |
| 阶段三 | 5周 | 卡牌系统 |
| 阶段四 | 6周 | 交易系统 |
| 阶段五 | 7-8周 | 多人模式 |
| 阶段六 | 9周 | UI 优化 |
| 阶段七 | 10-11周 | 测试和优化 |

---

### 🎯 阶段一：基础框架（第1-2周）

**目标**：搭建项目基础架构

- [x] 初始化项目结构
- [x] 配置开发环境（Vite、ESLint、Prettier）
- [x] 实现核心游戏引擎骨架
- [x] 编写基础测试用例
- [ ] 创建 UI 框架（App、GameManager）
- [ ] 实现棋盘渲染（CSS Grid）
- [ ] 实现基础 UI 组件（GameSetup、PlayerPanel、DicePanel）

**交付物**：
- 可运行的项目框架
- 基础游戏引擎
- 单元测试覆盖
- 可交互的棋盘界面

---

### 🎯 阶段二：核心功能（第3-4周）

**目标**：实现核心游戏逻辑

- [x] 实现棋盘系统（60格）
- [x] 实现玩家系统（移动、资产）
- [x] 实现骰子系统
- [x] 实现地产系统（购买、租金）
- [x] 实现银行系统
- [x] 实现景点格子
- [x] 实现其他格子（抽奖、投资、股票等）
- [ ] 实现完整游戏流程（掷骰→移动→落地→操作→结束回合）

**交付物**：
- 可玩的基础版本
- 单人游戏模式
- 完整的格子效果

---

### 🎯 阶段三：卡牌系统（第5周）

**目标**：实现卡牌和特殊格子

- [x] 实现命运卡（5张）
- [x] 实现机会卡（5张）
- [x] 实现特殊格子效果
- [x] 实现景点格子
- [x] 实现其他格子（抽奖、投资等）
- [ ] 实现卡牌 UI 动画

**交付物**：
- 完整的卡牌系统
- 特殊格子效果
- 卡牌动画效果

---

### 🎯 阶段四：交易系统（第6周）

**目标**：实现玩家交互

- [x] 实现交易系统
- [ ] 实现拍卖系统
- [x] 实现抵押系统
- [ ] 实现建造系统（房屋、酒店）
- [ ] 实现交易 UI
- [ ] 实现游戏日志

**交付物**：
- 完整的交易系统
- 建造系统
- 游戏日志功能

---

### 🎯 阶段五：多人模式（第7-8周）

**目标**：实现本地多人模式

- [ ] 实现本地多人模式（热座）
- [ ] 实现玩家切换动画
- [ ] 实现交易系统 UI
- [ ] 实现拍卖系统 UI

**交付物**：
- 完整的本地多人游戏体验
- 交易和拍卖系统

---

### 🎯 阶段六：UI 优化（第9周）

**目标**：优化用户界面和体验

- [ ] 实现棋盘渲染优化
- [ ] 实现动画效果
- [ ] 实现音效系统
- [ ] 实现主题切换
- [ ] 实现响应式设计
- [ ] 实现无障碍支持

**交付物**：
- 精美的 UI 界面
- 流畅的动画效果
- 音效系统

---

### 🎯 阶段七：测试和优化（第10-11周）

**目标**：测试、优化和发布

- [x] 编写完整的单元测试
- [ ] 编写集成测试
- [ ] 编写端到端测试
- [ ] 性能优化
- [ ] Bug 修复
- [ ] 文档完善

**交付物**：
- 完整的测试覆盖
- 性能优化版本
- 完整的文档

---

## 开发规范

### 代码风格

- 使用 ES6+ 语法
- 使用模块化开发
- 使用 JSDoc 注释
- 遵循 ESLint 规则

### 命名规范

- 文件名：PascalCase（类文件）或 camelCase（工具文件）
- 类名：PascalCase
- 函数名：camelCase
- 常量：UPPER_SNAKE_CASE
- CSS 类名：kebab-case

### 提交规范

- feat: 新功能
- fix: 修复 bug
- docs: 文档更新
- style: 代码格式
- refactor: 重构
- test: 测试相关
- chore: 构建/工具

---

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 运行测试

```bash
npm test
```

---

*项目版本: v1.0.0*
*最后更新: 2024-01-15*
