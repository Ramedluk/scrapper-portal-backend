import { Module } from '@nestjs/common';

import { AuthModule } from './modules/auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './modules/users/users.module';
import { CompaniesModule } from './modules/companies/companies.module';
import { SitesModule } from './modules/sites/sites.module';
import { CompanySitesModule } from './modules/company-sites/company-sites.module';
import { ScrapingModule } from './modules/scraping/scraping.module';
import { CronModule } from './shared/cron/cron.module';
import { TypedConfigModule } from './config/typed-config.module';
import { WinstonModule } from 'nest-winston';
import { winstonConfig } from './logger/logger';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

@Module({
  providers: [{ provide: APP_INTERCEPTOR, useClass: LoggingInterceptor }],
  imports: [
    WinstonModule.forRootAsync({ useFactory: winstonConfig }),
    TypedConfigModule,
    DatabaseModule,
    AuthModule,
    UsersModule,
    CompaniesModule,
    SitesModule,
    CompanySitesModule,
    ScrapingModule,
    CronModule,
  ],
})
export class AppModule {}
