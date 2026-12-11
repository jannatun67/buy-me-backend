import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, type HydratedDocument } from 'mongoose';
import { Product } from '../../products/schemas/product.schema.js';
import { User } from '../../users/schemas/user.schema.js';

export type WishlistDocument = HydratedDocument<Wishlist>;

@Schema({ timestamps: true, versionKey: false })
export class Wishlist {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  user!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Product.name, required: true })
  product!: Types.ObjectId;
}

export const WishlistSchema = SchemaFactory.createForClass(Wishlist);
WishlistSchema.index({ user: 1, product: 1 }, { unique: true });
