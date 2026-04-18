# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-04-18

### Added

- `gitcode auth login` 子命令：自动打开 `https://gitcode.com/setting/token-classic` 创建页，引导用户复制 PAT 粘回终端并自动验证
- `--no-browser` 选项禁止自动打开浏览器

### Changed

- 从 `gitcode-actions` monorepo 迁出为独立仓库
- 依赖名 `@xbghc/gitcode-api` → `@xbghc/gitcode-sdk`
- 版本号重置为 0.1.0（fresh start）
- CLI 不再提供 OAuth 登录入口（OAuth 客户端接口仍在 `@xbghc/gitcode-sdk` 中提供给 SDK 消费者）

[0.1.0]: https://github.com/xbghc/gitcode-cli/releases/tag/gitcode-cli-v0.1.0
