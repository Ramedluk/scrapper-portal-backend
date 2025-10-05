import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TypedConfigService } from 'src/config/typed-config.service';
import { User, UserSchema } from './schemas/user.schema';
import {
  RefreshToken,
  RefreshTokenSchema,
} from './schemas/refresh-token.schema';
import { Site, SiteSchema } from './schemas/site.schema';
import { Company, CompanySchema } from './schemas/company.schema';
import { CompanySite, CompanySiteSchema } from './schemas/company-site.schema';
import { Review, ReviewSchema } from './schemas/review.schema';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [TypedConfigService],
      useFactory: (configService: TypedConfigService) => {
        console.log('🔗 Connecting to MongoDB:', configService.database.url);
        return {
          uri: configService.database.url,
        };
      },
    }),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: RefreshToken.name, schema: RefreshTokenSchema },
      { name: Site.name, schema: SiteSchema },
      { name: Company.name, schema: CompanySchema },
      { name: CompanySite.name, schema: CompanySiteSchema },
      { name: Review.name, schema: ReviewSchema },
    ]),
  ],
  exports: [MongooseModule],
})
export class DatabaseModule {}
