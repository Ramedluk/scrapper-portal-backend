import { IsNotEmpty } from 'class-validator';

export class LogoutDto {
  @IsNotEmpty()
  userId: string;

  @IsNotEmpty()
  refreshToken: string;
}
