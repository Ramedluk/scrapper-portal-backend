import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { AuthTokensService } from './auth-tokens.service';
import { AuthCookiesService } from './auth-cookies.service';
import { CryptoModule } from 'src/shared/crypto/crypto.module';
import { UsersModule } from 'src/modules/users/users.module';
import {
  RefreshToken,
  RefreshTokenSchema,
} from 'src/database/schemas/refresh-token.schema';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({}),
    MongooseModule.forFeature([
      { name: RefreshToken.name, schema: RefreshTokenSchema },
    ]),
    CryptoModule,
    UsersModule,
  ],
  providers: [
    AuthService,
    AuthCookiesService,
    AuthTokensService,
    LocalStrategy,
    JwtStrategy,
  ],
  controllers: [AuthController],
  exports: [JwtStrategy, PassportModule, AuthTokensService],
})
export class AuthModule {}
