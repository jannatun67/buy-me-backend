import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, type HydratedDocument } from 'mongoose';
import { Category } from '../../categories/schemas/category.schema.js';
import { Store } from '../../stores/schemas/store.schema.js';

@Schema({ _id: false })
export class ProductOffer {
  @Prop({ type: Types.ObjectId, ref: Store.name, required: true })
  store!: Types.ObjectId;

  @Prop({ type: Number, required: true, min: 0 })
  price!: number;

  @Prop({ type: Number, required: true, min: 0, default: 0 })
  deliveryCharge!: number;

  @Prop({ type: Number, required: true, min: 0 })
  totalPrice!: number;

  @Prop({ type: String, required: true, trim: true })
  productUrl!: string;

  @Prop({ type: Boolean, default: true })
  inStock!: boolean;

  @Prop({ type: Date, default: () => new Date() })
  lastCheckedAt!: Date;
}

export const ProductOfferSchema = SchemaFactory.createForClass(ProductOffer);

@Schema({ _id: false })
export class PriceHistoryPoint {
  @Prop({ type: Number, required: true, min: 0 })
  price!: number;

  @Prop({ type: Date, required: true })
  date!: Date;
}

export const PriceHistoryPointSchema =
  SchemaFactory.createForClass(PriceHistoryPoint);

export type ProductDocument = HydratedDocument<Product>;

@Schema({ timestamps: true, versionKey: false })
export class Product {
  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ required: true, trim: true })
  fullTitle!: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true, index: true })
  slug!: string;

  @Prop({ required: true, trim: true, index: true })
  brand!: string;

  @Prop({ trim: true })
  modelNumber?: string;

  @Prop({ type: Object, default: () => ({}) })
  specifications!: Record<string, string>;

  @Prop({
    type: Types.ObjectId,
    ref: Category.name,
    required: true,
    index: true,
  })
  category!: Types.ObjectId;

  @Prop({ required: true, trim: true })
  image!: string;

  @Prop({ type: Boolean, default: true, index: true })
  inStock!: boolean;

  @Prop({ type: Boolean, default: false })
  isNewRelease!: boolean;

  @Prop({ type: Number, min: 0, default: 0, index: true })
  lowestPrice!: number;

  @Prop({ type: Number, min: 0, default: 0 })
  highestPrice!: number;

  @Prop({ type: Number, min: 0, default: 0 })
  savings!: number;

  @Prop({ type: Number, min: 0, default: 0 })
  storeCount!: number;

  @Prop({ type: [ProductOfferSchema], default: [] })
  offers!: ProductOffer[];

  @Prop({ type: [PriceHistoryPointSchema], default: [] })
  priceHistory!: PriceHistoryPoint[];
}

export const ProductSchema = SchemaFactory.createForClass(Product);

ProductSchema.index({
  title: 'text',
  fullTitle: 'text',
  brand: 'text',
  modelNumber: 'text',
});
