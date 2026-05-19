# 《草原牧歌》项目根目录

> 版本：v1.0 | 日期：2026-05-19

---

## 项目简介

《草原牧歌》是一款以内蒙古草原为背景的休闲模拟微信小游戏。玩家扮演城市打工者，帮牧民放羊，核心体验围绕「放羊→丢羊→找羊」的循环展开，追求治愈系田园体验和情感连接。

**核心卖点：**
1. 真实的放羊体验（不是简单的模拟经营）
2. 丢羊时的挫败感和找回后的成就感
3. 每只羊都有名字和性格，情感连接强
4. 微信好友互助，社交传播

---

## 目录结构

```
muyangren/
├── caoyuan-find-sheep/              # 游戏项目代码
│   ├── assets/                      # 资源和脚本
│   │   ├── configs/                 # 配置文件
│   │   ├── scripts/                 # 核心脚本
│   │   │   ├── core/                # 核心系统
│   │   │   ├── entity/              # 实体系统
│   │   │   ├── map/                 # 地图系统
│   │   │   ├── tracking/            # 追踪系统
│   │   │   ├── level/               # 关卡系统
│   │   │   └── ui/                  # UI系统
│   │   └── utils/                   # 工具类
│   └── test.ts                      # 测试脚本
├── docs/                            # 项目文档
│   ├── README.md                    # 项目说明文档
│   ├── DOCS-INDEX.md                # 文档索引
│   ├── 2026-05-17-development-journey.md  # 开发路程记录
│   └── superpowers/
│       ├── muyangren-todo.md        # 项目待办清单
│       └── specs/
│           └── 2026-05-19-muyangren-prototype-documentation.md  # 详细技术文档
└── README.md                        # 本文件
```

---

## 快速开始

### 环境要求

- **Node.js：** v20.20.2 (via nvm)
- **TypeScript：** 5.x
- **Cocos Creator：** 3.x

### 运行测试

```bash
# 1. 进入项目目录
cd /root/projects/muyangren/caoyuan-find-sheep

# 2. 安装依赖（如果未安装）
npm install -g ts-node

# 3. 运行测试
npx ts-node test.ts
```

### 使用 Cocos Creator

1. 打开 Cocos Creator 3.x
2. 导入 `caoyuan-find-sheep` 目录
3. 配置构建目标为"微信小游戏"
4. 构建并预览

---

## 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Cocos Creator | 3.x | 游戏引擎 |
| TypeScript | 5.x | 编程语言 |
| Node.js | v20.20.2 | 开发环境 |
| 微信云开发 | - | 后端服务（预留） |

---

## 核心功能

### 已完成（MVP）

- ✅ 游戏主状态机（GameManager）
- ✅ 羊AI系统（grazing→lost状态机）
- ✅ 追踪系统（蹄印、羊毛、粪便线索）
- ✅ 地图生成系统（5种地形）
- ✅ 关卡系统（10关配置）
- ✅ 评分系统（三星评分、进度持久化）
- ✅ 基础UI（关卡选择）
- ✅ 玩家拖拽移动
- ✅ BUG修复（放羊→丢羊循环、捕捉难度、玩家移动）

### 待实现

- [ ] 美术资源
- [ ] 天气系统
- [ ] 牧羊犬辅助
- [ ] 问路系统（NPC）
- [ ] 微信登录/排行榜
- [ ] 广告集成

---

## 开发规范

### 代码规范

- **语言：** TypeScript
- **命名：** camelCase（变量、函数）、PascalCase（类、接口）
- **注释：** 必要的注释，避免过度注释
- **测试：** 核心类必须有对应测试

### 项目结构规范

```
caoyuan-find-sheep/
├── assets/
│   ├── configs/          # 配置文件（JSON/TS）
│   ├── scripts/
│   │   ├── core/         # 核心系统（GameManager、EventBus等）
│   │   ├── entity/       # 实体系统（Sheep、Player等）
│   │   ├── map/          # 地图系统
│   │   ├── tracking/     # 追踪系统
│   │   ├── level/        # 关卡系统
│   │   └── ui/           # UI系统
│   └── utils/            # 工具类
└── test.ts               # 测试脚本
```

### 文档规范

- **主文档：** `docs/README.md`
- **待办清单：** `docs/superpowers/muyangren-todo.md`
- **技术文档：** `docs/superpowers/specs/`
- **历史记录：** `docs/YYYY-MM-DD-*.md`

---

## 版本历史

### v1.0（2026-05-19）

- ✅ MVP原型开发完成
- ✅ 核心BUG修复
- ✅ 项目文档整理
- ✅ 测试用例通过

### v0.1（2026-05-17）

- 初始需求文档
- 技术设计方案
- 架构设计文档

---

## 贡献指南

### 开发流程

1. 创建功能分支
2. 编写代码和测试
3. 运行测试确保通过
4. 提交代码并更新文档
5. 创建PR并请求审查

### 测试要求

- 单元测试覆盖核心逻辑
- 性能测试：100只羊稳定30fps
- 集成测试：完整游戏流程

---

## 许可证

Copyright © 2026 草原牧歌开发团队

---

**维护者：** Claude  
**最后更新：** 2026-05-19
