# Android Client AI Context

- 2026-06-22: 新增 `androidClient` 原生 Android WebView 客户端。业务入口为本地 H5，原生只负责 WebView、相机权限、读取手机语言。
- 2026-06-22: 手机端开通流程使用 `nodeAdmin` 的 `/api/mobile/activate`，按当前登录账号限定可开通 SIM；SIM 来自 `db_pos_sim`，套餐和开通账号沿用后台提前配置。
- 2026-06-22: 开通记录使用 `db_order.users = 当前登录账号` 作为二级代理可见范围，支持日期、类型、状态和 SIM 筛选。
- 2026-06-22: 语音语言支持 `zh/en/ms`，优先读手机语言，无法识别时默认英文。
- 2026-06-22: 完成 3 轮审核修复：相机权限必须授权后才启动扫描；同一条码连续识别不重复播报；服务器地址支持只填域名/IP；接口非 JSON 响应返回稳定 HTTP 错误；提交按钮防连点；后端 `/api/mobile/activate` 使用事务先占用 SIM 状态再创建订单，减少重复开通订单。
- 2026-06-22: `androidClient` 单独作为 Git 仓库准备，新增 `.gitignore` 和 GitHub Actions：`push/pull_request` 到 `main` 时执行 `gradle assembleDebug` 并上传 debug APK artifact。
- 2026-06-22: 允许编译后复核：本地 `gradle` 不在 PATH，使用 Gradle 缓存版执行 `assembleDebug` 时沙箱内失败于 `native-platform.dll` 初始化；提升权限审批服务 503，未拿到真实 APK 编译结果。静态语法检查通过：`node --check nodeAdmin/src/routes/mobile.js`、`node --check androidClient/app/src/main/assets/app.js`。服务端修正手机端订单保留库存 SIM 原始 `isp`，避免轮询按精确 `isp` 查询开户账号/库存/回写失败；记录类型筛选改为支持 `Digi/digi`、`Hotlink/hotlink/Hot/hot/Maxis/maxis`、`Yes/yes`。Android WebView 权限只授权视频采集。
- 2026-06-22: 客户端服务器地址写死为 `https://msa4.bihoyo.com`，登录页移除服务器输入，不再读写本地 `server` 配置。
