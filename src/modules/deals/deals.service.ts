import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import {
  createPaginatedResponse,
  type PaginatedResponseDto,
} from '../../shared/dto/paginated-response.dto.js';
import {
  Product,
  type ProductDocument,
} from '../products/schemas/product.schema.js';
import { DealFilterTab, type QueryDealsDto } from './dto/query-deals.dto.js';

export interface DealItemResponse {
  id: string;
  slug: string;
  title: string;
  badgeText: string;
  storeName: string;
  currentPrice: number;
  originalPrice: number;
  storeCount: number;
  image: string;
  storeUrl: string;
  category: DealFilterTab;
}

interface PopulatedStore {
  name: string;
  websiteUrl: string;
}

@Injectable()
export class DealsService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
  ) {}

  async findDeals(
    query: QueryDealsDto,
  ): Promise<PaginatedResponseDto<DealItemResponse>> {
    const { tab, page, limit } = query;
    const filter: Record<string, unknown> = { 'offers.0': { $exists: true } };

    if (tab === DealFilterTab.Cheapest) {
      filter.inStock = true;
    }

    const docs = await this.productModel
      .find(filter)
      .populate('offers.store', 'name websiteUrl')
      .exec();

    const sorted = [...docs].sort((a, b) => {
      if (tab === DealFilterTab.BiggestDrops) {
        const dropA =
          a.highestPrice > 0
            ? (a.highestPrice - a.lowestPrice) / a.highestPrice
            : 0;
        const dropB =
          b.highestPrice > 0
            ? (b.highestPrice - b.lowestPrice) / b.highestPrice
            : 0;
        return dropB - dropA;
      }
      if (tab === DealFilterTab.Cheapest) {
        return a.lowestPrice - b.lowestPrice;
      }
      if (tab === DealFilterTab.Trending) {
        if (b.storeCount !== a.storeCount) {
          return b.storeCount - a.storeCount;
        }
        return b.savings - a.savings;
      }
      // todays_best
      if (b.savings !== a.savings) {
        return b.savings - a.savings;
      }
      return a.lowestPrice - b.lowestPrice;
    });

    const total = sorted.length;
    const skip = (page - 1) * limit;
    const pagedDocs = sorted.slice(skip, skip + limit);

    const items: DealItemResponse[] = pagedDocs.map((doc) => {
      const sortedOffers = [...doc.offers].sort(
        (a, b) => a.totalPrice - b.totalPrice,
      );
      const bestOffer = sortedOffers[0];
      const storeObj = bestOffer?.store as unknown as
        | PopulatedStore
        | undefined;

      const discountPct =
        doc.highestPrice > doc.lowestPrice && doc.highestPrice > 0
          ? Math.round(
              ((doc.highestPrice - doc.lowestPrice) / doc.highestPrice) * 100,
            )
          : 0;

      let badgeText = 'Best Price';
      if (discountPct > 0) {
        badgeText = `${discountPct}% Verified Drop`;
      } else if (tab === DealFilterTab.Cheapest) {
        badgeText = 'Lowest in 90d';
      }

      return {
        id: doc._id.toString(),
        slug: doc.slug,
        title: doc.fullTitle || doc.title,
        badgeText,
        storeName: storeObj?.name ?? 'Buy Me',
        currentPrice: doc.lowestPrice,
        originalPrice:
          doc.highestPrice > doc.lowestPrice
            ? doc.highestPrice
            : doc.lowestPrice,
        storeCount: doc.storeCount,
        image: doc.image,
        storeUrl: bestOffer?.productUrl ?? storeObj?.websiteUrl ?? '#',
        category: tab,
      };
    });

    return createPaginatedResponse(items, total, page, limit);
  }
}
