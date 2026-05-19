# 《草原牧歌》项目文档

> 最后更新：2026-05-19

---

## 文档结构

```
docs/
├── README.md                                    # 项目说明文档（本文档）
├── DOCS-INDEX.md                                # 文档索引（本文件）
├── 2026-05-17-development-journey.md            # 开发路程记录
├── 2026-05-19-cocos-scene-development.md        # Cocos 场景脚本开发记录
└── superpowers/
    ├── muyangren-todo.md                        # 项目待办清单
    └── specs/
        └── 2026-05-19-muyangren-prototype-documentation.md  # 详细技术文档
```

---

## 文档说明

### 1. 项目说明文档（README.md）

**位置：** `/root/projects/muyangren/docs/README.md`

**内容：**
- 项目概述（产品定位、核心卖点、商业模式）
- 项目结构
- 核心系统详解（GameManager、EventBus、MapGenerator、SheepAI、PlayerController、ClueManager、LevelLoader、ScoreSystem）
- 游戏流程
- 数据结构
- 测试结果
- 已知问题与限制
- 技术架构
- 部署与运行
- 开发计划

**用途：** 新成员快速了解项目全貌，开发时参考核心系统设计

---

### 2. 开发路程记录

**位置：** `/root/projects/muyangren/docs/2026-05-17-development-journey.md`

**内容：**
- 2026-05-17 8次沟通记录
- 需求讨论过程
- 设计决策记录
- 文档版本历史

**用途：** 了解项目决策背景，追溯设计思路

---

### 3. 项目待办清单

**位置：** `/root/projects/muyangren/docs/superpowers/muyangren-todo.md`

**内容：**
- MVP阶段待办（已完成/待完成）
- v1.1 牧羊犬系统
- v1.2 天气系统
- v1.3 社交与变现
- v2.0 完整版（长期）
- 已完成里程碑
- 确认事项
- 开发规范

**用途：** 跟踪开发进度，规划后续工作

---

### 4. 详细技术文档

**位置：** `/root/projects/muyangren/docs/superpowers/specs/2026-05-19-muyangren-prototype-documentation.md`

**内容：**
- 项目概述与结构
- 9个核心系统详解（代码级）
- 完整游戏流程图
- 数据流与数据结构
- 测试结果与覆盖分析
- 已知Bug与功能缺失
- 技术架构与性能指标
- 部署与运行说明
- 开发计划

**用途：** 开发者深入了解代码实现，排查问题，扩展功能

---

## 快速导航

| 需求 | 查看文档 |
|------|---------|
| 快速了解项目 | README.md |
| 了解设计背景 | 2026-05-17-development-journey.md |
| 查看开发进度 | muyangren-todo.md |
| 深入代码实现 | 2026-05-19-muyangren-prototype-documentation.md |

---

## 文档维护规范

### 更新时机
- 每次功能完成后更新 README.md 和 muyangren-todo.md
- 重大设计变更时更新 prototype-documentation.md
- 沟通记录及时补充到 development-journey.md

### 命名规范
- 主文档：`README.md`
- 日期文档：`YYYY-MM-DD-描述.md`
- 规格文档：`YYYY-MM-DD-项目名-类型.md`
- 待办文档：`muyangren-todo.md`

### 存放位置
- 主文档：`/docs/`
- 待办：`/docs/superpowers/`
- 规格文档：`/docs/superpowers/specs/`
- 历史记录：`/docs/`

---

**维护者：** Claude  
**最后更新：** 2026-05-19
