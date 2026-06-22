# MSA Android Client

安卓客户端用于二级代理扫码提交 SIM 开通，并查看自己提交的开通记录。

## 功能

- 账号密码登录现有 `nodeAdmin` 接口。
- 扫条形码或二维码提交 SIM 开通。
- 开通记录只显示当前登录账号提交的数据。
- 记录支持 SIM、日期、类型、状态筛选。
- 语音包支持中文、英文、马来语，默认读取手机语言，读不到使用英文。

## 接口

- `POST /api/auth/login`
- `GET /api/mobile/me`
- `POST /api/mobile/activate`
- `GET /api/mobile/records`

后台需要先给账户上传 SIM，并设置套餐和开通账号。

## GitHub Actions

推送到 `main` 或提交 Pull Request 时，会执行 `gradle assembleDebug` 并上传 debug APK 产物。
