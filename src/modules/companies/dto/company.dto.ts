import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CompanyDto {
  @ApiProperty({ example: '8b6a91f8-ef38-4c7b-9ef3-4b2c7e9d6c88' })
  @IsString()
  uuid: string;

  @ApiProperty({ example: 'My Company' })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Creation date',
    example: '2025-10-03T08:42:44.992Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
    example: '2025-10-03T08:42:44.992Z',
  })
  updatedAt: Date;
}
