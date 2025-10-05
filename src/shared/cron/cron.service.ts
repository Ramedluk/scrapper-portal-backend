import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ScrapingService } from '../../modules/scraping/scraping.service';
import { AuthTokensService } from '../../modules/auth/auth-tokens.service';

@Injectable()
export class CronService {
  private readonly logger = new Logger(CronService.name);

  constructor(
    private readonly scrapingService: ScrapingService,
    private readonly authTokensService: AuthTokensService,
  ) {}

  /**
   * Auto-scraping daily at 02:00
   */
  @Cron(CronExpression.EVERY_DAY_AT_2AM, {
    name: 'daily-scraping',
    timeZone: 'Europe/Kiev',
  })
  async handleDailyScraping() {
    this.logger.log('🚀 Starting daily automatic scraping...');

    try {
      const result = await this.scrapingService.performDailyScraping();

      if (result.success) {
        const failureCount = result.results.filter((r) => !r.success).length;

        this.logger.log(`🏁 ${result.message}`);

        // Log details only if there are errors
        if (failureCount > 0) {
          const failures = result.results.filter((r) => !r.success);
          failures.forEach((failure) => {
            this.logger.warn(`❌ ${failure.companySiteId}: ${failure.message}`);
          });
        }
      } else {
        this.logger.error(`💥 ${result.message}`);
      }
    } catch (error) {
      this.logger.error(
        '💥 Critical error in daily scraping:',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  /**
   * Cleanup expired refresh tokens weekly
   */
  @Cron(CronExpression.EVERY_WEEK, {
    name: 'cleanup-tokens',
    timeZone: 'Europe/Kiev',
  })
  async handleTokenCleanup() {
    this.logger.log('🧹 Starting cleanup of expired refresh tokens...');

    try {
      const deletedCount = await this.authTokensService.cleanupExpiredTokens();
      this.logger.log(`🗑️ Deleted ${deletedCount} expired refresh tokens`);
    } catch (error) {
      this.logger.error(
        '💥 Token cleanup error:',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
