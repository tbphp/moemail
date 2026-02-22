# TG Notify Worker

MoeMail 邮件通知 Telegram 转发服务。接收 MoeMail Webhook 推送，将新邮件通知转发到 Telegram。

## 前置条件

- [Cloudflare](https://dash.cloudflare.com/) 账号
- Telegram Bot Token（通过 [@BotFather](https://t.me/BotFather) 创建）
- Telegram Chat ID

### 获取 Chat ID

1. 向你的 Bot 发送一条任意消息
2. 访问 `https://api.telegram.org/bot<TOKEN>/getUpdates`
3. 在返回 JSON 中找到 `result[0].message.chat.id`

## 部署

```bash
# 安装依赖
pnpm install

# 设置 Secrets
npx wrangler secret put TG_BOT_TOKEN
npx wrangler secret put TG_CHAT_ID

# 部署
npx wrangler deploy
```

部署成功后会输出 Worker URL，如 `https://tg-notify-worker.xxx.workers.dev`。

## 配置 MoeMail

在 MoeMail 后台 Webhook 设置中，将 URL 填写为上述 Worker 地址。

## 通知效果

```
验证码通知
sender@example.com → test@moemail.app

您的验证码是 123456，请在5分钟内...
```

标题加粗显示，内容摘要截取前 100 字符。
