import { JwtConfig } from 'src/config/config.interface';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  RefreshToken,
  RefreshTokenDocument,
} from 'src/database/schemas/refresh-token.schema';
import { v4 as uuidv4 } from 'uuid';
import { JwtPayload } from './types';
import { TypedConfigService } from 'src/config/typed-config.service';
import { CryptoService } from 'src/shared/crypto/crypto.service';
import { jwtPayloadSchema } from './schemas/jwt-payload.schema';

@Injectable()
export class AuthTokensService {
  private readonly jwtConfig: JwtConfig;

  constructor(
    @InjectModel(RefreshToken.name)
    private refreshTokenModel: Model<RefreshTokenDocument>,
    private readonly jwtService: JwtService,
    private readonly configService: TypedConfigService,
    private readonly cryptoService: CryptoService,
  ) {
    this.jwtConfig = this.configService.jwt;
  }

  async generateTokens(userId: string, email: string, jti?: string) {
    const tokenId = jti ?? uuidv4();
    const payload = { sub: userId, email, jti: tokenId };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.jwtConfig.accessSecret,
        expiresIn: this.jwtConfig.accessExpiresIn,
      }),
      this.jwtService.signAsync(payload, {
        secret: this.jwtConfig.refreshSecret,
        expiresIn: this.jwtConfig.refreshExpiresIn,
      }),
    ]);

    const hashedToken = await this.cryptoService.hashToken(refreshToken);

    await this.upsertRefreshToken(tokenId, userId, hashedToken);

    return { accessToken, refreshToken };
  }

  async validateRefreshToken(refreshToken: string): Promise<JwtPayload> {
    if (!refreshToken)
      throw new UnauthorizedException('Refresh token is missing');

    const payload = await this.verifyJwt(refreshToken);
    const validPayload = this.parseJwtPayload(payload);
    await this.assertRefreshTokenIsValid(validPayload.jti, refreshToken);

    return validPayload;
  }

  async revokeRefreshToken(refreshToken: string): Promise<void> {
    try {
      const payload = await this.validateRefreshToken(refreshToken);
      await this.refreshTokenModel
        .updateOne({ jti: payload.jti }, { revokedAt: new Date() })
        .exec();
    } catch {
      console.log('Refresh token not found or invalid, ignoring');
    }
  }

  private async verifyJwt(token: string): Promise<JwtPayload> {
    try {
      return await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.jwtConfig.refreshSecret,
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  private parseJwtPayload(payload: unknown): JwtPayload {
    const parsed = jwtPayloadSchema.safeParse(payload);
    if (!parsed.success) {
      throw new UnauthorizedException('Malformed refresh token');
    }
    return parsed.data;
  }

  private async assertRefreshTokenIsValid(jti: string, refreshToken: string) {
    const tokenEntity = await this.refreshTokenModel.findOne({ jti }).exec();
    if (!tokenEntity)
      throw new UnauthorizedException('Refresh token not found');

    if (tokenEntity.revokedAt || tokenEntity.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('Refresh token is no longer valid');
    }

    const isValid = await this.cryptoService.compareToken(
      refreshToken,
      tokenEntity.hashedToken,
    );
    if (!isValid) throw new UnauthorizedException('Invalid refresh token');
  }

  private async upsertRefreshToken(
    jti: string,
    userId: string,
    hashedToken: string,
  ) {
    const expiresAt = new Date(Date.now() + this.jwtConfig.refreshMaxAge);

    await this.refreshTokenModel
      .updateOne(
        { jti },
        {
          $set: {
            jti,
            userId,
            hashedToken,
            expiresAt,
          },
        },
        { upsert: true },
      )
      .exec();
  }

  async cleanupExpiredTokens(): Promise<number> {
    const now = new Date();
    const result = await this.refreshTokenModel.deleteMany({
      $or: [{ expiresAt: { $lt: now } }, { revokedAt: { $ne: null } }],
    });
    return result.deletedCount;
  }
}
