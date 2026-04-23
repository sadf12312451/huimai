# 慧脉智护中心大屏系统

智慧养老实时监控大屏系统，基于毫米波雷达 + 智能手环 + 视频监控的多源融合感知方案，为养老机构提供老人安全监护、健康监测、告警处置、护理管理等全方位数字化管理能力。

## 系统架构

```
┌─────────────────────────────────────────────────────┐
│                    前端 (React 19)                    │
│  Vite 7 + TypeScript 5.9 + Tailwind CSS 3           │
│  shadcn/ui + Radix UI + Recharts + Framer Motion    │
├─────────────────────────────────────────────────────┤
│                    API 客户端层                       │
│              src/api/ (fetch 封装)                    │
├─────────────────────────────────────────────────────┤
│                 后端 (Express.js)                     │
│     Prisma ORM + Redis 缓存 + CORS                  │
├──────────┬──────────────────────┬───────────────────┤
│PostgreSQL│    TimescaleDB       │      Redis        │
│ 业务数据  │  体征时序数据(超级表)  │  实时缓存/Pub-Sub │
└──────────┴──────────────────────┴───────────────────┘
```

## 功能模块

### 大屏监控

* **仪表盘**：老人总数、在线监控数、设备在线率、告警统计、风险分布、设备统计

* **告警跑马灯**：实时滚动展示最新告警事件

### 房间管理

* **房间总览**：楼栋-楼层-房间三级导航，房间状态色块展示

* **房间详情**：设备状态、入住老人列表、实时体征波形、告警记录

### 老人管理

* **老人中心**：老人列表、搜索筛选、风险等级标识

* **老人详情**：个人档案、病史、紧急联系人、实时体征(5项指标+仪表盘)、趋势图、疾病风险雷达

### 生命体征监测

* **心率监测**：6项统计卡片、心率分布图、24h趋势、实时波形、异常老人列表

* **呼吸监测**：同心率监测结构，聚焦呼吸频率和呼吸暂停

* **实时体征**：全院老人体征总览

### 告警处置

* **告警中心**：按状态/类型/级别筛选，告警详情、查看视频、呼叫护理、升级告警、确认处理

* **跌倒检测**：跌倒事件列表、置信度展示、确认真实/标记误报

### 行为分析

* **行为识别**：跌倒/静止/离床/游走行为检测，事件时间线

### 视频监控

* **视频中心**：多路视频画面、回放控制、标记关键帧、下载录像

### 设备管理

* **设备中心**：雷达/手环/摄像头状态、电量监控、信号强度、固件版本

### 疾病风险

* **疾病风险评估**：心梗/脑卒中/呼吸衰弱/跌倒并发风险，高/中/低风险人数统计

### 护理任务

* **任务管理**：新建/开始/完成/转派任务，按状态/类型/优先级筛选，任务分布图表

### 健康档案

* **档案管理**：日/周/月报，体征摘要、异常事件统计、趋势图

### 数据报表

* **多维度报表**：告警统计、设备在线率趋势、老人风险分布/年龄分布、跌倒时段分布

### 消息通知

* **5类消息**：告警/健康/任务/设备/系统，已读/星标/删除，时间筛选，批量已读

### 系统设置

* **6大设置**：系统设置、通知设置、权限管理、数据管理、系统维护、界面设置

* **13个子模块**：基本配置、告警阈值、夜间模式、雷达设置、通知渠道、免打扰、用户管理、角色权限、数据保留、数据备份、系统操作、显示设置、视频设置

### 主题切换

* **日间/夜间模式**：一键切换，CSS 变量驱动，localStorage 持久化

## 技术栈

### 前端

| 技术                   | 版本    | 用途    |
| -------------------- | ----- | ----- |
| React                | 19.2  | UI 框架 |
| TypeScript           | 5.9   | 类型安全  |
| Vite                 | 7.2   | 构建工具  |
| Tailwind CSS         | 3.4   | 原子化样式 |
| shadcn/ui + Radix UI | 最新    | 组件库   |
| Recharts             | 2.15  | 图表库   |
| Framer Motion        | 12.38 | 动画    |
| Lucide React         | 0.562 | 图标    |
| date-fns             | 4.1   | 日期处理  |
| Zod                  | 4.3   | 数据校验  |
| React Hook Form      | 7.70  | 表单管理  |

### 后端

| 技术             | 版本   | 用途        |
| -------------- | ---- | --------- |
| Express.js     | 4.21 | Web 框架    |
| Prisma         | 6.5  | ORM       |
| @prisma/client | 6.5  | 数据库客户端    |
| ioredis        | 5.6  | Redis 客户端 |
| TypeScript     | 5.7  | 类型安全      |
| tsx            | 4.19 | TS 运行时    |

### 数据库

| 技术             | 用途                 |
| -------------- | ------------------ |
| PostgreSQL 16+ | 关系型业务数据            |
| TimescaleDB    | 体征时序数据（超级表 + 连续聚合） |
| Redis 7+       | 实时缓存 + 告警推送        |

## 项目结构

```
app/
├── server/                              # 后端服务
│   ├── prisma/
│   │   ├── schema.prisma                # Prisma 数据模型（16个模型）
│   │   └── seed.ts                      # 数据库种子脚本
│   ├── sql/
│   │   ├── 01_timescaledb.sql           # TimescaleDB 超级表配置
│   │   ├── 02_continuous_aggregates.sql # 连续聚合视图（小时/日级）
│   │   └── 03_retention_policies.sql    # 数据保留策略
│   ├── src/
│   │   ├── index.ts                     # Express 入口（端口 3001）
│   │   ├── prisma.ts                    # Prisma Client 单例
│   │   ├── routes/                      # API 路由（12个模块，34个端点）
│   │   │   ├── dashboard.ts             # 仪表盘指标/风险分布/设备统计
│   │   │   ├── elderly.ts               # 老人 CRUD + 实时体征
│   │   │   ├── rooms.ts                 # 房间列表/详情/楼栋树
│   │   │   ├── alerts.ts                # 告警列表/详情/状态流转
│   │   │   ├── devices.ts               # 设备列表/详情/状态更新
│   │   │   ├── tasks.ts                 # 任务 CRUD + 状态流转
│   │   │   ├── vitals.ts                # 实时体征/趋势/写入
│   │   │   ├── fall-events.ts           # 跌倒事件列表/状态更新
│   │   │   ├── health-records.ts        # 健康档案列表/详情
│   │   │   ├── notifications.ts         # 通知列表/状态更新/批量已读
│   │   │   ├── reports.ts               # 多维度报表统计
│   │   │   └── users.ts                 # 用户列表/详情
│   │   └── services/
│   │       └── redis.ts                 # Redis 缓存服务
│   ├── .env                             # 环境变量
│   ├── package.json
│   └── tsconfig.json
│
├── src/                                 # 前端源码
│   ├── api/                             # API 客户端层（11个模块）
│   │   ├── client.ts                    # fetch 封装 + 错误处理
│   │   ├── dashboard.ts                 # 仪表盘 API
│   │   ├── elderly.ts                   # 老人管理 API
│   │   ├── rooms.ts                     # 房间管理 API
│   │   ├── alerts.ts                    # 告警管理 API
│   │   ├── devices.ts                   # 设备管理 API
│   │   ├── tasks.ts                     # 护理任务 API
│   │   ├── vitals.ts                    # 体征数据 API
│   │   ├── health-records.ts            # 健康档案 API
│   │   ├── notifications.ts             # 通知消息 API
│   │   ├── reports.ts                   # 报表统计 API
│   │   └── index.ts                     # 统一导出
│   │
│   ├── components/
│   │   ├── charts/                      # 图表组件
│   │   │   ├── BarChart.tsx             # 柱状图
│   │   │   ├── GaugeChart.tsx           # 仪表盘图
│   │   │   ├── LineChart.tsx            # 折线图
│   │   │   ├── PieChart.tsx             # 饼图
│   │   │   └── RadarChart.tsx           # 雷达图
│   │   ├── common/                      # 通用组件
│   │   │   ├── AlertBadge.tsx           # 告警徽章
│   │   │   ├── AlertMarquee.tsx         # 告警跑马灯
│   │   │   ├── Panel.tsx                # 面板容器
│   │   │   ├── RadarScan.tsx            # 雷达扫描动画
│   │   │   ├── RiskIndicator.tsx        # 风险指示器
│   │   │   ├── StatCard.tsx             # 统计卡片
│   │   │   └── WaveChart.tsx            # 波形图
│   │   ├── layout/                      # 布局组件
│   │   │   ├── Header.tsx               # 顶部导航栏
│   │   │   └── Sidebar.tsx              # 侧边栏菜单
│   │   └── ui/                          # shadcn/ui 组件库（50+组件）
│   │
│   ├── data/
│   │   └── mock.ts                      # Mock 数据（开发用）
│   │
│   ├── hooks/
│   │   ├── use-mobile.ts                # 移动端检测
│   │   └── use-theme.tsx                # 主题切换 Hook
│   │
│   ├── pages/                           # 页面组件（18个页面）
│   │   ├── Dashboard.tsx                # 仪表盘
│   │   ├── Rooms.tsx                    # 房间总览
│   │   ├── RoomDetail.tsx               # 房间详情
│   │   ├── Elderly.tsx                  # 老人中心
│   │   ├── ElderlyDetail.tsx            # 老人详情
│   │   ├── Alerts.tsx                   # 告警处置
│   │   ├── Vitals.tsx                   # 体征总览
│   │   ├── HeartRateMonitor.tsx         # 心率监测
│   │   ├── BreathMonitor.tsx            # 呼吸监测
│   │   ├── Behavior.tsx                 # 行为分析
│   │   ├── Video.tsx                    # 视频监控
│   │   ├── Devices.tsx                  # 设备管理
│   │   ├── Disease.tsx                  # 疾病风险
│   │   ├── HealthRecords.tsx            # 健康档案
│   │   ├── DataReports.tsx              # 数据报表
│   │   ├── CareTasks.tsx                # 护理任务
│   │   ├── Settings.tsx                 # 系统设置
│   │   └── Notifications.tsx            # 消息通知
│   │
│   ├── types/
│   │   └── index.ts                     # TypeScript 类型定义
│   │
│   ├── lib/
│   │   └── utils.ts                     # 工具函数
│   │
│   ├── App.tsx                          # 应用入口（路由管理）
│   ├── main.tsx                         # 渲染入口
│   └── index.css                        # 全局样式 + 主题变量
│
├── vite.config.ts                       # Vite 配置（含 API 代理）
├── tailwind.config.js                   # Tailwind 配置
├── tsconfig.json                        # TypeScript 配置
└── package.json                         # 前端依赖
```

## 数据库设计

### 业务表（Prisma 管理，14张）

| 表名                                                                                 | 说明 | 关键字段                                                                   |
| ---------------------------------------------------------------------------------- | -- | ---------------------------------------------------------------------- |
| buildings                                                                          | 楼栋 | id, name, address                                                      |
| floors                                                                             | 楼层 | id, building_id, floor_number                                          |
| rooms                                                                              | 房间 | id, building_id, floor_id, room_number, type, capacity, status         |
| elderly                                                                            | 老人 | id, name, age, gender, room_id, care_level, risk_level, current_status |
| emergency_contacts | 紧急联系人 | id, elderly_id, name, phone, relation                 |    |                                                                        |
| medical_histories | 病史 | id, elderly_id, disease_name, diagnosed_date, status      |    |                                                                        |
| users                                                                              | 用户 | id, name, role, phone, password_hash                                   |
| user_permissions | 用户权限 | id, user_id, permission_code                             |    |                                                                        |
| devices                                                                            | 设备 | id, type, name, status, room_id, elderly_id, battery_level             |
| alerts                                                                             | 告警 | id, type, level, status, room_id, elderly_id, handled_by               |
| fall_events | 跌倒事件 | id, alert_id, room_id, elderly_id, confidence, is_false_alarm |    |                                                                        |
| care_tasks | 护理任务 | id, type, title, assigned_to, elderly_id, status, priority     |    |                                                                        |
| health_records | 健康档案 | id, elderly_id, record_date, type, avg_heart_rate, summary |    |                                                                        |
| notifications                                                                      | 通知 | id, type, subtype, title, priority, is_read, is_starred                |

### 时序表（TimescaleDB 超级表）

| 表名             | 说明       | 分区策略          |
| -------------- | -------- | ------------- |
| vital_sign_raw | 生命体征原始数据 | 按 time 字段按天分区 |

### 连续聚合视图

| 视图名               | 聚合粒度 | 刷新策略           |
| ----------------- | ---- | -------------- |
| vital_sign_hourly | 小时级  | 每1小时刷新，保留3小时偏移 |
| vital_sign_daily  | 日级   | 每1天刷新，保留3天偏移   |

### 数据保留策略

| 数据类型 | 原始数据保留 | 聚合数据保留     |
| ---- | ------ | ---------- |
| 生命体征 | 90 天   | 永久（小时/日聚合） |
| 告警事件 | 2 年    | 永久         |
| 通知消息 | 1 年    | —          |

## API 端点

| 方法    | 路径                               | 说明                                 |
| ----- | -------------------------------- | ---------------------------------- |
| GET   | /api/dashboard/metrics           | 仪表盘指标                              |
| GET   | /api/dashboard/risk-distribution | 风险分布                               |
| GET   | /api/dashboard/device-stats      | 设备统计                               |
| GET   | /api/elderly                     | 老人列表（分页、筛选）                        |
| GET   | /api/elderly/:id                 | 老人详情                               |
| POST  | /api/elderly                     | 新增老人                               |
| PATCH | /api/elderly/:id                 | 更新老人                               |
| GET   | /api/elderly/:id/vitals          | 老人实时体征                             |
| GET   | /api/rooms                       | 房间列表                               |
| GET   | /api/rooms/:id                   | 房间详情                               |
| GET   | /api/rooms/buildings             | 楼栋楼层树                              |
| GET   | /api/alerts                      | 告警列表（筛选）                           |
| GET   | /api/alerts/:id                  | 告警详情                               |
| PATCH | /api/alerts/:id                  | 更新告警状态                             |
| GET   | /api/devices                     | 设备列表                               |
| GET   | /api/devices/:id                 | 设备详情                               |
| PATCH | /api/devices/:id                 | 更新设备                               |
| GET   | /api/tasks                       | 任务列表                               |
| GET   | /api/tasks/:id                   | 任务详情                               |
| POST  | /api/tasks                       | 新建任务                               |
| PATCH | /api/tasks/:id                   | 更新任务                               |
| GET   | /api/vitals/realtime             | 全院实时体征                             |
| GET   | /api/vitals/:elderlyId/trend     | 体征趋势（1h/6h/24h/7d/30d）             |
| POST  | /api/vitals                      | 写入体征数据                             |
| GET   | /api/fall-events                 | 跌倒事件列表                             |
| PATCH | /api/fall-events/:id             | 更新跌倒事件                             |
| GET   | /api/health-records              | 健康档案列表                             |
| GET   | /api/health-records/:id          | 健康档案详情                             |
| GET   | /api/notifications               | 通知列表（筛选、分页）                        |
| PATCH | /api/notifications/:id           | 更新通知状态                             |
| PATCH | /api/notifications               | 批量操作（全部已读）                         |
| GET   | /api/reports                     | 报表统计（alerts/devices/elderly/falls） |
| GET   | /api/users                       | 用户列表                               |
| GET   | /api/users/:id                   | 用户详情                               |

## 快速开始

### 环境要求

* Node.js (建议 v18+，推荐 v20 LTS)

* PostgreSQL >= 16（需安装 TimescaleDB 扩展）

* Redis >= 7

* npm (v8+) 或 yarn/pnpm

* Docker & Docker Compose (可选，用于数据库 / Redis 部署)

* Git

### 1. 前端运行步骤

#### a.安装前端依赖

```bash
# 进入项目根目录（前端代码根目录）
cd app

npm install

# 或使用yarn
# yarn install
# 或pnpm
# pnpm install
```

#### b.配置环境（可忽略）

（可忽略，env.文件默认是配置好了的，这里不用管）

```env
# Vite环境变量
VITE_API_BASE_URL=http://localhost:3000/api
VITE_WS_BASE_URL=ws://localhost:3000/ws
VITE_APP_TITLE=慧脉智护中心大屏系统
```

#### c.启动前端开发服务器

```markup
# 开发模式（热更新）

npm run dev

# 或
# yarn dev
# pnpm dev
```

#### d.构建生产版本（可忽略）

```markup
# 打包构建
npm run build
# 预览生产构建
npm run preview
```

### 2. 后端运行步骤

#### a.进入后端目录

```markup
cd server
```

#### b.安装后端依赖

```markup
npm install

# 或 yarn install / pnpm install
```

#### c.配置环境

复制示例环境文件并修改：

```markup
cp .env.example .env
```

编辑 .env 文件，配置数据库、Redis 等信息：

##### .env.example

```markup
# ============================================
# 慧脉智护大屏系统 - 后端环境配置（示例）
# 复制此文件为 .env 后修改
# ============================================

# ---------- PostgreSQL 数据库 ----------
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/huimai?schema=public"

# ---------- TimescaleDB 时序数据库 ----------
# 与 PostgreSQL 共用同一实例，启用扩展即可
TIMESCALE_URL="postgresql://postgres:postgres@localhost:5432/huimai?schema=public"

# ---------- Redis 缓存 ----------
REDIS_URL="redis://localhost:6379"

# ---------- 服务端口 ----------
PORT=3001

# ---------- CORS 跨域 ----------
CORS_ORIGIN="http://localhost:5173,http://localhost:5174"

# ---------- JWT 密钥 ----------
# 生产环境请更换: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET="change_me_to_a_random_secret"

# ---------- 日志级别 ----------
NODE_ENV="development"

```

##### .env

```markup
# ============================================
# 慧脉智护大屏系统 - 后端环境配置
# ============================================

# ---------- PostgreSQL 数据库 ----------
# 主数据库：存储业务数据（楼栋/房间/老人/告警/任务等）
# 对应 docker-compose.yml 中的 postgres 服务
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/huimai?schema=public"

# ---------- TimescaleDB 时序数据库 ----------
# 存储生命体征时序数据（心率/呼吸/体动等）
# 与 PostgreSQL 共用同一实例，启用 TimescaleDB 扩展即可
# 首次使用需执行: docker exec -it huimai-postgres psql -U postgres -c "CREATE EXTENSION IF NOT EXISTS timescaledb;"
TIMESCALE_URL="postgresql://postgres:postgres@localhost:5432/huimai?schema=public"

# ---------- Redis 缓存 ----------
# 用于实时体征缓存、仪表盘指标缓存、告警队列
# 对应 docker-compose.yml 中的 redis 服务
REDIS_URL="redis://localhost:6379"

# ---------- 服务端口 ----------
# 后端 API 服务监听端口
# 前端 vite.config.ts 中 proxy.target 已配置为 http://localhost:3001
PORT=3001

# ---------- CORS 跨域 ----------
# 允许的前端地址（逗号分隔）
# Vite 默认端口 5173/5174，已在 server/src/index.ts 中配置
CORS_ORIGIN="http://localhost:5173,http://localhost:5174"

# ---------- JWT 密钥 ----------
# 用于用户认证 Token 签发（生产环境请更换为随机密钥）
# 生成方式: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET="huimai_dev_jwt_secret_change_in_production_2026"

# ---------- 日志级别 ----------
# development / production
NODE_ENV="development"

```

##### 关键对应关系

* Prisma Schema → 读取 DATABASE_URL 连接数据库

* Redis 服务 → 读取 REDIS_URL 连接缓存

* Express 服务 → 读取 PORT 监听端口

* Vite 代理 → 将 /api 请求转发到 http://localhost:3001



#### d.数据库初始化

```markup
# 生成Prisma客户端
npx prisma generate
# 执行数据库迁移（创建表结构）
npx prisma migrate dev --name init
# （可选）填充测试数据
c
```

#### e.启动后端服务

```markup
# 开发模式（nodemon热更新）
npm run dev
# 生产模式
npm run start
```

### 3. Docker 快速部署（推荐）

项目根目录提供了 docker-compose.yml，可一键启动所有依赖服务（数据库、Redis）+ 前后端应用：

#### a. 启动所有服务

```
docker-compose up -d
# 查看日志
docker-compose logs -f

```

#### b. 停止服务

```
docker-compose down
# 停止并删除数据卷（谨慎）
docker-compose down -v
```

### 3.配置环境变量

```bash
cd server
cp .env.example .env
# 编辑 .env 文件，配置数据库连接和 Redis 地址
```

`.env` 文件内容：

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/huimai?schema=public"
REDIS_URL="redis://localhost:6379"
PORT=3001
```

### 4. 初始化数据库

```bash
cd server

# 创建数据库并执行迁移
npx prisma migrate dev

# 导入种子数据
npx prisma db seed
```

### 5. 配置 TimescaleDB（可选，推荐）

连接 PostgreSQL 后依次执行：

```bash
psql -d huimai -f sql/01_timescaledb.sql
psql -d huimai -f sql/02_continuous_aggregates.sql
psql -d huimai -f sql/03_retention_policies.sql
```

### 6. 启动后端服务

```bash
cd server
npm run dev
```

后端运行在 http://localhost:3001

### 7. 启动前端开发服务器

```bash
cd app
npm run dev
```

前端运行在 http://localhost:5173，API 请求自动代理到后端

### 8. 仅前端模式（无需数据库）

如果暂时没有 PostgreSQL 和 Redis，前端可独立运行，使用内置 Mock 数据：

```bash
cd app
npm install
npm run dev
```

## 构建部署

### 前端构建

```bash
cd app
npm run build
```

产物输出到 `dist/` 目录。

### 后端构建

```bash
cd server
npx tsc
```

产物输出到 `dist/` 目录，使用 `npm start` 启动生产服务。

## 开发指南

### 页面路由

系统使用 React `useState` 实现状态路由（非 react-router），路由定义在 `App.tsx` 中：

```typescript
const [currentPage, setCurrentPage] = useState('dashboard');
const [navParams, setNavParams] = useState<Record<string, string>>({});
```

支持的页面标识：

`dashboard` | `rooms` | `room-overview` | `room-detail` | `elderly-center` | `elderly` | `elderly-detail` | `alerts` | `vitals` | `vitals-realtime` | `vitals-heart` | `vitals-breath` | `behavior` | `video` | `devices` | `disease` | `health-records` | `reports` | `tasks` | `settings` | `notifications`

### 主题切换

使用 `useTheme` Hook 切换日间/夜间模式：

```typescript
import { useTheme } from '@/hooks/use-theme';

const { theme, toggleTheme, isDark } = useTheme();
```

主题通过 `data-theme` 属性和 CSS 变量驱动，持久化到 localStorage。

### API 客户端使用

```typescript
import { elderlyApi, alertsApi } from '@/api';

// 获取老人列表
const { data, total } = await elderlyApi.getList({ page: 1, pageSize: 20 });

// 获取老人详情
const elderly = await elderlyApi.getById('E001');

// 更新告警状态
await alertsApi.update('A001', { status: 'processing', handledBy: 'U002' });
```

### 新增页面

1. 在 `src/pages/` 创建页面组件

2. 在 `src/pages/index.ts` 导出

3. 在 `App.tsx` 的 `switch/case` 中注册路由

4. 在 `Sidebar.tsx` 的菜单配置中添加入口

## Redis 缓存策略

| 缓存键                         | TTL | 用途     |
| --------------------------- | --- | ------ |
| vital:realtime              | 60s | 全院实时体征 |
| dashboard:metrics           | 30s | 仪表盘指标  |
| dashboard:risk_distribution | 30s | 风险分布   |
| dashboard:device_stats      | 60s | 设备统计   |
| alerts:list:*               | 10s | 告警列表   |
| alerts:detail:*             | 10s | 告警详情   |

## 许可证

私有项目，未经授权不得使用。
