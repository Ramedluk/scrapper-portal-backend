import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { DriverName } from 'src/database/schemas/site.schema';

export class SiteDto {
  @ApiProperty({
    description: 'Site UUID',
    example: '8b6a91f8-ef38-4c7b-9ef3-4b2c7e9d6c88',
  })
  uuid: string;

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

  @ApiProperty({
    description: 'Site name',
    example: 'Trustpilot',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Base URL of the site',
    example: 'https://www.trustpilot.com',
  })
  @IsString()
  baseUrl: string;

  @ApiProperty({
    description: 'Template for review URLs',
    example: 'https://www.trustpilot.com/review/{company}',
  })
  @IsString()
  reviewUrlTemplate: string;

  @ApiProperty({
    description: 'Driver name for scraping',
    enum: DriverName,
    example: DriverName.TRUSTPILOT,
  })
  driverName: DriverName;
}
