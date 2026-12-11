import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type StoreDocument = HydratedDocument<Store>;

@Schema({ timestamps: true, versionKey: false })
export class Store {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true, index: true })
  slug!: string;

  @Prop({ trim: true })
  logoUrl?: string;

  @Prop({ required: true, trim: true })
  websiteUrl!: string;

  @Prop({ type: Number, min: 0, max: 5, default: 0 })
  rating!: number;

  @Prop({ type: Boolean, default: true })
  isActive!: boolean;
}

export const StoreSchema = SchemaFactory.createForClass(Store);
