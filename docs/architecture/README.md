# FundStack 架构地图

> 基线：分支 `refactor/architecture-convergence`，基于仓库提交 `8a7f051`。本地图由源码、配置、SQL 和文档静态盘点；生产数据库、线上配置、外部 CI 未接入，相关结论标为待验证。

## 产品边界

FundStack 是 Next.js 单体式投喂/赞助记录站点，采用“用户提交线下支付记录—管理员人工确认”的模式。已实现公开首页/投喂墙、投喂者历史、管理后台、站点配置、数据分析和邮件通知。代码未发现支付网关/回调集成；支付方式字段只记录用户申报类型。

## 技术栈与运行约束

- Next.js 16 App Router、React 19、TypeScript strict、Tailwind CSS 4、pnpm 10.23。
- Neon Serverless PostgreSQL；数据库结构与历史变更位于 `scripts/*.sql`，部署说明要求人工运行 SQL。
- Vercel/Neon 为文档推荐部署目标；实际生产环境配置、流量、schema 和 CI 状态未验证。
- `next.config.mjs` 已恢复构建期 TypeScript 门禁；当前 `lint` 运行 `tsc --noEmit`，`test` 运行 `tsx --test scripts/*.test.ts`。
- 依赖合同以 `pnpm-lock.yaml`、`packageManager: pnpm@10.23.0`、Node `20.9+`（`.nvmrc`）为准；失真的 `package-lock.json` 已移除。

## 模块与依赖方向

```text
app/** 页面与 Route Handlers
  ├─ components/** React UI 与交互
  ├─ lib/config-shared.ts 配置类型、默认值；lib/payment-methods.ts 支付方式 canonical value/颜色/fallback
  ├─ lib/validation.ts 投喂输入 schema
  ├─ lib/auth.ts + lib/jwt.ts Cookie session/JWT
  ├─ lib/db.ts Neon SQL、投喂/配置/统计访问
  ├─ lib/email.ts 邮件 transport 与业务通知
  └─ lib/donor-utils.ts 投喂者合并与聚合

Route Handlers ──> Neon/PostgreSQL
部分 Route Handlers ──> 直接创建 Neon client（绕开 lib/db.ts）
客户端组件 ──fetch──> /api/** ──> Route Handlers
```

目录职责：
- `app/`：路由页面、布局、API Route Handlers。
- `components/`：站点、投喂、管理、分析 UI 和 Radix/shadcn 封装。
- `lib/`：共享领域逻辑、配置、认证、数据库和邮件代码；尚未形成严格边界。
- `scripts/`：手动 SQL、迁移说明、独立分析测试。
- `public/`：图像和图标静态资源。

## 核心概念与权威状态

| 概念 | 当前权威来源 | 备注/偏离 |
|---|---|---|
| 投喂记录及审核状态 | PostgreSQL `donations` 表；schema 在 `scripts/init-database.sql` 与后续 SQL | 详情、回复和迁移 API 存在 Route Handler 直连 SQL |
| 投喂者 | 无持久化 donor 实体；`lib/donor-utils.ts` 按姓名/邮箱从 donation 动态合并 | 更改匹配规则会影响列表、历史、分析 |
| 站点配置 | `site_config` 表 + `lib/config-shared.ts` 的 `SiteConfig`/`DEFAULT_CONFIG` | `lib/config.ts` 进程内缓存 60 秒；配置写入 Promise.all 非事务；支付 value 与 validation 共用 `lib/payment-methods.ts` |
| 管理员身份 | `session` HttpOnly Cookie，签名/校验位于 `lib/jwt.ts`、`lib/auth.ts` | R0 已将管理页、详情页和回复接口迁移到 session；待继续补认证回归测试和统一管理 API 约束 |
| 分析范围 | `lib/analytics.ts` + `app/api/analytics/route.ts` | 计算逻辑已与 HTTP 入口分离，测试直接依赖纯模块 |
| 邮件发送 | `lib/email-template.ts` + `lib/email.ts` | 业务通知直接读取服务端配置并发送；`/api/email/send` 仅作为 session 保护的管理员适配层；无调用方的 `lib/email-service.ts` 已移除 |
| 公开数据 | `lib/public-donation.ts` 中的显式匿名 DTO 投影 | 投喂列表、投喂详情、投喂者资料和合并列表均保留页面所需头像 URL/脱敏联系信息，不返回原始 email/IP/User-Agent；管理 API 仍返回管理所需完整记录 |

## API 与数据流

- 投喂创建：`components/donation-form.tsx` → `POST /api/donations` → `lib/validation.ts` / `lib/db.ts` → `donations` → `lib/email.ts`。
- 公开列表：首页/列表组件 → `GET /api/donations/list` 或 `/api/donations` → 数据库 → 可选 `mergeDonors`。
- 管理操作：`/admin/**` → Route Handlers → Cookie session / 中间件 → 数据库。
- 配置：首页布局 → `lib/config.ts` → 数据库与默认配置；管理 API 写回 JSONB 配置项。
- 分析：分析页面 → `/api/analytics` → 全量读取 donation 后在 Node.js 计算时间序列和汇总。
- 邮件：投喂/回复 Route Handler → `lib/email.ts` → `lib/email-template.ts` → `nodemailer`/provider；管理员邮件 API 复用同一模板/transport。

## 架构偏离登记

1. 认证迁移已完成首轮：管理页面、投喂详情页和回复 API 使用 Cookie session；仍需补接口契约测试。
2. 公开 DTO 首轮已收敛：匿名列表、数字详情、投喂者资料和合并列表使用 `lib/public-donation.ts` 显式投影。
3. 数据访问仍有双入口：大多数投喂/配置操作走 `lib/db.ts`；迁移 endpoint 等历史 Route Handler 仍可能直连 Neon SQL。投喂详情和回复已收敛到 `lib/db.ts`。
4. 邮件链路已首轮收敛：模板渲染与 transport 只有 `lib/email-template.ts` / `lib/email.ts`；管理员 API 仍需确认外部调用契约。
5. 配置 schema/事务缺失：服务端仅校验 object，批量更新可部分成功；payment_methods 历史 JSONB 兼容 normalize 仍待单独治理。
6. 构建门禁已恢复：R1 修复 Recharts formatter 类型错误并移除 `ignoreBuildErrors`；构建仍依赖环境变量和可访问数据库配置。
7. 测试基础已建立：`tsx` 已声明，`pnpm test` 覆盖分析、匿名 DTO、公开配置和邮件模板；接口级认证测试仍待补。
8. 包管理合同已收敛：仅保留 pnpm lockfile，Node/pnpm 版本约束写入 `package.json` 与 `.nvmrc`。
9. 数据库迁移权威来源不唯一：初始 SQL、增量 SQL、手动脚本和受保护的 GET migrate endpoint 并存。
10. API 文档仍需持续校准：管理配置已同步为 PUT；部分端点和响应字段仍未写入 README。
11. 数据与缓存：分析全表读取；配置使用实例内缓存，统计缓存 60 秒。
12. 安全相关待治理：客户端拼图验证码没有服务端 token 验证；CORS 通配符与 credentials 同时设置；邮件管理员 API 的外部使用契约仍待 D5 确认。

## 待生产验证

- 真实线上 schema 与仓库 SQL 的差异，以及迁移已应用情况。
- 外部部署平台是否配置 CI/CD、域名、可信代理头和 CORS 前置层。
- 线上邮件 provider、`NEXT_PUBLIC_SITE_URL`、速率限制和 CAPTCHA 使用情况。
- 线上流量规模及 donation 表增长；据此决定分页/数据库聚合的实施顺序。

## 初步依赖关系

```text
公开页面 ─> 公开 API ─> donation/config DB
管理页面 ─> 管理 API ─> auth/session + donation/config DB
投喂/回复 API ─> email.ts ─> email API ─> config + provider
分析页面 ─> analytics API ─> donor-utils + 全量 donation 查询
```

当前没有自动生成的静态 import graph；该图表达已查证的高层调用关系，不代表完整逐文件 DAG。后续建立可执行依赖图与循环依赖检查。
