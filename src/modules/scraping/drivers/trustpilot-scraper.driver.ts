import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { DriverName } from 'src/database/schemas/site.schema';
import { ScrapingStatus } from 'src/database/schemas/review.schema';
import { BaseScraperDriver } from './base-scraper.driver';
import { ScrapingResult } from '../interfaces/scraper-driver.interface';

interface TrustpilotBusinessUnit {
  numberOfReviews: number;
  trustScore: number;
}

interface TrustpilotPageProps {
  businessUnit?: TrustpilotBusinessUnit;
}

interface TrustpilotNextData {
  props: {
    pageProps?: TrustpilotPageProps;
  };
}

@Injectable()
export class TrustpilotScraperDriver extends BaseScraperDriver {
  private readonly logger = new Logger(TrustpilotScraperDriver.name);
  readonly driverName = DriverName.TRUSTPILOT;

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

      const nextDataMatch: RegExpMatchArray | null = html.match(
        /<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/s,
      );

      if (!nextDataMatch) {
        return {
          status: ScrapingStatus.FAILED,
          errorMessage: '__NEXT_DATA__ not found in HTML',
        };
      }

      let nextData: TrustpilotNextData;
      try {
        nextData = JSON.parse(nextDataMatch[1]) as TrustpilotNextData;
      } catch {
        return {
          status: ScrapingStatus.FAILED,
          errorMessage: 'Error parsing __NEXT_DATA__ JSON',
        };
      }

      const businessUnit: TrustpilotBusinessUnit | undefined =
        nextData?.props?.pageProps?.businessUnit;

      if (!businessUnit) {
        return {
          status: ScrapingStatus.FAILED,
          errorMessage: 'businessUnit not found in __NEXT_DATA__',
        };
      }

      const totalReviews: number = businessUnit.numberOfReviews;
      const averageRating: number = businessUnit.trustScore;

      if (
        typeof totalReviews !== 'number' ||
        typeof averageRating !== 'number'
      ) {
        return {
          status: ScrapingStatus.FAILED,
          errorMessage: `Invalid data types: reviews=${typeof totalReviews}, rating=${typeof averageRating}`,
        };
      }

      this.logger.log(
        `Successfully scraped: ${totalReviews} reviews, rating ${averageRating}`,
      );

      return {
        status: ScrapingStatus.SUCCESS,
        totalReviews,
        averageRating,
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
