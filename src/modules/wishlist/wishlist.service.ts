import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types, type Model } from 'mongoose';
import {
  Product,
  type ProductDocument,
} from '../products/schemas/product.schema.js';
import { Wishlist, type WishlistDocument } from './schemas/wishlist.schema.js';

export interface SavedProductResponseItem {
  id: string;
  slug: string;
  title: string;
  priceDropAmount: number;
  currentPrice: number;
  cheapestStore: string;
  offerCount: number;
  image: string;
}

export interface WishlistResponse {
  items: SavedProductResponseItem[];
  savedIds: string[];
}

export interface ToggleWishlistResponse {
  saved: boolean;
  productId: string;
  savedIds: string[];
}

interface PopulatedStore {
  name: string;
}

@Injectable()
export class WishlistService {
  constructor(
    @InjectModel(Wishlist.name)
    private readonly wishlistModel: Model<WishlistDocument>,
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
  ) {}

  async findAllForUser(userId: string): Promise<WishlistResponse> {
    const entries = await this.wishlistModel
      .find({ user: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .populate({
        path: 'product',
        populate: { path: 'offers.store', select: 'name' },
      })
      .exec();

    const items: SavedProductResponseItem[] = [];
    const savedIds: string[] = [];

    for (const entry of entries) {
      const product = entry.product as unknown as ProductDocument | null;
      if (!product || !product._id) {
        continue;
      }

      const id = product._id.toString();
      savedIds.push(id);

      const sortedOffers = [...(product.offers ?? [])].sort(
        (a, b) => a.totalPrice - b.totalPrice,
      );
      const bestOffer = sortedOffers[0];
      const storeObj = bestOffer?.store as unknown as
        PopulatedStore | undefined;

      items.push({
        id,
        slug: product.slug,
        title: product.fullTitle || product.title,
        priceDropAmount: product.savings ?? 0,
        currentPrice: product.lowestPrice,
        cheapestStore: storeObj?.name ?? 'Buy Me',
        offerCount: product.storeCount,
        image: product.image,
      });
    }

    return { items, savedIds };
  }

  async toggle(
    userId: string,
    productId: string,
  ): Promise<ToggleWishlistResponse> {
    const exists = await this.productModel.exists({ _id: productId });
    if (!exists) {
      throw new NotFoundException(`Product with id "${productId}" not found`);
    }

    const userObjectId = new Types.ObjectId(userId);
    const productObjectId = new Types.ObjectId(productId);

    const existing = await this.wishlistModel
      .findOne({ user: userObjectId, product: productObjectId })
      .exec();

    let saved: boolean;
    if (existing) {
      await existing.deleteOne();
      saved = false;
    } else {
      await this.wishlistModel.create({
        user: userObjectId,
        product: productObjectId,
      });
      saved = true;
    }

    const all = await this.wishlistModel
      .find({ user: userObjectId })
      .select('product')
      .lean()
      .exec();

    return {
      saved,
      productId,
      savedIds: all.map((entry) => entry.product.toString()),
    };
  }

  async sync(
    userId: string,
    guestProductIds: string[],
  ): Promise<WishlistResponse> {
    const uniqueIds = [...new Set(guestProductIds)];

    if (uniqueIds.length > 0) {
      const existingProducts = await this.productModel
        .find({ _id: { $in: uniqueIds } })
        .select('_id')
        .lean()
        .exec();
      const validIds = new Set(
        existingProducts.map((product) => product._id.toString()),
      );

      const userObjectId = new Types.ObjectId(userId);
      const operations = uniqueIds
        .filter((id) => validIds.has(id))
        .map((id) => ({
          updateOne: {
            filter: {
              user: userObjectId,
              product: new Types.ObjectId(id),
            },
            update: {
              $setOnInsert: {
                user: userObjectId,
                product: new Types.ObjectId(id),
              },
            },
            upsert: true,
          },
        }));

      if (operations.length > 0) {
        await this.wishlistModel.bulkWrite(operations);
      }
    }

    return await this.findAllForUser(userId);
  }

  async remove(
    userId: string,
    productId: string,
  ): Promise<{ removed: true; productId: string }> {
    await this.wishlistModel
      .deleteOne({
        user: new Types.ObjectId(userId),
        product: new Types.ObjectId(productId),
      })
      .exec();

    return { removed: true, productId };
  }
}
