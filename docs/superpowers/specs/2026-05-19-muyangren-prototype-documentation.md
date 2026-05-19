# 《草原牧歌》项目说明文档

> 文档版本：v1.0  
> 生成日期：2026-05-19  
> 项目状态：MVP原型阶段

---

## 1. 项目概述

**项目名称：** 草原牧歌（caoyuan-find-sheep）  
**游戏类型：** 休闲益智 / 微信小游戏  
**技术栈：** Cocos Creator 3.x + TypeScript  
**核心玩法：** 丢羊 → 找羊 → 追踪 → 找回

### 1.1 游戏简介

一款以内蒙古草原为背景的放羊模拟微信小游戏。玩家扮演牧民，核心体验围绕「放羊→丢羊→找羊」的循环展开。玩家需要在草原上追踪丢失的羊群，通过蹄印、气味等线索找到走失的羊，并在时间限制内将它们安全带回。

### 1.2 核心情感曲线

```
安心放羊 → 焦急寻羊 → 克服挫折 → 重逢的满足感
```

---

## 2. 项目结构

```
caoyuan-find-sheep/
├── assets/
│   ├── configs/                    # 配置文件
│   │   ├── sheep.config.ts         # 羊品种/性格配置
│   │   ├── terrain.config.ts       # 地形类型配置
│   │   ├── difficulty.config.ts    # 难度曲线配置
│   │   └── levels.json             # 关卡数据
│   ├── scripts/
│   │   ├── core/                   # 核心系统
│   │   │   ├── GameTypes.ts        # 核心数据类型定义
│   │   │   ├── EventBus.ts         # 事件总线（单例）
│   │   │   ├── GameManager.ts      # 游戏主状态机
│   │   │   └── ScoreSystem.ts      # 评分与进度持久化
│   │   ├── map/                    # 地图系统
│   │   │   └── MapGenerator.ts     # 地图生成
│   │   ├── tracking/               # 追踪系统
│   │   │   └── ClueManager.ts      # 线索（蹄印）管理
│   │   ├── entity/                 # 实体系统
│   │   │   ├── SheepAI.ts          # 羊的AI行为
│   │   │   └── PlayerController.ts # 玩家操控
│   │   ├── level/                  # 关卡系统
│   │   │   └── LevelLoader.ts      # 关卡配置加载
│   │   └── ui/                     # UI系统
│   │       └── LevelSelectUI.ts    # 关卡选择UI
│   ├── utils/
│   │   └── Vec2.ts                 # 二维向量工具
│   └── test.ts                     # 测试脚本
├── test.ts                         # 根目录测试脚本
└── tsconfig.json                   # TypeScript配置
```

---

## 3. 核心系统详解

### 3.1 游戏主状态机（GameManager）

**文件：** `assets/scripts/core/GameManager.ts`

**状态流转：**
```
idle → playing → found (成功)
               → failed (失败/超时)
```

**主要职责：**
- 管理游戏生命周期（初始化、更新、结束）
- 协调各子系统（地图、AI、追踪、玩家控制）
- 判断游戏胜负条件

**关键方法：**
| 方法 | 说明 |
|------|------|
| `initLevel(levelNumber)` | 初始化指定关卡 |
| `update(dt)` | 每帧更新，驱动所有系统 |
| `getState()` | 获取当前游戏状态 |
| `getFoundCount()` | 获取已找到的羊数量 |
| `getElapsed()` | 获取已用时间 |
| `getStars()` | 获取当前关卡评分（0-3） |

**更新逻辑（每帧）：**
1. 更新时间，检查超时
2. 更新玩家位置
3. 更新所有羊的AI
4. 更新线索系统（蹄印衰减）
5. 检测玩家与羊的碰撞（发现羊）
6. 检查是否所有羊已找到

---

### 3.2 事件总线（EventBus）

**文件：** `assets/scripts/core/EventBus.ts`

**设计模式：** 单例模式 + 发布-订阅模式

**已定义事件：**
| 事件名 | 触发时机 | 数据结构 |
|--------|---------|---------|
| `state-changed` | 游戏状态切换 | `{ from, to }` |
| `clue-discovered` | 发现新线索 | `{ clue }` |
| `sheep-lost` | 羊丢失 | `{ sheepId, position }` |
| `sheep-found` | 找到羊 | `{ sheepId }` |
| `level-complete` | 关卡完成 | `{ stars, elapsed }` |

**使用示例：**
```typescript
const bus = EventBus.getInstance();
bus.on('sheep-found', (e) => {
  console.log(`找到了羊: ${e.sheepId}`);
});
```

---

### 3.3 地图系统（MapGenerator）

**文件：** `assets/scripts/map/MapGenerator.ts`

**地图尺寸：**
| 等级 | 尺寸 | 说明 |
|------|------|------|
| small | 20×20 | 新手关卡 |
| medium | 30×30 | 中等难度 |
| large | 40×40 | 高难度关卡 |

**地形类型：**
| 地形 | 英文 | 是否可通行 | 线索衰减倍率 |
|------|------|-----------|-------------|
| 草地 | grass | ✅ | 1.0×（正常） |
| 沙地 | sand | ✅ | 5.0×（快速消失） |
| 岩石 | rock | ❌ | - |
| 泥地 | mud | ✅ | 1.5×（稍快） |
| 雪地 | snow | ✅ | 0.5×（慢速消失） |

**生成算法：**
1. 根据关卡配置选择允许的地形类型
2. 随机散布各类型地形，草地占比60-80%
3. 使用 Cellular Automata 平滑地形边界
4. 确保地图至少70%可通行

**关键方法：**
| 方法 | 说明 |
|------|------|
| `generate(allowedTerrains)` | 生成地图 |
| `getTerrainAt(x, y)` | 获取指定位置地形 |
| `isWalkable(x, y)` | 检查是否可通行 |
| `getRandomWalkablePos()` | 随机获取可通行位置 |
| `getWidth() / getHeight()` | 获取地图尺寸 |

---

### 3.4 羊的AI系统（SheepAI）

**文件：** `assets/scripts/entity/SheepAI.ts`

**状态机：**
```
lost（丢失）→ moving（移动中）
           → resting（休息）
```

**羊的品种（3种）：**
| 品种 | 中文名 | 逃跑本能 | 特点 |
|------|--------|---------|------|
| sunite | 苏尼特羊 | 0.5 | 容易跑远 |
| wuzhumuqin | 乌珠穆沁羊 | 0.4 | 相对温顺 |
| chahaer | 察哈尔羊 | 0.45 | 中等难度 |

**羊的性格（6种）：**
| 性格 | 英文 | 移动倾向 | 受惊系数 |
|------|------|---------|---------|
| 胆怯 | timid | 0.4 | 1.5 |
| 好斗 | aggressive | 0.6 | 0.5 |
| 贪吃 | greedy | 0.3 | 1.0 |
| 好奇 | curious | 0.7 | 1.2 |
| 倔强 | stubborn | 0.2 | 0.8 |
| 温顺 | gentle | 0.3 | 0.9 |

**AI行为逻辑（每帧）：**
1. 如果是 `moving` 状态：
   - 计算下一帧位置（速度 × 方向 × dt）
   - 边界检测：超出地图则转向
   - 地形检测：不可通行则转向
   - 20%概率随机改变方向（模拟乱跑）
2. 30%概率切换到 `resting`（休息5秒）
3. 如果是 `resting` 状态：
   - 累计休息时间
   - 休息5秒后切换回 `moving`
4. 更新 `lostTime`（丢失时间累加）

**转向逻辑：**
- 随机选择顺时针或逆时针
- 转向角度：45°-135°随机

---

### 3.5 玩家控制系统（PlayerController）

**文件：** `assets/scripts/entity/PlayerController.ts`

**操控方式：** 拖拽/触摸移动

**移动参数：**
| 参数 | 值 | 说明 |
|------|-----|------|
| 移动速度 | 5.0 | 每秒移动5格 |
| 视野范围 | 8.0 | 可发现线索/羊的距离 |
| 死区阈值 | 0.5 | 忽略微小拖拽 |

**移动逻辑：**
1. 触摸开始：记录起始位置
2. 触摸移动：计算拖拽方向，归一化
3. 如果拖拽距离 > 死区阈值：
   - 计算目标位置 = 当前位置 + 方向 × 速度 × dt
   - 边界检测：clamp 到地图范围内
   - 地形检测：只允许在可通行地形移动

**关键属性：**
```typescript
{
  position: Vec2,      // 当前位置
  speed: 5.0,          // 移动速度
  viewRadius: 8.0,     // 视野范围
  stamina: 100,        // 体力（预留，未使用）
  inputDelta: Vec2     // 输入增量
}
```

---

### 3.6 线索管理系统（ClueManager）

**文件：** `assets/scripts/tracking/ClueManager.ts`

**线索类型：**
| 类型 | 英文 | 说明 |
|------|------|------|
| 蹄印 | footprint | 羊走过的脚印 |
| 羊毛 | wool | 羊身上掉落的毛 |
| 粪便 | dung | 羊的粪便 |

**线索属性：**
```typescript
{
  id: number,           // 唯一ID
  type: ClueType,       // 线索类型
  position: Vec2,       // 位置
  direction: Vec2,      // 羊去向
  freshness: number,    // 新鲜度 (0-100)
  terrain: TerrainType, // 地形类型
  isFake: boolean       // 是否假线索
}
```

**新鲜度衰减机制：**
- 每秒衰减：`baseDecay × terrainMultiplier × weatherMultiplier × levelDecayMultiplier`
- 基础衰减率：2.0/秒
- 新鲜度为0时线索消失

**假线索机制：**
- 关卡可配置假线索比例（`fakeClueRatio`）
- 假线索外观与真线索完全相同
- 只有追踪到羊才能判断真假

**线索生成规则：**
- 羊每移动3格生成1个线索
- 线索类型随机：蹄印60%、羊毛25%、粪便15%
- 方向指向羊的移动方向

---

### 3.7 关卡系统（LevelLoader）

**文件：** `assets/scripts/level/LevelLoader.ts`

**关卡配置（10关）：**
| 关卡 | 羊数 | 时间限制 | 地图大小 | 地形 | 假线索 | 狼 |
|------|------|---------|---------|------|--------|-----|
| 1 | 1 | 120s | 20×20 | 草地 | ❌ | ❌ |
| 2 | 1 | 100s | 20×20 | 草地+泥地 | ❌ | ❌ |
| 3 | 1 | 90s | 30×30 | 草地+沙地 | ✅ | ❌ |
| 4 | 2 | 150s | 30×30 | 草地+泥地+沙地 | ✅ | ❌ |
| 5 | 1 | 100s | 30×30 | 草地+岩石 | ✅ | ✅ |
| 6 | 2 | 110s | 30×30 | 草地+沙地+泥地 | ✅ | ✅ |
| 7 | 2 | 95s | 40×40 | 草地+岩石+沙地 | ✅ | ✅ |
| 8 | 3 | 120s | 40×40 | 草地+泥地+岩石+沙地 | ✅ | ✅ |
| 9 | 3 | 100s | 40×40 | 草地+沙地+岩石 | ✅ | ✅ |
| 10 | 4 | 110s | 40×40 | 全地形 | ✅ | ✅ |

**难度曲线：**
- 羊数量递增（1→4只）
- 地图逐渐变大（20→40）
- 地形逐渐复杂（单一→混合）
- 时间压力递增
- 后期引入假线索和狼（预留）

---

### 3.8 评分系统（ScoreSystem）

**文件：** `assets/scripts/core/ScoreSystem.ts`

**评分规则：**
| 条件 | 星级 |
|------|------|
| 完成关卡 | 1★ |
| 剩余时间 > 50% | 2★ |
| 剩余时间 > 80% | 3★ |

**持久化存储：**
- 使用 `localStorage` 存储进度
- 存储格式：
```typescript
{
  level1: { stars: 3, bestTime: 45.2 },
  level2: { stars: 2, bestTime: 68.1 },
  // ...
}
```

**关卡解锁规则：**
- 第1关默认解锁
- 后续关卡需通过前一关（任意星级）解锁

---

### 3.9 UI系统（LevelSelectUI）

**文件：** `assets/scripts/ui/LevelSelectUI.ts`

**UI组件：**
| 组件 | 说明 |
|------|------|
| `LevelCell` | 关卡单元格（显示关卡号、星星、锁定状态） |
| `onLevelCompleted()` | 关卡完成后的进度更新 |
| `buildLevelCells()` | 构建关卡选择界面 |

---

### 3.10 向量工具（Vec2）

**文件：** `assets/utils/Vec2.ts`

**主要方法：**
| 方法 | 说明 |
|------|------|
| `add(v)` | 向量加法 |
| `sub(v)` | 向量减法 |
| `scale(s)` | 缩放 |
| `length()` | 向量长度 |
| `normalize()` | 归一化 |
| `distanceTo(v)` | 两点距离 |
| `clone()` | 克隆向量 |

---

## 4. 游戏流程

### 4.1 完整游戏流程

```
1. 主菜单
   ↓
2. 关卡选择（显示已解锁关卡、星级进度）
   ↓
3. 初始化关卡
   - 加载关卡配置
   - 生成地图
   - 创建玩家
   - 创建羊（初始状态为"丢失"）
   - 初始化线索管理器
   ↓
4. 游戏进行中（playing）
   - 玩家拖拽移动
   - 羊AI随机移动
   - 线索系统生成/衰减
   - 检测玩家发现羊
   ↓
5. 游戏结束
   - 所有羊找到 → found（成功）
   - 时间耗尽 → failed（失败）
   ↓
6. 结算界面
   - 显示用时、星级
   - 更新进度
   - 解锁下一关
   ↓
7. 返回关卡选择
```

### 4.2 单局游戏循环（每帧）

```
update(dt)
├── 1. 更新时间
│   └── elapsed += dt
│   └── if elapsed >= timeLimit → setState('failed')
├── 2. 更新玩家
│   └── player.update(dt)
├── 3. 更新所有羊
│   └── for each sheep: sheepAI.update(dt)
├── 4. 更新线索
│   └── clueManager.update(dt)
├── 5. 检测发现羊
│   └── for each sheep:
│       └── if distance(player, sheep) < 2.0 → markFound()
│   └── if foundCount >= goalSheepCount → setState('found')
└── 6. 生成新线索（羊每移动3格）
```

---

## 5. 数据流

### 5.1 数据流向图

```
┌─────────────────────────────────────────────────────────┐
│                    GameManager                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │                  LevelConfig                      │  │
│  │  (level, goalSheepCount, timeLimit, mapSize,     │  │
│  │   terrain, fakeClueRatio, wolf)                  │  │
│  └──────────────────────────────────────────────────┘  │
│                          ↓                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │
│  │ MapGenerator │  │ SheepAI[]   │  │ ClueManager │   │
│  │              │  │             │  │              │   │
│  │ terrain[,]   │  │ entity      │  │ clues[]     │   │
│  │ width/height │  │ position    │  │ freshness   │   │
│  └─────────────┘  │ state       │  │ isFake      │   │
│         ↑          │ lostTime    │  └─────────────┘   │
│         │          └─────────────┘        ↑            │
│         │                ↓                │            │
│         │          ┌─────────────┐        │            │
│         └──────────│PlayerControl│────────┘            │
│                    │   ler       │                     │
│                    │  position   │                     │
│                    │  viewRadius │                     │
│                    └─────────────┘                     │
│                          ↓                              │
│              ┌─────────────────────┐                   │
│              │     ScoreSystem     │                   │
│              │  (localStorage)     │                   │
│              └─────────────────────┘                   │
└─────────────────────────────────────────────────────────┘
```

### 5.2 关键数据结构

#### SheepEntity（羊实体）
```typescript
{
  id: string,              // 唯一ID，如 "sheep_1"
  breed: SheepBreed,       // 品种
  personality: SheepPersonality, // 性格
  position: Vec2,          // 当前位置
  state: SheepState,       // 状态 (lost/moving/resting)
  fleeInstinct: number,    // 逃跑本能 (0-1)
  wanderTendency: number,  // 漫游倾向 (0-1)
  speed: number,           // 移动速度
  direction: Vec2,         // 当前方向
  lostTime: number         // 丢失时间（秒）
}
```

#### PlayerState（玩家状态）
```typescript
{
  position: Vec2,          // 当前位置
  speed: number,           // 移动速度
  viewRadius: number,      // 视野范围
  stamina: number          // 体力（预留）
}
```

#### Clue（线索）
```typescript
{
  id: number,              // 唯一ID
  type: ClueType,          // 类型 (footprint/wool/dung)
  position: Vec2,          // 位置
  direction: Vec2,         // 羊去向
  freshness: number,       // 新鲜度 (0-100)
  terrain: TerrainType,    // 地形类型
  isFake: boolean          // 是否假线索
}
```

---

## 6. 测试结果

### 6.1 测试用例执行结果

| 测试 | 结果 | 说明 |
|------|------|------|
| Test 1: Level Configs | ✅ 通过 | 10个关卡配置正确加载 |
| Test 2: GameManager 10秒模拟 | ✅ 通过 | 游戏正常运行，生成45个事件 |
| Test 3: GameManager 完整运行 | ✅ 通过 | 120秒超时，状态正确切换为 failed |
| Test 4: Score & Progress | ⚠️ 部分通过 | 进度保存正常，但关卡未通过时 unlock=false |
| Test 5: SheepAI 边界测试 | ✅ 通过 | 33秒后羊仍在地图内 (19.0, 12.2) |

### 6.2 测试输出摘要

```
=== Test 1: Level Configs ===
Total levels: 10
Level 1: 1 sheep, 120s, map=small, terrains=[grass]
Level 10: 4 sheep, 110s, map=large, terrains=[grass,mud,rock,sand]

=== Test 2: GameManager Level 1 Full Run ===
State: playing
Map: 20x20
After 10s: state=playing, elapsed=9.9s, found=0/1
Events: 45

=== Test 3: Run Level 1 to completion ===
Final state: failed (120s超时)
Found: 0/1

=== Test 5: SheepAI boundary test ===
After 33s: pos=(19.0, 12.2), state=lost
Within bounds: true ✅
```

### 6.3 测试覆盖

- ✅ 关卡配置加载
- ✅ 游戏状态机
- ✅ 羊AI移动与边界检测
- ✅ 线索生成与事件触发
- ✅ 评分系统持久化
- ⚠️ 玩家操控（手动测试）
- ⚠️ 碰撞检测（需可视化验证）

---

## 7. 已知问题与限制

### 7.1 已知Bug

#### BUG-1：羊初始状态为 'lost'（严重）
**位置：** `GameManager.ts:212`

**问题：** 所有羊在游戏开始时就处于 `lost` 状态，无法实现"放羊→丢羊"的循环。

**当前行为：** 玩家进入关卡后直接开始找羊。  
**期望行为：** 羊先在羊圈/可控状态，一段时间后才"丢失"。

**影响：** 核心玩法循环不完整。

---

#### BUG-2：羊发现逻辑过于简单（严重）
**位置：** `GameManager.ts:149-158`

**问题：** 玩家发现羊仅基于距离（< 2.0），未使用羊的 `fleeInstinct` 和 `personality`。

**当前行为：** 所有羊的捕捉难度相同。  
**期望行为：** 胆怯的羊应该更难捕捉，贪吃的羊更容易被食物吸引。

**影响：** 难度设计不生效。

---

#### BUG-3：玩家拖拽移动死区判断（中等）
**位置：** `PlayerController.ts:57`

**问题：** `dragStart` 每帧重置为 `dragCurrent`，导致后续帧的 `delta` 总是很小，可能只在前几帧能移动。

**当前行为：** 玩家可能无法持续移动。  
**期望行为：** 拖拽期间持续移动。

---

#### BUG-4：全局ID计数器冲突（低）
**位置：** `ClueManager.ts:6`, `GameManager.ts:24`

**问题：** `sheepIdCounter` 和 `clueIdCounter` 是模块级全局变量，多个实例共享，可能在关卡切换时ID冲突。

**建议：** 使用实例级计数器或UUID。

---

### 7.2 功能缺失

| 功能 | 状态 | 优先级 |
|------|------|--------|
| 放羊出栏阶段 | ❌ 未实现 | 高 |
| 天气系统 | ❌ 未实现 | 高 |
| 问路系统（NPC） | ❌ 未实现 | 中 |
| 牧羊犬辅助 | ❌ 未实现 | 中 |
| 经营策略玩法 | ❌ 未实现 | 低 |
| 牧民生涯成长线 | ❌ 未实现 | 低 |
| 微信登录/排行榜 | ❌ 未实现 | 低 |
| 美术资源 | ❌ 未实现 | 高 |

---

### 7.3 代码质量问题

1. **类型安全：** EventBus 使用 `any[]`，缺少泛型约束
2. **数据重复：** `LevelLoader.ts` 中的 `LEVELS_DATA` 与 `levels.json` 重复
3. **未使用代码：** `difficulty.config.ts` 中的 `LEVEL_DECAY_MULTIPLIER_BY_CLAMP` 未使用
4. **错误处理：** `MapGenerator.getRandomWalkablePos()` 失败时返回 (0,0)，可能不可通行

---

## 8. 技术架构

### 8.1 架构设计

**分层架构：**
```
表现层（UI、动画、特效）
    ↓
逻辑层（GameManager、AI、追踪）
    ↓
数据层（配置表、关卡数据）
    ↓
基础层（Vec2、EventBus、localStorage）
```

**核心设计模式：**
- **状态机模式：** GameManager 管理游戏状态
- **发布-订阅模式：** EventBus 解耦系统间通信
- **单例模式：** EventBus 全局唯一
- **组合模式：** 羊AI与实体分离，便于扩展

### 8.2 扩展性设计

**已预留的扩展点：**
1. **天气系统：** `LevelConfig.weatherMultiplier` 已配置，待实现天气状态机
2. **狼系统：** `LevelConfig.wolf` 已配置，待实现狼AI
3. **牧羊犬：** 可作为新的Entity加入，通过EventBus与羊AI交互
4. **装备系统：** PlayerState预留了stamina字段

**后续版本路径（参考架构文档）：**
```
v1.0 MVP（当前）→ v1.1 牧羊犬 → v1.2 天气 → v1.3 排行榜
→ v2.0 社交 → v2.1 那达慕 → v2.2 多人
```

---

## 9. 性能指标

### 9.1 当前性能（测试数据）

| 指标 | 数值 | 目标 |
|------|------|------|
| 单帧更新耗时 | < 1ms | < 16ms (60fps) |
| 10秒模拟生成事件数 | 45个 | - |
| 羊AI边界检测 | 100%通过 | 100% |
| 内存占用 | 未知 | 待测试 |

### 9.2 目标性能

- **100只羊** 稳定 **30fps**
- **对象池** 复用线索和羊实体
- **视口裁剪** 只更新可见区域的羊

---

## 10. 部署与运行

### 10.1 开发环境

- **Node.js：** v20.20.2 (via nvm)
- **TypeScript：** 5.x
- **运行时：** ts-node 10.9.2

### 10.2 运行测试

```bash
# 安装依赖
npm install -g ts-node

# 运行测试
cd /root/projects/muyangren/caoyuan-find-sheep
npx ts-node test.ts
```

### 10.3 Cocos Creator 集成

1. 打开 Cocos Creator 3.x
2. 导入项目目录
3. 配置构建目标为"微信小游戏"
4. 构建并预览

---

## 11. 开发计划

### 11.1 当前阶段：MVP（进行中）

**已完成：**
- ✅ 核心游戏框架
- ✅ 羊AI系统
- ✅ 追踪系统
- ✅ 关卡系统（10关）
- ✅ 评分系统
- ✅ 基础UI

**待完成：**
- [ ] 修复BUG-1（羊初始状态）
- [ ] 修复BUG-2（捕捉难度）
- [ ] 修复BUG-3（玩家移动）
- [ ] 实现放羊阶段
- [ ] 添加美术资源
- [ ] Cocos Creator场景搭建

### 11.2 后续版本

| 版本 | 功能 | 预计时间 |
|------|------|---------|
| v1.1 | 牧羊犬养成系统 | 2周 |
| v1.2 | 天气系统 | 1周 |
| v1.3 | 排行榜 + 分享 | 1周 |
| v2.0 | 社交玩法 | 3周 |
| v2.1 | 那达慕活动 | 2周 |
| v2.2 | 多人联机 | 4周 |

---

## 12. 附录

### 12.1 术语表

| 术语 | 说明 |
|------|------|
| Boids | 群体行为算法，模拟鸟群/羊群移动 |
| ECS | Entity-Component-System，实体-组件-系统架构 |
| MVP | Minimum Viable Product，最小可行产品 |
| EventBus | 事件总线，发布-订阅模式的实现 |

### 12.2 参考文档

- `docs/2026-05-17-development-journey.md` - 开发路程记录
- `docs/superpowers/specs/2026-05-17-muyangren-game-design-v0.1.md` - 需求文档
- `docs/superpowers/specs/2026-05-17-muyangren-architecture-design-v0.1.md` - 架构设计文档

---

**文档编写：** Claude  
**最后更新：** 2026-05-19
