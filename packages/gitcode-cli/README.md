# @xbghc/gitcode-cli

GitCode 命令行工具 — 让仓库操作快人一步。

## 30 秒上手

```bash
npm i -g @xbghc/gitcode-cli
gitcode auth login   # 浏览器打开 PAT 创建页，复制 token 粘回终端
gitcode pr list
```

> 需要 Node.js 22+。

## 认证

`gitcode auth login` 走 Personal Access Token 路径：

1. 自动打开 GitCode token 创建页 `https://gitcode.com/setting/token-classic`
2. 在页面上勾选所需权限并生成 token
3. 把 token 粘回终端

终端用 `--no-browser` 抑制自动开浏览器：`gitcode auth login --no-browser`。

也可以直接保存 token：

```bash
gitcode auth set-token <token>   # 直接保存（不开浏览器）
gitcode auth status              # 查看认证状态
gitcode auth remove-token        # 删除 token
gitcode auth logout              # 清除所有认证
```

令牌优先级：环境变量 `GITCODE_TOKEN` > 配置文件。

> 需要 OAuth 2.0 授权码流程？请使用 `@xbghc/gitcode-sdk` 的 `OAuthClient` 自行实现 —— CLI 不提供 OAuth 登录入口。

## 亮点功能

```bash
# 一键切到 PR 分支，本地 review
gitcode pr checkout 123

# 创建 Issue
gitcode issue create -t "Bug: 登录失败" -b "复现步骤..."

# 关闭/重开 Issue
gitcode issue close 42
gitcode issue reopen 42

# 创建 PR
gitcode pr create --title "新功能" --head feature-branch
```

**智能识别**：在 GitCode 仓库目录下执行命令，自动读取 remote 信息，无需手动传 URL。

## 更多命令

```bash
gitcode --help              # 查看所有命令
gitcode pr --help
gitcode issue --help
gitcode repo --help
```

## 从源码安装

```bash
git clone https://github.com/xbghc/gitcode-cli.git
cd gitcode-cli
pnpm install && pnpm build
cd packages/gitcode-cli && pnpm link --global
```

## License

MIT
