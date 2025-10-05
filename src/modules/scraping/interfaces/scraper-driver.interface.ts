import { DriverName } from 'src/database/schemas/site.schema';
import { ScrapingStatus } from 'src/database/schemas/review.schema';

export interface ScrapingResult {
  status: ScrapingStatus;
  totalReviews?: number;
  averageRating?: number;
  errorMessage?: string;
}

export interface ScraperDriver {
  readonly driverName: DriverName;
  scrapeStats(companyUrl: string): Promise<ScrapingResult>;
}
