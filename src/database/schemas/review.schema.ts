import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { CompanySite } from './company-site.schema';

export enum ScrapingStatus {
  STARTED = 'started',
  SUCCESS = 'success',
  PARTIAL = 'partial',
  FAILED = 'failed',
}

export type ReviewDocument = Review & Document;

@Schema({
  timestamps: true,
  collection: 'reviews',
})
export class Review {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'CompanySite',
    required: true,
  })
  companySite: CompanySite;

  @Prop({ type: Number, required: false, min: 0 })
  totalReviews?: number;

  @Prop({ type: Number, required: false, min: 0, max: 5 })
  averageRating?: number;

  @Prop({
    type: String,
    enum: Object.values(ScrapingStatus),
    required: true,
  })
  status: ScrapingStatus;

  @Prop({ type: String, required: false })
  errorMessage?: string;

  @Prop({ type: Date, required: true })
  scrapedAt: Date;
}

export const ReviewSchema = SchemaFactory.createForClass(Review);

ReviewSchema.index({ companySite: 1 });
ReviewSchema.index({ scrapedAt: -1 });
ReviewSchema.index({ companySite: 1, scrapedAt: -1 });
