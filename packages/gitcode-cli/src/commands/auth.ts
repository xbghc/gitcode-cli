import { input } from '@inquirer/prompts';
import { GitCodeClient } from '@xbghc/gitcode-sdk';
import { Command } from 'commander';
import open from 'open';
import {
  getAuthType,
  getConfigPath,
  getOAuthToken,
  getToken,
  removeOAuthToken,
  removeToken,
  saveToken,
} from '../utils/config.js';

/**
 * GitCode 个人访问令牌（PAT）创建页。`gitcode auth login` 会打开此 URL
 * 引导用户生成 token 并粘贴回终端。
 */
const PAT_CREATE_URL = 'https://gitcode.com/setting/token-classic';

export function authCommand(): Command {
  const authProgram = new Command('auth').description('Authentication commands');

  authProgram
    .command('set-token')
    .description('Set authentication token')
    .argument('<token>', 'Authentication token')
    .action(async (token) => {
      try {
        saveToken(token.trim());
        console.log('Token saved successfully');
        console.log(`Config file: ${getConfigPath()}`);
      } catch (err) {
        console.error('Failed to save token:', err);
        process.exit(1);
      }
    });

  authProgram
    .command('remove-token')
    .description('Remove authentication token')
    .action(async () => {
      try {
        removeToken();
        console.log('Token removed successfully');
      } catch (err) {
        console.error('Failed to remove token:', err);
        process.exit(1);
      }
    });

  authProgram
    .command('status')
    .description('Show authentication status')
    .action(() => {
      const authType = getAuthType();

      if (authType === 'none') {
        console.log('Not authenticated');
        console.log('\nOptions:');
        console.log('  1. PAT login: gitcode auth login');
        console.log('  2. Set token directly: gitcode auth set-token <token>');
        return;
      }

      if (authType === 'oauth') {
        // 向后兼容：旧版本 CLI 留下的 OAuth 配置仍可识别
        const oauthData = getOAuthToken();
        if (oauthData) {
          const maskedToken = `${oauthData.accessToken.slice(0, 4)}...${oauthData.accessToken.slice(-4)}`;
          console.log(`Authenticated: ${maskedToken}`);
          console.log('Type: OAuth (legacy)');
          console.log(`Scope: ${oauthData.scope}`);

          const expiresDate = new Date(oauthData.expiresAt);
          const isExpired = expiresDate <= new Date();
          if (isExpired) {
            console.log(`Expires: ${expiresDate.toLocaleString()} (expired)`);
            console.log('\nPlease run "gitcode auth login" to re-authenticate via PAT');
          } else {
            console.log(`Expires: ${expiresDate.toLocaleString()}`);
          }

          console.log(`Config file: ${getConfigPath()}`);
        }
      } else if (authType === 'token') {
        const token = getToken();
        if (token) {
          const maskedToken = `${token.slice(0, 4)}...${token.slice(-4)}`;
          console.log(`Authenticated: ${maskedToken}`);
          console.log('Type: Personal Access Token');
          if (process.env.GITCODE_TOKEN) {
            console.log('Source: Environment variable (GITCODE_TOKEN)');
          } else {
            console.log(`Source: Config file (${getConfigPath()})`);
          }
        }
      }
    });

  authProgram
    .command('login')
    .description('Login by creating a Personal Access Token')
    .option('--no-browser', '不自动打开浏览器，仅打印 URL')
    .action(async (options: { browser: boolean }) => {
      try {
        await loginWithPat(options.browser);
      } catch (err) {
        console.error('\n❌ 登录失败');
        if (err instanceof Error) {
          console.error(`错误信息: ${err.message}`);
        }
        process.exit(1);
      }
    });

  authProgram
    .command('logout')
    .description('Logout and remove all authentication data')
    .action(async () => {
      try {
        const authType = getAuthType();

        if (authType === 'none') {
          console.log('未登录');
          return;
        }

        removeToken();
        removeOAuthToken();

        console.log('✓ 已登出');
        console.log(`Config file: ${getConfigPath()}`);
      } catch (err) {
        console.error('Failed to logout:', err);
        process.exit(1);
      }
    });

  return authProgram;
}

async function loginWithPat(openBrowser: boolean) {
  console.log('\n🔑 创建 GitCode Personal Access Token\n');
  console.log('1. 浏览器即将打开 token 创建页：');
  console.log(`   ${PAT_CREATE_URL}\n`);
  console.log('2. 勾选所需权限（建议涵盖：用户、仓库、PR、Issue、Webhook、SSH Key）');
  console.log('3. 生成 token，复制后粘贴到下方\n');

  if (openBrowser) {
    try {
      await open(PAT_CREATE_URL);
      console.log('✓ 已尝试自动打开浏览器\n');
    } catch {
      // 忽略：用户仍可手动打开
    }
  }

  const token = await input({
    message: '请输入 token：',
    validate: (value) => {
      if (!value || value.trim().length === 0) {
        return '不能为空';
      }
      return true;
    },
  });

  const trimmed = token.trim();
  saveToken(trimmed);

  console.log('\n⏳ 验证 token...');
  const client = new GitCodeClient(trimmed);
  const user = await client.user.getProfile();

  console.log('\n✅ 登录成功！');
  console.log(`👤 用户: ${user.name} (@${user.login})`);
  console.log(`📧 邮箱: ${user.email || 'N/A'}`);
  console.log(`📁 配置文件: ${getConfigPath()}`);
}
