# 架构治理进度

## 当前状态

- 治理分支：`refactor/architecture-convergence`（隔离 worktree）。
- 基线提交：`8a7f051`。
- 目标：每批完成基线、调用方迁移、删除替代实现、独立复审、验证和独立 commit。
- 进度更新时间：2026-11-29。

## 阶段记录

| 批次 | 范围 | 状态 | 验证/结果 |
|---|---|---|---|
| 基线 | 架构地图、状态所有权、API/数据流、偏离清单 | 完成 | 见 `README.md`；已安装 pnpm 锁定依赖 |
| R0 | 认证与公开数据、邮件端点风险盘点 | 首轮完成 | 已完成 Cookie session 首轮收敛、匿名 DTO 和公开配置投影；邮件管理员 API 加入 session，剩余是接口级认证测试和 D5 外部契约确认 |
| R1 | 测试/类型门禁 | 部分完成 | 已添加 `tsx` 与 `pnpm test`，修正 formatter 可空数值类型，移除忽略构建类型错误配置；`pnpm lint`、13 项单测通过。生产构建已完成编译和 TypeScript 阶段，但占位数据库无法完成静态生成，真实数据库构建待生产环境验证 |

## 已完成基线检查

- `pnpm install --frozen-lockfile`：成功，使用 pnpm 10.23.0，安装 316 个依赖；安装阶段忽略 `@tailwindcss/oxide` 和 `sharp` 的构建脚本。
- 初始 `pnpm lint` 发现 Recharts Tooltip formatter 两处可空参数类型错误，R1 已修复。
- 初始无测试 runner/script；R1 已声明 `tsx` 并接入 `pnpm test`。
- 当前 `pnpm lint` 通过；`pnpm test` 共 13 项通过，覆盖分析、匿名 DTO、公开配置投影、邮件模板和支付方式共享契约。
- 无环境变量构建提示必须提供数据库及 JWT 配置；隔离占位变量下构建完成编译和 TypeScript 阶段，但静态生成访问占位数据库失败并退出（`ECONNREFUSED`/无效 Neon URL）。未连接真实数据库，因此未宣称生产构建通过。
- `node_modules` 仅在治理 worktree，未写入主工作树。
- 包管理合同已收敛为 pnpm：移除项目名/依赖/Next 版本均漂移的 `package-lock.json`；补 `package.json` engines 与 `.nvmrc`（Node 20.9+、pnpm 10.23）。README/SETUP 中的 Next 版本和管理配置 PUT 方法已校准。
- 匿名投喂 DTO 迁移：列表、详情与投喂者详情改为显式投影；前端头像 URL 与脱敏联系方式由服务端生成，UI 展示保持原契约。
- 公开配置改为显式 allowlist 投影；`email_config`、SMTP/API 凭据与未知字段不进入 `/api/config` 或 `SiteNav`。
- 邮件业务通知移除服务端自 HTTP 回环，固定三种模板，模板变量 HTML 转义；`lib/email-service.ts` 已删除，管理员邮件 API 改为 session 保护。
- 分析计算逻辑已下沉至 `lib/analytics.ts`，Route Handler 仅保留 HTTP/数据库适配。
- 支付方式 canonical value、颜色和未知值 fallback 已集中到 `lib/payment-methods.ts`；validation、配置类型及各页面复用，未修改数据库 schema 或历史 JSONB 结构。
- 投喂详情和回复更新已从 Route Handler 直连 SQL 收敛到 `lib/db.ts`；迁移 endpoint 等历史直连路径未在本批次改动。
- 前端审查优化：修复数据库/JWT 缺失时模块加载即 500；主页配置失败回退默认配置并提供重试；分析失败提供重试；支付卡和投喂列表补键盘/ARIA 语义；移动端导航降级；全局 reduced-motion；移除 Sparkles 图标；支付方式默认值跟随可用配置。
- 浏览器烟测：`/`、`/admin/login` 和 `/api/config` 在无数据库环境可返回 200；公开列表接口仍按预期返回 500 并由前端错误态承接。开发服务器首次编译耗时较长，后续请求已恢复。

## 执行原则

- 先做可独立闭环的高价值小批次，不做目录搬家或大爆炸改写。
- 认证、公开 DTO、邮件端点、数据库迁移等变更必须同时保留 UI/API 行为契约并补回归测试。
- 对真实生产 schema、部署、CORS 白名单、缓存一致性等无法从仓库验证的约束，只记为待生产验证；不虚构已验证结论。
- 遇到产品决策或不可逆 schema 变化，记录在 `OPEN-DECISIONS.md`，先做其他可独立项。
