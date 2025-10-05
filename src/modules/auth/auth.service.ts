import { Injectable } from '@nestjs/common';
import { AuthTokensService } from './auth-tokens.service';
import { CryptoService } from 'src/shared/crypto/crypto.service';
import { UsersService } from 'src/modules/users/users.service';
import { User } from 'src/database/schemas/user.schema';

@Injectable()
export class AuthService {
  constructor(
    private readonly tokensService: AuthTokensService,
    private readonly cryptoService: CryptoService,
    private readonly userService: UsersService,
  ) {}

  login(user: User) {
    return this.tokensService.generateTokens(user.uuid, user.email);
  }

  async refresh(refreshToken: string) {
    const payload = await this.tokensService.validateRefreshToken(refreshToken);

    return this.tokensService.generateTokens(
      payload.sub,
      payload.email,
      payload.jti,
    );
  }

  async logout(refreshToken: string) {
    if (!refreshToken) return { success: true };
    await this.tokensService.revokeRefreshToken(refreshToken);
    return { success: true };
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userService.findByEmailWithPassword(email);

    if (!user) return null;

    const isValid = await this.cryptoService.comparePassword(
      password,
      user.password,
    );
    if (!isValid) return null;

    return this.userService.findByEmail(email);
  }
}
