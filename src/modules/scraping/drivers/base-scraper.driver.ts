import { Injectable } from '@nestjs/common';
import { DriverName } from 'src/database/schemas/site.schema';
import {
  ScraperDriver,
  ScrapingResult,
} from '../interfaces/scraper-driver.interface';

@Injectable()
export abstract class BaseScraperDriver implements ScraperDriver {
  abstract readonly driverName: DriverName;
  abstract scrapeStats(companyUrl: string): Promise<ScrapingResult>;
}
