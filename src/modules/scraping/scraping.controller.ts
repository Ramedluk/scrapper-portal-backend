import { Controller, Post, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { ScrapingService } from './scraping.service';
import { ReviewHistoryResponseDto } from './dto/review-history-response.dto';

@ApiTags('scraping')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('scraping')
export class ScrapingController {
  constructor(private readonly scrapingService: ScrapingService) {}

  @Post('scrape-all')
  @ApiOperation({ summary: 'Scrape all companies on all sites' })
  @ApiResponse({
    status: 200,
    description: 'Scraping completed for all companies',
  })
  async scrapeAll() {
    return this.scrapingService.scrapeAll();
  }

  @Post('site/:siteId')
  @ApiOperation({ summary: 'Scrape all companies on specific site' })
  @ApiParam({ name: 'siteId', description: 'Site ID' })
  @ApiResponse({
    status: 200,
    description: 'Scraping completed for all companies on site',
  })
  async scrapeAllCompaniesBySite(@Param('siteId') siteId: string) {
    return this.scrapingService.scrapeAllCompaniesBySite(siteId);
  }

  @Post('company/:companyId')
  @ApiOperation({ summary: 'Scrape all sites for specific company' })
  @ApiParam({ name: 'companyId', description: 'Company ID' })
  @ApiResponse({
    status: 200,
    description: 'Scraping completed for company on all sites',
  })
  async scrapeAllSitesByCompany(@Param('companyId') companyId: string) {
    return this.scrapingService.scrapeAllSitesByCompany(companyId);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get review history for specific site and company' })
  @ApiResponse({
    status: 200,
    description: 'Review history retrieved successfully',
    type: ReviewHistoryResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async getReviewHistory(
    @Query('siteId') siteId: string,
    @Query('companyId') companyId: string,
  ): Promise<ReviewHistoryResponseDto> {
    return await this.scrapingService.getReviewHistory(siteId, companyId);
  }
}
