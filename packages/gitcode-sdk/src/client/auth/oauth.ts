import got, { type Got } from 'got';
import {
  type AuthorizationUrlOptions,
  type AuthorizationUrlResult,
  type OAuthConfig,
  OAuthError,
  oauthErrorResponseSchema,
  type OAuthTokenResponse,
  oauthTokenResponseSchema,
} from '../../types/oauth.js';

/**
 * GitCode OAuth 2.0 客户端
 *
 * 实现标准的 OAuth 2.0 授权码流程：
 * 1. 生成授权 URL
 * 2. 用户授权后获取 code
 * 3. 使用 code 换取 access_token 和 refresh_token
 * 4. 使用 refresh_token 刷新过期的 access_token
 *
 * @example
 * ```typescript
 * const oauth = new OAuthClient({
 *   clientId: 'your_client_id',
 *   clientSecret: 'your_client_secret',
 *   redirectUri: 'http://localhost:3000/callback',
 * });
 *
 * const { url, state } = oauth.generateAuthorizationUrl({ scope: ['user', 'repo'] });
 * const tokenResponse = await oauth.exchangeCodeForToken(code);
 * const newToken = await oauth.refreshAccessToken(tokenResponse.refresh_token);
 * ```
 */
export class OAuthClient {
  private readonly config: Required<OAuthConfig>;
  private readonly http: Got;

  private static readonly DEFAULT_AUTHORIZATION_ENDPOINT = 'https://gitcode.com/oauth/authorize';
  private static readonly DEFAULT_TOKEN_ENDPOINT = 'https://gitcode.com/oauth/token';
  private static readonly DEFAULT_SCOPE = ['user', 'repo'];

  constructor(config: OAuthConfig, httpClient?: Got) {
    this.config = {
      ...config,
      defaultScope: config.defaultScope || OAuthClient.DEFAULT_SCOPE,
      authorizationEndpoint:
        config.authorizationEndpoint || OAuthClient.DEFAULT_AUTHORIZATION_ENDPOINT,
      tokenEndpoint: config.tokenEndpoint || OAuthClient.DEFAULT_TOKEN_ENDPOINT,
    };

    this.http = httpClient || got;
  }

  /**
   * 生成 OAuth 授权 URL
   */
  generateAuthorizationUrl(options: AuthorizationUrlOptions = {}): AuthorizationUrlResult {
    const scope = options.scope || this.config.defaultScope;
    const state = options.state || this.generateRandomState();

    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.config.redirectUri,
      response_type: 'code',
      scope: scope.join(' '),
      state,
    });

    const url = `${this.config.authorizationEndpoint}?${params.toString()}`;

    return { url, state };
  }

  /**
   * 使用授权码换取 access token
   */
  async exchangeCodeForToken(code: string): Promise<OAuthTokenResponse> {
    return this.requestToken({
      grant_type: 'authorization_code',
      code,
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
      redirect_uri: this.config.redirectUri,
    });
  }

  /**
   * 刷新过期的 access token
   */
  async refreshAccessToken(refreshToken: string): Promise<OAuthTokenResponse> {
    return this.requestToken({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
    });
  }

  /**
   * 检查 token 是否已过期或即将过期
   *
   * @param expiresAt - Token 过期时间（Unix 时间戳，毫秒）
   * @param bufferSeconds - 提前多少秒判定为过期（默认 300 秒 = 5 分钟）
   */
  isTokenExpired(expiresAt: number, bufferSeconds = 300): boolean {
    const now = Date.now();
    const bufferMs = bufferSeconds * 1000;
    return expiresAt - bufferMs <= now;
  }

  private async requestToken(body: Record<string, string>): Promise<OAuthTokenResponse> {
    try {
      const response = await this.http
        .post(this.config.tokenEndpoint, {
          form: body,
          headers: {
            accept: 'application/json',
          },
          throwHttpErrors: false,
        })
        .json();

      const errorResult = oauthErrorResponseSchema.safeParse(response);
      if (errorResult.success) {
        throw new OAuthError(
          errorResult.data.error_description || errorResult.data.error,
          errorResult.data.error,
          errorResult.data.error_description,
        );
      }

      const tokenResult = oauthTokenResponseSchema.safeParse(response);
      if (!tokenResult.success) {
        throw new OAuthError(
          `Invalid token response: ${tokenResult.error.message}`,
          'invalid_response',
        );
      }

      return tokenResult.data;
    } catch (error) {
      if (error instanceof OAuthError) {
        throw error;
      }
      const message = error instanceof Error ? error.message : 'Unknown error';
      throw new OAuthError(`Token request failed: ${message}`, 'request_failed');
    }
  }

  /**
   * 生成随机的 state 参数（用于 CSRF 保护）
   */
  private generateRandomState(): string {
    const randomBytes = crypto.getRandomValues(new Uint8Array(32));
    return Array.from(randomBytes)
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
}
