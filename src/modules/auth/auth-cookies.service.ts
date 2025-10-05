import { Injectable } from '@nestjs/common';
import { Response } from 'express';
import { TypedConfigService } from 'src/config/typed-config.service';

@Injectable()
export class AuthCookiesService {
  constructor(private readonly configService: TypedConfigService) {}

  setRefreshToken(res: Response, token: string): void {
    const cookieOptions = this.configService.cookie;
    res.cookie('refreshToken', token, cookieOptions);
  }

  clearRefreshToken(res: Response): void {
    res.clearCookie('refreshToken');
  }
}
