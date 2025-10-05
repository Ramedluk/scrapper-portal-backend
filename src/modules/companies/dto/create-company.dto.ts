import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateCompanyDto {
  @ApiProperty({ example: 'My Company', description: 'Company name' })
  @IsString()
  name: string;
}
