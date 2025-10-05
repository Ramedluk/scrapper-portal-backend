import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ScrapingService } from './scraping.service';
import { ScrapingController } from './scraping.controller';
import { TrustpilotScraperDriver } from './drivers/trustpilot-scraper.driver';
import { SitejabberScraperDriver } from './drivers/sitejabber-scraper.driver';
import {
  CompanySite,
  CompanySiteSchema,
} from 'src/database/schemas/company-site.schema';
import { Review, ReviewSchema } from 'src/database/schemas/review.schema';
import { Site, SiteSchema } from 'src/database/schemas/site.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CompanySite.name, schema: CompanySiteSchema },
      { name: Review.name, schema: ReviewSchema },
      { name: Site.name, schema: SiteSchema },
    ]),
  ],
  controllers: [ScrapingController],
  providers: [
    ScrapingService,
    TrustpilotScraperDriver,
    SitejabberScraperDriver,
  ],
  exports: [ScrapingService],
})
export class ScrapingModule {}
