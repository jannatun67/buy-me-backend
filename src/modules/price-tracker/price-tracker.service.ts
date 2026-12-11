import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types, type Model } from 'mongoose';
import { NotificationsService } from '../notifications/notifications.service.js';
import { NotificationType } from '../notifications/schemas/notification.schema.js';
import {
  Product,
  type ProductDocument,
} from '../products/schemas/product.schema.js';
import type { CreatePriceTrackerDto } from './dto/create-price-tracker.dto.js';
import type { UpdateTargetPriceDto } from './dto/update-target-price.dto.js';
import {
  PriceTracker,
  type PriceTrackerDocument,
} from './schemas/price-tracker.schema.js';

export type TrackingStatus = 'target_reached' | 'tracking_active';

export interface TrackedProductResponseItem {
  id: string;
  trackerId: string;
  slug: string;
  title: string;
  image: string;
  status: TrackingStatus;
  currentPrice: number;
  lowestPrice: number;
  highestPrice: number;
  targetPrice: number;
  priceHistory: { date: string; price: number }[];
}

@Injectable()
export class PriceTrackerService {
  constructor(
    @InjectModel(PriceTracker.name)
    private readonly trackerModel: Model<PriceTrackerDocument>,
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    private readonly notificationsService: NotificationsService,
  ) {}

  async findAllForUser(userId: string): Promise<TrackedProductResponseItem[]> {
    const entries = await this.trackerModel
      .find({ user: new Types.ObjectId(userId), isActive: true })
      .sort({ createdAt: -1 })
      .populate('product')
      .exec();

    const result: TrackedProductResponseItem[] = [];
    for (const entry of entries) {
      const product = entry.product as unknown as ProductDocument | null;
      if (!product || !product._id) {
        continue;
      }
      result.push(this.mapTrackerItem(entry._id.toString(), product, entry.targetPrice));
    }

    return result;
  }

  async trackOrUpdate(
    userId: string,
    dto: CreatePriceTrackerDto,
  ): Promise<TrackedProductResponseItem> {
    const product = await this.productModel.findById(dto.productId).exec();
    if (!product) {
      throw new NotFoundException(
        `Product with id "${dto.productId}" not found`,
      );
    }

    const tracker = await this.trackerModel
      .findOneAndUpdate(
        {
          user: new Types.ObjectId(userId),
          product: new Types.ObjectId(dto.productId),
        },
        { targetPrice: dto.targetPrice, isActive: true },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      )
      .exec();

    await this.maybeNotifyTargetReached(userId, product, dto.targetPrice);
    return this.mapTrackerItem(tracker._id.toString(), product, tracker.targetPrice);
  }

  async updateTargetPrice(
    userId: string,
    productId: string,
    dto: UpdateTargetPriceDto,
  ): Promise<TrackedProductResponseItem> {
    const product = await this.productModel.findById(productId).exec();
    if (!product) {
      throw new NotFoundException(`Product with id "${productId}" not found`);
    }

    const tracker = await this.trackerModel
      .findOneAndUpdate(
        {
          user: new Types.ObjectId(userId),
          product: new Types.ObjectId(productId),
        },
        { targetPrice: dto.targetPrice, isActive: true },
        { new: true },
      )
      .exec();

    if (!tracker) {
      throw new NotFoundException(
        `Price tracker for product "${productId}" not found`,
      );
    }

    await this.maybeNotifyTargetReached(userId, product, dto.targetPrice);
    return this.mapTrackerItem(tracker._id.toString(), product, tracker.targetPrice);
  }

  async remove(
    userId: string,
    productId: string,
  ): Promise<{ deleted: true; productId: string }> {
    const deleted = await this.trackerModel
      .findOneAndDelete({
        user: new Types.ObjectId(userId),
        product: new Types.ObjectId(productId),
      })
      .exec();

    if (!deleted) {
      throw new NotFoundException(
        `Price tracker for product "${productId}" not found`,
      );
    }

    return { deleted: true, productId };
  }

  private async maybeNotifyTargetReached(
    userId: string,
    product: ProductDocument,
    targetPrice: number,
  ): Promise<void> {
    if (product.lowestPrice > 0 && product.lowestPrice <= targetPrice) {
      await this.notificationsService.createForUser(userId, {
        productId: product._id.toString(),
        productSlug: product.slug,
        type: NotificationType.TargetReached,
        title: 'Target Price Reached',
        description: `${product.title} is currently ৳${product.lowestPrice.toLocaleString('en-IN')}, meeting your target of ৳${targetPrice.toLocaleString('en-IN')}.`,
      });
    }
  }

  private mapTrackerItem(
    trackerId: string,
    product: ProductDocument,
    targetPrice: number,
  ): TrackedProductResponseItem {
    const historyPrices = (product.priceHistory ?? []).map((p) => p.price);
    const lowest =
      historyPrices.length > 0
        ? Math.min(product.lowestPrice, ...historyPrices)
        : product.lowestPrice;
    const highest =
      historyPrices.length > 0
        ? Math.max(product.highestPrice, ...historyPrices)
        : product.highestPrice;

    return {
      id: product._id.toString(),
      trackerId,
      slug: product.slug,
      title: product.fullTitle || product.title,
      image: product.image,
      status:
        product.lowestPrice > 0 && product.lowestPrice <= targetPrice
          ? 'target_reached'
          : 'tracking_active',
      currentPrice: product.lowestPrice,
      lowestPrice: lowest,
      highestPrice: highest,
      targetPrice,
      priceHistory: (product.priceHistory ?? []).map((point) => ({
        date: new Date(point.date).toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
        }),
        price: point.price,
      })),
    };
  }
}
