import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CompanySitesController } from './company-sites.controller';
import { CompanySitesService } from './company-sites.service';
import {
  CompanySite,
  CompanySiteSchema,
} from 'src/database/schemas/company-site.schema';
import { Company, CompanySchema } from 'src/database/schemas/company.schema';
import { Site, SiteSchema } from 'src/database/schemas/site.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CompanySite.name, schema: CompanySiteSchema },
      { name: Company.name, schema: CompanySchema },
      { name: Site.name, schema: SiteSchema },
    ]),
  ],
  controllers: [CompanySitesController],
  providers: [CompanySitesService],
  exports: [CompanySitesService],
})
export class CompanySitesModule {}
