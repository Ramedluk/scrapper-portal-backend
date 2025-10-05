import { ApiProperty } from '@nestjs/swagger';
import { SiteDto } from 'src/modules/sites/dto/site.dto';
import { ReviewDto } from 'src/modules/reviews/dto/review.dto';
import { CompanyDto } from 'src/modules/companies/dto/company.dto';

export class CompanySiteInfoDto {
  @ApiProperty({ type: SiteDto })
  site: SiteDto;

  @ApiProperty({
    description: 'Full URL for scraping',
    example: 'https://www.trustpilot.com/review/cuddly.com',
  })
  fullUrl: string;

  @ApiProperty({ type: ReviewDto, required: false })
  lastScrapingResult?: ReviewDto;
}

export class CompanyWithSitesDto extends CompanyDto {
  @ApiProperty({
    description: 'List of company sites with scraping results',
    type: [CompanySiteInfoDto],
    isArray: true,
  })
  sites: CompanySiteInfoDto[];
}

export class DashboardResponseDto {
  @ApiProperty({
    description: 'List of companies with their sites',
    type: [CompanyWithSitesDto],
    isArray: true,
  })
  items: CompanyWithSitesDto[];

  @ApiProperty({
    description: 'Total number of companies',
    example: 100,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 10,
  })
  totalPages: number;
}
