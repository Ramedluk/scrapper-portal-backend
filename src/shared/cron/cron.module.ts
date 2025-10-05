import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { CronService } from './cron.service';
import { ScrapingModule } from '../../modules/scraping/scraping.module';
import { AuthModule } from '../../modules/auth/auth.module';

@Module({
  imports: [ScheduleModule.forRoot(), ScrapingModule, AuthModule],
  providers: [CronService],
  exports: [CronService],
})
export class CronModule {}
