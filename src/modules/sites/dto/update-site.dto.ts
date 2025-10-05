import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class UpdateSiteDto {
  @ApiProperty({ example: 'My Site', description: 'Site name' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'https://example.com', description: 'Base URL' })
  @IsString()
  baseUrl: string;

  @ApiProperty({
    example: 'https://example.com/review/{id}',
    description: 'Review URL template',
  })
  @IsString()
  reviewUrlTemplate: string;
}
