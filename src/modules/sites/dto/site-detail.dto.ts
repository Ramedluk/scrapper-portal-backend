import { ApiProperty } from '@nestjs/swagger';
import { SiteDto } from './site.dto';
import { CompanyDto } from 'src/modules/companies/dto/company.dto';

export class SiteDetailDto extends SiteDto {
  @ApiProperty({
    description: 'List of companies present on this site',
    type: [CompanyDto],
  })
  companies: CompanyDto[];
}
