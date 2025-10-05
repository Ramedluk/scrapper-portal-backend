import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  CompanySite,
  CompanySiteDocument,
} from 'src/database/schemas/company-site.schema';
import {
  Review,
  ScrapingStatus,
  ReviewDocument,
} from 'src/database/schemas/review.schema';
import { Site, DriverName } from 'src/database/schemas/site.schema';
import { TrustpilotScraperDriver } from './drivers/trustpilot-scraper.driver';
import { SitejabberScraperDriver } from './drivers/sitejabber-scraper.driver';
import { BaseScraperDriver } from './drivers/base-scraper.driver';
import { ReviewHistoryResponseDto } from './dto/review-history-response.dto';

@Injectable()
export class ScrapingService {
  private readonly logger = new Logger(ScrapingService.name);

  constructor(
    @InjectModel(CompanySite.name)
    private companySiteModel: Model<CompanySite>,
    @InjectModel(Review.name) public reviewModel: Model<Review>,
    @InjectModel(Site.name) private siteModel: Model<Site>,
    private trustpilotDriver: TrustpilotScraperDriver,
    private sitejabberDriver: SitejabberScraperDriver,
  ) {}

  /**
   * Gets the correct driver based on site type
   */
  private getDriverForSite(driverName: DriverName): BaseScraperDriver {
    switch (driverName) {
      case DriverName.TRUSTPILOT:
        return this.trustpilotDriver;
      case DriverName.SITEJABBER:
        return this.sitejabberDriver;
      default:
        throw new Error(`Unsupported driver: ${String(driverName)}`);
    }
  }

  /**
   * Scrape reviews for specific CompanySite
   */
  async scrapeCompanySite(
    companySiteId: string,
  ): Promise<{ success: boolean; message: string }> {
    let review: ReviewDocument | null = null;

    try {
      // Find CompanySite with Site population
      const companySite = await this.companySiteModel
        .findById(companySiteId)
        .populate('site')
        .exec();

      if (!companySite) {
        return { success: false, message: 'CompanySite not found' };
      }

      const site = companySite.site; // as Site document
      if (!site || !site.driverName) {
        return { success: false, message: 'Site or driverName not found' };
      }

      // Get the correct driver
      const driver = this.getDriverForSite(site.driverName);

      // Create record with STARTED status
      review = new this.reviewModel({
        companySite: companySite._id,
        status: ScrapingStatus.STARTED,
        scrapedAt: new Date(),
      });
      await review.save();

      // Scrape
      const result = await driver.scrapeStats(companySite.fullUrl);

      // Update record
      Object.assign(review, result);
      await review.save();

      // Update lastScrapingResult in CompanySite
      await this.companySiteModel.findByIdAndUpdate(companySite._id, {
        lastScrapingResult: {
          totalReviews: result.totalReviews,
          averageRating: result.averageRating,
          status: result.status,
          scrapedAt: new Date(),
        },
      });

      const isSuccess = result.status !== ScrapingStatus.FAILED;
      const message = isSuccess
        ? `Scraped: ${result.totalReviews || 0} reviews, rating ${result.averageRating || 0}`
        : result.errorMessage || 'Scraping failed';

      return { success: isSuccess, message };
    } catch (error) {
      // If review was created, update to FAILED
      if (review) {
        try {
          review.status = ScrapingStatus.FAILED;
          review.errorMessage =
            error instanceof Error ? error.message : 'Unknown error';
          await review.save();
        } catch {
          // Ignore status update errors
        }
      }

      return {
        success: false,
        message: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  /**
   * Scrape all companies on all sites
   */
  async scrapeAll() {
    const companySites = await this.companySiteModel.find().exec();
    return this.scrapeMultiple(companySites, 'all company sites');
  }

  /**
   * Scrape all companies by specific site
   */
  async scrapeAllCompaniesBySite(siteId: string) {
    const companySites = await this.companySiteModel
      .find({ site: siteId })
      .exec();
    return this.scrapeMultiple(companySites, `companies on site ${siteId}`);
  }

  /**
   * Scrape all sites by specific company
   */
  async scrapeAllSitesByCompany(companyId: string) {
    const companySites = await this.companySiteModel
      .find({ company: companyId })
      .exec();
    return this.scrapeMultiple(companySites, `sites for company ${companyId}`);
  }

  /**
   * Helper method for scraping multiple companySites
   */
  private async scrapeMultiple(
    companySites: CompanySiteDocument[],
    description: string,
    delayMs = 100,
  ) {
    try {
      const results: Array<{
        companySiteId: string;
        success: boolean;
        message: string;
      }> = [];

      for (const companySite of companySites) {
        const result = await this.scrapeCompanySite(String(companySite._id));
        results.push({
          companySiteId: String(companySite._id),
          success: result.success,
          message: result.message,
        });

        // Delay between requests
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }

      const successCount = results.filter((r) => r.success).length;

      return {
        success: true,
        message: `Scraped ${successCount}/${companySites.length} ${description}`,
        results,
      };
    } catch (error) {
      return {
        success: false,
        message: `Error scraping ${description}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        results: [],
      };
    }
  }

  /**
   * Method for cron: daily scraping of all active sites
   */
  async performDailyScraping() {
    this.logger.log('🚀 Starting daily scraping of all sites...');

    const companySites = await this.companySiteModel.find().exec();
    // For cron use longer delay (10 seconds)
    return await this.scrapeMultiple(
      companySites,
      'all company sites (daily cron)',
      10000,
    );
  }

  /**
   * Gets review history for specific site and company
   */
  async getReviewHistory(
    siteId: string,
    companyId: string,
  ): Promise<ReviewHistoryResponseDto> {
    try {
      // Find CompanySite for this site and company (by their ObjectId)
      const companySite = await this.companySiteModel
        .findOne({ site: siteId, company: companyId })
        .exec();

      if (!companySite) {
        return {
          items: [],
        };
      }

      // Get latest 25 reviews, sorted from newest
      const items = await this.reviewModel
        .find({ companySite: companySite._id })
        .sort({ scrapedAt: -1 }) // from newest
        .limit(25)
        .populate({
          path: 'companySite',
          populate: [
            { path: 'company', select: 'name' },
            { path: 'site', select: 'name url' },
          ],
        })
        .exec();

      return {
        items,
      };
    } catch {
      return {
        items: [],
      };
    }
  }
}
