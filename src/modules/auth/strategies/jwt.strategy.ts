import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { User } from 'src/database/schemas/user.schema';
import { JwtPayload } from '../types';
import { TypedConfigService } from 'src/config/typed-config.service';
import { UsersService } from 'src/modules/users/users.service';
import { jwtPayloadSchema } from '../schemas/jwt-payload.schema';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly userService: UsersService,
    configService: TypedConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.jwt.accessSecret,
    });
  }

  async validate(payload: JwtPayload): Promise<User> {
    const parsed = jwtPayloadSchema.safeParse(payload);
    if (!parsed.success) {
      throw new UnauthorizedException('Invalid JWT payload');
    }

    const user = await this.userService.findById(parsed.data.sub);
    if (!user) throw new UnauthorizedException();

    return user;
  }
}
