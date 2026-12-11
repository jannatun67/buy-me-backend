import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, type HydratedDocument } from 'mongoose';
import { Product } from '../../products/schemas/product.schema.js';
import { User } from '../../users/schemas/user.schema.js';

export type PriceTrackerDocument = HydratedDocument<PriceTracker>;

@Schema({ timestamps: true, versionKey: false })
export class PriceTracker {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  user!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Product.name, required: true })
  product!: Types.ObjectId;

  @Prop({ type: Number, required: true, min: 1 })
  targetPrice!: number;

  @Prop({ type: Boolean, default: true })
  isActive!: boolean;
}

export const PriceTrackerSchema = SchemaFactory.createForClass(PriceTracker);
PriceTrackerSchema.index({ user: 1, product: 1 }, { unique: true });
