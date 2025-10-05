import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { BcryptConfig } from 'src/config/config.interface';
import { TypedConfigService } from 'src/config/typed-config.service';

@Injectable()
export class CryptoService {
  private readonly bcryptConfig: BcryptConfig;

  constructor(private readonly configService: TypedConfigService) {
    this.bcryptConfig = this.configService.bcrypt;
  }

  async hashPassword(value: string): Promise<string> {
    return bcrypt.hash(value, this.bcryptConfig.passwordSaltRounds);
  }

  async comparePassword(value: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(value, hashed);
  }

  async hashToken(value: string): Promise<string> {
    return bcrypt.hash(value, this.bcryptConfig.tokenSaltRounds);
  }

  async compareToken(value: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(value, hashed);
  }
}
