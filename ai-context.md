# Android Client AI Context

- 2026-06-22: 新增 `androidClient` 原生 Android WebView 客户端。业务入口为本地 H5，原生只负责 WebView、相机权限、读取手机语言。
- 2026-06-22: 手机端开通流程使用 `nodeAdmin` 的 `/api/mobile/activate`，按当前登录账号限定可开通 SIM；SIM 来自 `db_pos_sim`，套餐和开通账号沿用后台提前配置。
- 2026-06-22: 开通记录使用 `db_order.users = 当前登录账号` 作为二级代理可见范围，支持日期、类型、状态和 SIM 筛选。
- 2026-06-22: 语音语言支持 `zh/en/ms`，优先读手机语言，无法识别时默认英文。
- 2026-06-22: 完成 3 轮审核修复：相机权限必须授权后才启动扫描；同一条码连续识别不重复播报；服务器地址支持只填域名/IP；接口非 JSON 响应返回稳定 HTTP 错误；提交按钮防连点；后端 `/api/mobile/activate` 使用事务先占用 SIM 状态再创建订单，减少重复开通订单。
- 2026-06-22: `androidClient` 单独作为 Git 仓库准备，新增 `.gitignore` 和 GitHub Actions：`push/pull_request` 到 `main` 时执行 `gradle assembleDebug` 并上传 debug APK artifact。
