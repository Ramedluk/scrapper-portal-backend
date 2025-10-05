import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class UpdateCompanyDto {
  @ApiProperty({ example: 'My Site', description: 'Site name' })
  @IsString()
  name: string;
}
