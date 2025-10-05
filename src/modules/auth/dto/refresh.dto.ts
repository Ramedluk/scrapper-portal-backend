import { IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RefreshDto {
  @ApiProperty({
    description: 'Refresh token from cookies',
    example: 'refresh_token_value',
  })
  @IsNotEmpty()
  refreshToken: string;
}
