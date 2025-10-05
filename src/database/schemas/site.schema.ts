import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export enum DriverName {
  TRUSTPILOT = 'trustpilot',
  SITEJABBER = 'sitejabber',
}

export type SiteDocument = Site & Document;

@Schema({
  timestamps: true,
  collection: 'sites',
})
export class Site {
  createdAt: Date;
  updatedAt: Date;

  @Prop({
    type: String,
    default: uuidv4,
    unique: true,
  })
  uuid: string;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String, required: true })
  baseUrl: string;

  @Prop({ type: String, required: true })
  reviewUrlTemplate: string;

  @Prop({
    type: String,
    enum: Object.values(DriverName),
    required: true,
  })
  driverName: DriverName;
}

export const SiteSchema = SchemaFactory.createForClass(Site);

SiteSchema.index({ name: 1 });
