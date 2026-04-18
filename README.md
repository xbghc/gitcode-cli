# gitcode-cli

GitCode 平台的 SDK 与命令行工具。

## 包

| 包                                             | 说明                       |
| ---------------------------------------------- | -------------------------- |
| [`@xbghc/gitcode-sdk`](./packages/gitcode-sdk) | GitCode REST API 客户端    |
| [`@xbghc/gitcode-cli`](./packages/gitcode-cli) | CLI 工具（`gitcode` 命令） |

## 快速开始

### CLI

```bash
npm install -g @xbghc/gitcode-cli
gitcode auth login   # 浏览器打开 PAT 创建页，复制 token 粘回终端
```

详见 [`packages/gitcode-cli/README.md`](./packages/gitcode-cli/README.md)。

### SDK

```bash
npm install @xbghc/gitcode-sdk
```

```ts
import { GitCodeClient } from '@xbghc/gitcode-sdk';

const client = new GitCodeClient(process.env.GITCODE_TOKEN);
const me = await client.user.getProfile();
```

## 开发

```bash
pnpm install
pnpm build
pnpm typecheck
pnpm test
```

要求 Node 22+ 与 pnpm 10。
