import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { DriverName } from 'src/database/schemas/site.schema';
import { ScrapingStatus } from 'src/database/schemas/review.schema';
import { BaseScraperDriver } from './base-scraper.driver';
import { ScrapingResult } from '../interfaces/scraper-driver.interface';

@Injectable()
export class SitejabberScraperDriver extends BaseScraperDriver {
  private readonly logger = new Logger(SitejabberScraperDriver.name);
  readonly driverName = DriverName.SITEJABBER;

  async scrapeStats(companyUrl: string): Promise<ScrapingResult> {
    try {
      const response = await axios.get(companyUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Accept:
            'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate',
          Connection: 'keep-alive',
        },
        timeout: 10000,
      });

      const html = response.data as string;

      const ratingMatch = html.match(/rating of ([\d.]+) stars/i);
      const reviewsMatch = html.match(/from (\d+) reviews/i);

      let totalReviews: number | null = null;
      let averageRating: number | null = null;

      if (ratingMatch && ratingMatch[1]) {
        averageRating = parseFloat(ratingMatch[1]);
      }

      if (reviewsMatch && reviewsMatch[1]) {
        totalReviews = parseInt(reviewsMatch[1], 10);
      }

      const foundReviews = totalReviews !== null && !isNaN(totalReviews);
      const foundRating = averageRating !== null && !isNaN(averageRating);

      if (!foundReviews && !foundRating) {
        return {
          status: ScrapingStatus.FAILED,
          errorMessage: 'Neither review count nor rating found in HTML',
        };
      }

      if (!foundReviews || !foundRating) {
        const missing = !foundReviews ? 'review count' : 'rating';
        return {
          status: ScrapingStatus.PARTIAL,
          totalReviews: foundReviews ? totalReviews! : undefined,
          averageRating: foundRating ? averageRating! : undefined,
          errorMessage: `Partially found: missing ${missing}`,
        };
      }

      this.logger.log(
        `Successfully scraped Sitejabber: ${totalReviews} reviews, rating ${averageRating}`,
      );

      return {
        status: ScrapingStatus.SUCCESS,
        totalReviews: totalReviews!,
        averageRating: averageRating!,
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return {
          status: ScrapingStatus.FAILED,
          errorMessage: `HTTP error: ${error.response?.status} - ${error.message}`,
        };
      }

      return {
        status: ScrapingStatus.FAILED,
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
