import { ApiProperty } from '@nestjs/swagger';
import { CompanyDto } from './company.dto';
import { SiteDto } from 'src/modules/sites/dto/site.dto';

export class CompanyDetailDto extends CompanyDto {
  @ApiProperty({
    description: 'List of sites where this company is present',
    type: [SiteDto],
  })
  sites: SiteDto[];
}
