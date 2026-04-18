# @xbghc/gitcode-sdk

GitCode REST API 的 TypeScript SDK — 强类型、模块化、开箱即用。

## 安装

```bash
npm i @xbghc/gitcode-sdk
```

## 快速开始

```ts
import { GitCodeClient } from '@xbghc/gitcode-sdk';

const client = new GitCodeClient(process.env.GITCODE_TOKEN);

// Issue
const issues = await client.issue.list(repoUrl, { state: 'open' });
await client.issue.create(repoUrl, { title: 'Bug', body: '...' });

// Pull Request
const prs = await client.pr.list(repoUrl);
await client.pr.create(repoUrl, { title: '新功能', head: 'feature' });

// 仓库
const branches = await client.repo.getBranches('owner', 'repo');
const notifications = await client.repo.getNotifications('owner', 'repo');
```

## 模块一览

| 模块           | 功能                              |
| -------------- | --------------------------------- |
| `client.issue` | 创建、列表、评论、关闭、重开      |
| `client.pr`    | 创建、列表、评论、获取设置        |
| `client.repo`  | 分支、提交、贡献者、Webhook、通知 |
| `client.user`  | 用户信息                          |
| `client.auth`  | PAT 与 OAuth 2.0                  |

## 认证

```bash
# Personal Access Token
export GITCODE_TOKEN=your-token
```

```ts
const client = new GitCodeClient('your-token');
```

Token 获取：[GitCode 访问令牌](https://gitcode.com/profile/personal_access_tokens)

### OAuth

```ts
import { OAuthClient } from '@xbghc/gitcode-sdk';

const oauth = new OAuthClient({ clientId, clientSecret, redirectUri });
const { url, state } = oauth.generateAuthorizationUrl({ scope: ['user', 'repo'] });
// 引导用户访问 url，授权完成后回调拿到 code
const token = await oauth.exchangeCodeForToken(code);
const refreshed = await oauth.refreshAccessToken(token.refresh_token);
```

## 特性

- 🔒 Zod 运行时校验
- 🔄 自动重试与限流处理
- 📦 ESM 模块
- 💡 完整 TypeScript 类型
- 🔐 OAuth 2.0 授权码流程

## License

MIT
