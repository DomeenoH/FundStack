# 前端样式、动效与交互审查

日期：2026-11-29
分支：`refactor/architecture-convergence`
提交：`a10a4a5`

## 本轮结论

- 公开页面在缺少数据库/JWT 环境变量时不再因模块加载直接 500。
- 主页配置请求失败时使用默认配置，并显示可重试提示。
- 分析页请求失败时提供可操作重试按钮。
- 支付方式卡从不可键盘操作的 div 改为 button，增加 `aria-pressed`。
- 投喂列表桌面行和移动卡片增加键盘 Enter/Space 操作、focus 状态和语义标签。
- 全局增加 `prefers-reduced-motion` 降级规则。
- 移动端导航隐藏低频的分析/管理入口，避免 390px 宽度下站点名与导航互相挤压；桌面端保留完整导航。
- 登录密码输入补显式 label。
- 删除未使用的 Sparkles 图标导入。
- 支付表单默认值跟随当前可用支付方式，配置移除微信时不会提交失效的 `wechat`。

## 验证

- `pnpm lint`：通过。
- `DATABASE_URL=... pnpm test`：13 项全部通过。
- `git diff --check`：通过。
- 本地烟测日志确认：`GET /`、`GET /admin/login`、`GET /api/config` 在无真实数据库时返回 200。
- `GET /api/donations/list` 在无数据库时返回 500，由前端列表错误态和重试按钮承接。
- 未连接真实生产数据库，未执行线上发布。
