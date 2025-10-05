import { ConfigService } from '@nestjs/config';
import { AppConfig } from './config.interface';
import { Injectable } from '@nestjs/common';

@Injectable()
export class TypedConfigService extends ConfigService<AppConfig, true> {
  get server() {
    return this.get('server', { infer: true });
  }

  get database() {
    return this.get('database', { infer: true });
  }

  get cookie() {
    return this.get('cookie', { infer: true });
  }

  get jwt() {
    return this.get('jwt', { infer: true });
  }

  get bcrypt() {
    return this.get('bcrypt', { infer: true });
  }

  get admin() {
    return this.get('admin', { infer: true });
  }
}
