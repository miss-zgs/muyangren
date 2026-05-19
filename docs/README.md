# 《草原牧歌》项目说明文档

> 版本：v1.0 | 日期：2026-05-19
> 状态：MVP原型已完成

---

## 1. 项目概述

**项目名称：** 草原牧歌（caoyuan-find-sheep）  
**游戏类型：** 休闲模拟 / 微信小游戏  
**技术栈：** Cocos Creator 3.x + TypeScript  
**核心玩法：** 放羊 → 丢羊 → 找羊 → 情感连接

### 1.1 产品定位

- **类型：** 微信小游戏（休闲模拟）
- **风格：** 宫崎骏卡通风格
- **核心体验：** 治愈系田园放羊 + 挫折感找羊 + 情感连接
- **目标用户：** 18-38岁城市打工人、治愈系游戏爱好者

### 1.2 一句话描述

> "你是城市来的打工人，帮牧民放羊。羊丢了？去找吧，趁它还活着。"

### 1.3 核心卖点

1. 真实的放羊体验（不是简单的模拟经营）
2. 丢羊时的挫败感和找回后的成就感
3. 每只羊都有名字和性格，情感连接强
4. 微信好友互助，社交传播

### 1.4 商业模式

- **模式：** 免费游戏，广告变现
- **广告类型：**
  - 激励视频广告（可选，不强制）：找羊失败后看广告获提示；看广告复活已死亡的羊
  - 插屏广告：每3次找羊循环展示1次
- **原则：** 不卖数值、不卖属性，广告为可选项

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
loading → playing → found (成功)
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
3. 检查羊的状态：
   - `grazing`：检查是否应该丢失（概率随时间增加）
   - `lost`：更新羊AI移动，生成线索
4. 检测玩家与羊的碰撞（发现羊）
5. 检查是否所有羊已找到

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
| `sheep-found` | 找到羊 | `{ sheepId, position }` |
| `level-complete` | 关卡完成 | `{ stars, elapsed }` |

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

---

### 3.4 羊的AI系统（SheepAI）

**文件：** `assets/scripts/entity/SheepAI.ts`

**状态机：**
```
grazing（放牧）→ lost（丢失）→ found（找到）
```

**羊的品种（3种）：**
| 品种 | 中文名 | 逃跑本能 | 特点 |
|------|--------|---------|------|
| sunite | 苏尼特羊 | 0.6 | 容易跑远 |
| wuzhumuqin | 乌珠穆沁羊 | 0.4 | 相对温顺 |
| chahaer | 察哈尔羊 | 0.3 | 容易捕捉 |

**羊的性格（6种）：**
| 性格 | 英文 | 受惊系数 | 特点 |
|------|------|---------|------|
| 胆怯 | timid | 1.5 | 越追越远，最难抓 |
| 好斗 | aggressive | 0.5 | 会冲向玩家 |
| 贪吃 | greedy | 0.8 | 可能被食物吸引 |
| 好奇 | curious | 0.9 | 喜欢探索，易迷路 |
| 倔强 | stubborn | 0.7 | 固执路线 |
| 温顺 | gentle | 0.4 | 最容易抓 |

**捕捉难度计算：**
```
catchDist = baseCatchDist / (fleeFactor × scareFactor)
```
- `baseCatchDist = 2.0`
- `fleeFactor = 1.0 + fleeInstinct × 2.0`
- `scareFactor` 来自性格配置

---

### 3.5 玩家控制系统（PlayerController）

**文件：** `assets/scripts/entity/PlayerController.ts`

**操控方式：** 拖拽/触摸移动

**移动参数：**
| 参数 | 值 | 说明 |
|------|-----|------|
| 移动速度 | 4.0 | 每秒移动4格 |
| 视野范围 | 6.0 | 可发现线索/羊的距离 |
| 死区阈值 | 0.5 | 忽略微小拖拽 |

---

### 3.6 线索管理系统（ClueManager）

**文件：** `assets/scripts/tracking/ClueManager.ts`

**线索类型：**
| 类型 | 英文 | 说明 |
|------|------|------|
| 蹄印 | footprint | 羊走过的脚印 |
| 羊毛 | wool | 羊身上掉落的毛 |
| 粪便 | dung | 羊的粪便 |

**新鲜度衰减机制：**
- 每秒衰减：`baseDecay × terrainMultiplier × weatherMultiplier × levelDecayMultiplier`
- 基础衰减率：2.0/秒
- 新鲜度为0时线索消失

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
| 8 | 3 | 120s | 40×40 | 全地形 | ✅ | ✅ |
| 9 | 3 | 100s | 40×40 | 草地+沙地+岩石 | ✅ | ✅ |
| 10 | 4 | 110s | 40×40 | 全地形 | ✅ | ✅ |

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
- 关卡解锁规则：第1关默认解锁，后续需通过前一关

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
   - 创建羊（初始状态为"grazing"放牧）
   - 初始化线索管理器
   ↓
4. 游戏进行中（playing）
   - 玩家拖拽移动
   - 羊在放牧（grazing）状态
   - 随时间增加，羊可能丢失（lost）
   - 丢失后生成线索（蹄印、羊毛、粪便）
   - 线索随时间衰减
   - 玩家追踪线索寻找羊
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
│   └── for each sheep:
│       ├── if grazing:
│       │   └── 检查是否丢失（概率随时间增加）
│       │   └── if lost → emit('sheep-lost'), 生成初始线索
│       └── if lost:
│           ├── sheepAI.update(dt)
│           └── 生成新线索（15%概率/帧）
├── 4. 更新线索
│   └── clueManager.update(dt)
├── 5. 检测发现羊
│   └── for each sheep:
│       └── if distance(player, sheep) < catchDist → markFound()
│   └── if foundCount >= goalSheepCount → setState('found')
└── 6. 结束
```

---

## 5. 数据结构

### 5.1 SheepEntity（羊实体）
```typescript
{
  id: string,              // 唯一ID，如 "sheep_1"
  breed: SheepBreed,       // 品种
  personality: SheepPersonality, // 性格
  position: Vec2,          // 当前位置
  state: SheepState,       // 状态 (grazing/lost/found/dead)
  fleeInstinct: number,    // 逃跑本能 (0-1)
  wanderTendency: number,  // 漫游倾向 (0-1)
  speed: number,           // 移动速度
  direction: Vec2,         // 当前方向
  lostTime: number         // 丢失时间（秒）
}
```

### 5.2 PlayerState（玩家状态）
```typescript
{
  position: Vec2,          // 当前位置
  speed: number,           // 移动速度
  viewRadius: number,      // 视野范围
  stamina: number          // 体力（预留）
}
```

### 5.3 Clue（线索）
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
| Test 2: GameManager 10秒模拟 | ✅ 通过 | 羊处于grazing状态，无事件生成 |
| Test 3: GameManager 完整运行 | ✅ 通过 | 59.4秒找到羊，3★评分 |
| Test 4: Score & Progress | ✅ 通过 | 进度保存正常 |
| Test 5: SheepAI 边界测试 | ✅ 通过 | 33秒后羊仍在地图内 |

### 6.2 关键改进（相比初版）

1. ✅ 羊初始状态改为 `grazing`，实现放羊→丢羊循环
2. ✅ 捕捉逻辑使用 `fleeInstinct` 和 `personality`，增加难度差异
3. ✅ 玩家拖拽移动修复，可持续移动
4. ✅ 丢失概率随时间增加（0-10s: 0%, 10-30s: 5%, 30-60s: 15%, 60s+: 25%）

---

## 7. 已知问题与限制

### 7.1 功能缺失

| 功能 | 状态 | 优先级 |
|------|------|--------|
| 美术资源 | ❌ 未实现 | 高 |
| 天气系统 | ❌ 未实现 | 高 |
| 问路系统（NPC） | ❌ 未实现 | 中 |
| 牧羊犬辅助 | ❌ 未实现 | 中 |
| 经营策略玩法 | ❌ 未实现 | 低 |
| 牧民生涯成长线 | ❌ 未实现 | 低 |
| 微信登录/排行榜 | ❌ 未实现 | 低 |

### 7.2 代码质量问题

1. **类型安全：** EventBus 使用 `any[]`，缺少泛型约束
2. **数据重复：** `LevelLoader.ts` 中的 `LEVELS_DATA` 与 `levels.json` 重复
3. **全局ID计数器：** `sheepIdCounter` 和 `clueIdCounter` 是模块级全局变量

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
1. **天气系统：** `LevelConfig.weatherMultiplier` 已配置
2. **狼系统：** `LevelConfig.wolf` 已配置
3. **牧羊犬：** 可作为新的Entity加入
4. **装备系统：** PlayerState预留了stamina字段

---

## 9. 部署与运行

### 9.1 开发环境

- **Node.js：** v20.20.2 (via nvm)
- **TypeScript：** 5.x
- **运行时：** ts-node 10.9.2

### 9.2 运行测试

```bash
# 安装依赖
npm install -g ts-node

# 运行测试
cd /root/projects/muyangren/caoyuan-find-sheep
npx ts-node test.ts
```

### 9.3 Cocos Creator 集成

1. 打开 Cocos Creator 3.x
2. 导入项目目录
3. 配置构建目标为"微信小游戏"
4. 构建并预览

---

## 10. 开发计划

### 10.1 当前阶段：MVP（已完成）

**已完成：**
- ✅ 核心游戏框架
- ✅ 羊AI系统（grazing→lost状态机）
- ✅ 追踪系统（蹄印、羊毛、粪便）
- ✅ 关卡系统（10关）
- ✅ 评分系统（三星评分）
- ✅ 基础UI（关卡选择）
- ✅ BUG修复（放羊→丢羊循环、捕捉难度、玩家移动）

**待完成：**
- [ ] 添加美术资源
- [ ] Cocos Creator场景搭建
- [ ] 实现天气系统
- [ ] 添加牧羊犬辅助

### 10.2 后续版本

| 版本 | 功能 | 预计时间 |
|------|------|---------|
| v1.1 | 牧羊犬养成系统 | 2周 |
| v1.2 | 天气系统 | 1周 |
| v1.3 | 排行榜 + 分享 | 1周 |
| v2.0 | 社交玩法 | 3周 |
| v2.1 | 那达慕活动 | 2周 |
| v2.2 | 多人联机 | 4周 |

---

## 11. 附录

### 11.1 术语表

| 术语 | 说明 |
|------|------|
| Boids | 群体行为算法，模拟鸟群/羊群移动 |
| ECS | Entity-Component-System，实体-组件-系统架构 |
| MVP | Minimum Viable Product，最小可行产品 |
| EventBus | 事件总线，发布-订阅模式的实现 |

### 11.2 参考文档

- `docs/2026-05-17-development-journey.md` - 开发路程记录
- `docs/superpowers/specs/2026-05-19-muyangren-prototype-documentation.md` - 详细技术文档

---

**文档编写：** Claude  
**最后更新：** 2026-05-19
