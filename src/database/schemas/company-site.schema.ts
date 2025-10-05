import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Company } from './company.schema';
import { Site } from './site.schema';
import { Review, ScrapingStatus } from './review.schema';

export type CompanySiteDocument = CompanySite & Document;

@Schema({
  timestamps: true,
  collection: 'company_sites',
})
export class CompanySite {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Company', required: true })
  company: Company;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Site', required: true })
  site: Site;

  @Prop({ type: String, required: true })
  companyNameOnSite: string;

  @Prop({ type: String, required: true })
  fullUrl: string;

  @Prop({
    type: {
      totalReviews: { type: Number, min: 0 },
      averageRating: { type: Number, min: 0, max: 5 },
      status: { type: String, enum: Object.values(ScrapingStatus) },
      errorMessage: String,
      scrapedAt: Date,
    },
    required: false,
  })
  lastScrapingResult?: Omit<Review, 'companySite'>;
}

export const CompanySiteSchema = SchemaFactory.createForClass(CompanySite);

// Indexes
CompanySiteSchema.index({ company: 1 });
CompanySiteSchema.index({ site: 1 });
CompanySiteSchema.index({ company: 1, site: 1 });
