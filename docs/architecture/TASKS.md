# 架构治理任务池

排序按当前仓库可验证的安全/功能影响、迁移边界和依赖前置关系；执行中按证据调整。

## 可独立执行

- [x] **R0 统一管理员认证首轮**：管理页、配置页、投喂详情页、详情回复和回复接口已统一使用 HttpOnly Cookie session；移除前端 localStorage Basic Auth、Base64 解码和 `admin123` 后备值。剩余工作是补接口级认证回归测试并复核所有管理端点。
- [x] **R1 定义公开 DTO**：新增 `lib/public-donation.ts`，统一投喂列表/详情、合并列表与投喂者资料的匿名字段投影；匿名响应移除原始 email/IP/User-Agent/任意数据库字段，保留服务端生成头像 URL 和脱敏联系人；前端迁移并添加字段测试。
- [x] **R2 邮件发送入口收敛**：业务通知改为直接读取服务端配置并调用统一 Nodemailer transport；模板名固定为三种通知模板，输入校验和 session 鉴权加到 `/api/email/send`；移除自 HTTP 回环与未引用 `lib/email-service.ts`，模板值做 HTML 转义并补投影/渲染测试。
- [x] **R3 建立测试入口**：声明 `tsx` runner，`pnpm test` 覆盖分析、匿名 DTO、公开配置和邮件模板；分析计算纯逻辑已从 Route Handler 下沉到 `lib/analytics.ts`。
- [x] **R4 恢复类型门禁**：修正 Recharts tooltip formatter 参数类型；移除 `next.config.mjs` 的 `ignoreBuildErrors`；`pnpm lint` 已通过，生产构建已用隔离占位环境变量验证。
- [x] **R5 单一包管理器**：确认仓库规范后统一为 pnpm，移除失真的 `package-lock.json`；校准 Next 16、README/SETUP 管理配置 PUT 方法；设置 Node 20.9+ 与 pnpm 10.23 版本约束。
- [x] **R6 数据访问边界（首轮）**：投喂详情查询和回复更新已迁入 `lib/db.ts`，Route Handler 不再直连 Neon；保持匿名 DTO、session、回复邮件和 HTTP 响应合同。迁移 endpoint 等历史直连路径留待单独核验。
- [x] **R6a 支付方式共享契约**：新增 `lib/payment-methods.ts`，validation、配置类型和页面共享 canonical values/颜色/fallback；保留 analytics“微信支付”与列表“微信”的现有展示语义，不改数据库 schema。
- [ ] **R7 配置权威定义**：使用服务端 schema 校验配置 patch、拒绝未知 key；为批量更新建立原子写入策略和一致性测试；处理实例内缓存实际约束；补 payment_methods 旧字符串数组 normalize。
- [ ] **R8 错误可观测性**：明确数据库错误不伪装成空列表/零统计/默认配置的行为；按用户可见/内部日志职责统一错误处理，补测试。
- [ ] **R9 查询规模治理**：公开列表分页；分析按时间窗口下推查询或 SQL 聚合；依据数据增长和响应合同分批上线。
- [ ] **R10 API 契约文档与测试**：对齐 README 中方法、路径、字段与响应；为跨客户端使用的合同添加自动测试。
- [ ] **R11 架构防回归**：加入本地可运行的 lint/typecheck/test/build 脚本与 import-cycle 检查；只有 repo 中 CI 现状查明后才修改外部流水线。

## 待产品/生产决策

- [ ] **D1 CAPTCHA 定位**：产品选择服务端可验证的人机验证，还是仅作前端交互/防误触；当前实现不具备服务端校验，不能作为反自动化边界。
- [ ] **D2 公开隐私口径**：公开列表/详情应显示哪些用户信息，尤其投喂者详情页是否允许展示联系邮箱；默认治理按最小披露 DTO 处理，不向匿名客户端返回邮箱。
- [ ] **D3 迁移权威路径**：选择版本化 SQL migration 工具还是现有人工 SQL 发布流程；确认真实生产 schema 后再删历史 SQL/线上迁移 endpoint。
- [ ] **D4 外部部署约束**：确认生产 CORS 允许来源、可信代理头和邮件内部调用现状；仓库之外的平台设置目前未核验。
- [ ] **D5 邮件授权模型**：确认邮件发送只供内部通知，还是有管理员群发产品功能；据此定义内部函数与管理员 API，不保留未授权任意收件人的路径。
