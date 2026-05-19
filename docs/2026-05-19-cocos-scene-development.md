# Cocos Creator 场景脚本开发记录

> 日期：2026-05-19 | 阶段：Phase 1 可玩原型

---

## 已完成工作

### 1. Cocos 渲染层脚本（9个文件）

**目录：** `caoyuan-find-sheep/assets/scripts/cocos/`

| 文件 | 功能 | 关键点 |
|------|------|--------|
| `SceneConstants.ts` | 场景名称常量 | 避免硬编码字符串 |
| `GameScene.ts` | 主控脚本 | 桥接 GameManager ↔ Cocos 生命周期，处理触摸事件，读取全局关卡号 |
| `MapRenderer.ts` | 瓦片地图渲染 | 色块替代美术，支持 whiteTile 为 null |
| `SheepRenderer.ts` | 羊渲染 | 状态颜色区分，找到时弹跳+渐隐动画 |
| `PlayerRenderer.ts` | 玩家渲染 | 同步逻辑层 Vec2 坐标到节点位置 |
| `ClueRenderer.ts` | 线索渲染 | 透明度随 freshness 衰减，Map 查找优化 |
| `GameUI.ts` | HUD + 结算 | 倒计时、进度、Toast、结算面板、按钮事件绑定 |
| `LevelSelectScene.ts` | 关卡选择 | 网格布局，支持 Prefab 和默认节点创建 |
| `CameraFollow.ts` | 摄像机跟随 | 指数平滑跟随目标节点 |
| `Minimap.ts` | 小地图 | Graphics 绘制，显示玩家/羊/线索/视野圈 |
| `SceneBuilder.ts` | 节点树生成器 | 编辑器辅助，一键生成完整节点结构 |

### 2. 场景间通信方案

```
LevelSelectScene → globalThis.__selectedLevel = level
                 → director.loadScene('GameScene')

GameScene.onLoad → 读取 globalThis.__selectedLevel
```

### 3. tsconfig 更新

新增路径别名：`@cocos/*` → `scripts/cocos/*`

### 4. 节点树结构（GameScene）

```
Scene
├── Canvas
│   ├── MapRoot           → MapRenderer
│   ├── EntityRoot        → SheepRenderer + PlayerRenderer
│   ├── ClueRoot          → ClueRenderer
│   ├── UIRoot            → GameUI
│   │   ├── TimeLabel
│   │   ├── ProgressLabel
│   │   ├── ToastNode > ToastLabel
│   │   └── ResultPanel > Title, Stars, Time, RetryBtn, NextBtn, BackBtn
│   └── MinimapNode       → Minimap (Graphics)
├── Main Camera           → Camera + CameraFollow
└── GameSceneController   → GameScene（@property 绑定上述节点）
```

### 5. 节点树结构（LevelSelectScene）

```
Scene
├── Canvas
│   ├── TitleLabel
│   └── GridContainer
├── Main Camera           → Camera
└── LevelSelectController → LevelSelectScene
```

---

## 设计决策记录

| 决策 | 理由 |
|------|------|
| 用色块代替美术资源 | Phase 1 优先跑通渲染链路，美术后续替换 |
| 场景间传值用 globalThis | Cocos Creator 无内置全局状态管理，最简方案 |
| Minimap 用 Graphics 绘制 | 避免大量节点创建，性能更好 |
| SheepRenderer 找到动画用 tween | Cocos 内置动画系统，无需额外依赖 |
| SceneBuilder 辅助脚本 | 减少手工在编辑器中逐个创建节点的重复劳动 |
| ClueRenderer 用 Map 替代 Array.find | O(1) 查找替代 O(n)，线索多时性能差异明显 |

---

## 第二轮工作（2026-05-19 20:30）

### 新增文件（4个）

| 文件 | 功能 |
|------|------|
| `Minimap.ts` | 小地图组件，Graphics 绘制玩家/羊/线索/视野圈 |
| `SceneBuilder.ts` | 编辑器辅助脚本，一键生成 GameScene/LevelSelectScene 完整节点树 |
| `AudioManager.ts` | 全局音效管理器（单例），BGM + 6种音效，音量控制，静音开关 |
| `WxAdapter.ts` | 微信小游戏适配器：屏幕适配、分享卡片、激励视频广告、插屏广告、震动反馈 |
| `cc.d.ts` | Cocos Creator 模块类型声明（精简版），让逻辑层测试不受引擎导入影响 |

### 修改文件

| 文件 | 变更 |
|------|------|
| `GameScene.ts` | 集成 Minimap（新增 minimapNode 属性、configure、render 调用） |
| `tsconfig.json` | 新增 `@cocos/*` 路径别名 |

### AudioManager 预留音效列表

| 音效 | 触发时机 |
|------|---------|
| bgmClip | 游戏全程背景音乐 |
| sheepLostClip | 羊丢失时 |
| sheepFoundClip | 找到羊时 |
| clueDiscoveredClip | 发现新线索时 |
| levelCompleteClip | 通关时 |
| levelFailClip | 超时失败时 |
| buttonClickClip | 按钮点击时 |

### WxAdapter 功能清单

| 功能 | 状态 |
|------|------|
| 屏幕适配（720×1280 设计分辨率） | ✅ 已实现 |
| 右上角分享菜单配置 | ✅ 已实现 |
| 通关分享卡片（含关卡号+星级） | ✅ 已实现 |
| 激励视频广告（续命/提示） | ✅ 已实现 |
| 插屏广告（结算页） | ✅ 已实现 |
| 震动反馈 | ✅ 已实现 |

---

## 第三轮工作（2026-05-19 20:38）

### 新增文件（1个）

| 文件 | 功能 |
|------|------|
| `AppLauncher.ts` | 应用启动入口，初始化全局单例（AudioManager、WxAdapter），标记常驻节点，跳转到关卡选择 |

### 修改文件

| 文件 | 变更 |
|------|------|
| `GameScene.ts` | 集成 AudioManager（事件→音效）和 WxAdapter（通关插屏、失败续命）；事件监听改为 bound 引用，onDestroy 逐个 off；失败续命完整流程 |
| `AppLauncher.ts` | 确保编辑器绑定节点上存在对应组件（getComponent 检查 + addComponent fallback） |
| `GameUI.ts` | 移除未使用的 gameScene 字段 |
| `cc.d.ts` | 补充 AudioClip、AudioSource、view、screen、director.addPersistRootNode 声明 |

### 关键设计决策

| 决策 | 理由 |
|------|------|
| 事件监听用 bound 引用 + 逐个 off | 避免 clear 误删其他模块的监听 |
| 失败时先尝试广告再展示面板 | 用户体验：先问是否续命，再展示失败结果 |
| AppLauncher 用 `director.addPersistRootNode` | 确保 AudioManager/WxAdapter 跨场景存活 |
| 非微信环境直接跳过广告展示失败面板 | 避免开发调试时卡在广告流程 |

### 失败续命流程

```
GameManager 状态变为 failed
    ↓
播放失败音效
    ↓
检测微信环境可用？
    ├── 否 → 直接展示失败结算面板
    └── 是 → 展示激励视频广告
                ├── 用户完整观看 → restartLevel()
                └── 用户跳过/关闭 → 展示失败结算面板
```

---

## 第四轮工作（2026-05-19 20:50）

### 新增文件（5个）

| 文件 | 功能 |
|------|------|
| `build-templates/wechatgame/project.config.json` | 微信开发者工具项目配置（appid 暂用测试值） |
| `build-templates/wechatgame/game.json` | 微信小游戏运行时配置（竖屏、网络超时） |
| `extensions/scene-setup/package.json` | 编辑器扩展元数据（注册菜单项） |
| `extensions/scene-setup/src/main.ts` | 编辑器扩展主逻辑（一键创建 3 个场景文件） |
| `package.json` | 项目依赖管理（typescript、ts-node） |

### 编辑器扩展使用方式

1. 在 Cocos Creator 中打开项目
2. 顶部菜单 → 扩展 → 草原牧歌场景搭建
3. 自动创建 `assets/scenes/` 目录下的 3 个 `.scene` 文件
4. 手动将节点拖入各脚本组件的 `@property` 插槽

### 微信小游戏配置要点

- `appid`: `wx0000000000000000`（测试值，上线前替换）
- `compileType`: `game`
- `deviceOrientation`: `portrait`（竖屏）
- `libVersion`: `3.2.1`

---

## 待完成（Phase 1 剩余）

- [ ] 在 Cocos Creator 中执行编辑器扩展创建 .scene 文件
- [ ] 手动绑定 @property 节点引用
- [ ] 准备白色纯色 SpriteFrame 资源
- [ ] 真机触摸事件验证
- [ ] 准备音效资源文件
- [ ] 替换正式微信 appid

---

## 已创建文件完整清单

### Cocos 脚本（15个）

```
caoyuan-find-sheep/assets/scripts/cocos/
├── cc.d.ts              # Cocos 模块类型声明（精简版）
├── SceneConstants.ts    # 场景名称常量
├── AppLauncher.ts       # 应用启动入口（常驻节点）
├── GameScene.ts         # 主控脚本（桥接逻辑 ↔ 渲染）
├── MapRenderer.ts       # 瓦片地图渲染
├── SheepRenderer.ts     # 羊渲染 + 找到动画
├── PlayerRenderer.ts    # 玩家位置渲染
├── ClueRenderer.ts      # 线索渲染（透明度衰减）
├── GameUI.ts            # HUD + 结算面板 + 按钮
├── LevelSelectScene.ts  # 关卡选择网格
├── CameraFollow.ts      # 摄像机平滑跟随
├── Minimap.ts           # 小地图（Graphics 绘制）
├── SceneBuilder.ts      # 编辑器节点树生成器（运行时辅助）
├── AudioManager.ts      # 全局音效管理器（单例）
└── WxAdapter.ts         # 微信小游戏适配器（单例）
```

### 工程配置（5个）

```
caoyuan-find-sheep/
├── package.json                                  # 项目依赖
├── tsconfig.json                                 # TypeScript 配置（含 @cocos/* 别名）
├── build-templates/wechatgame/
│   ├── project.config.json                       # 微信开发者工具配置
│   └── game.json                                 # 微信小游戏运行时配置
└── extensions/scene-setup/
    ├── package.json                              # 编辑器扩展元数据
    └── src/main.ts                               # 编辑器扩展主逻辑
```

---

## 技术要点备忘

- `PlayerController` 已预留 `onTouchStart/Move/End(Vec2)` 接口，直接传屏幕坐标
- `GameManager.update(dt)` 每帧调用，dt 单位为秒
- `ClueManager` 的公开方法是 `getActiveClues()`（非 getClues）
- `MapGenerator` 需先调 `generate(terrains[])` 再使用
- `SheepAI.getEntity()` 返回 `SheepEntity`，state 类型为 `SheepState`
- Cocos Creator 3.x 中 Sprite 无 SpriteFrame 时设置 `sizeMode = CUSTOM` 仍可显示颜色
- `AudioManager` 和 `WxAdapter` 均使用单例模式，onLoad 中防重复创建
- 微信环境检测：`typeof wx !== 'undefined'`
- 激励视频广告展示失败时会自动重新 load 并重试一次
- GameScene 事件监听使用 `private boundXxx = this.onXxx.bind(this)` 保存引用
- `director.addPersistRootNode(node)` 标记节点跨场景不销毁
- 场景启动顺序：LaunchScene → AppLauncher.start() → LevelSelectScene → GameScene
