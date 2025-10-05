import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export type CompanyDocument = Company & Document;

@Schema({
  timestamps: true,
  collection: 'companies',
})
export class Company {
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
}

export const CompanySchema = SchemaFactory.createForClass(Company);

CompanySchema.index({ name: 1 });
