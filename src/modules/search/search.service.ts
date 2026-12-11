import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types, type Model, type SortOrder } from 'mongoose';
import {
  createPaginatedResponse,
  type PaginationMetaDto,
} from '../../shared/dto/paginated-response.dto.js';
import {
  Category,
  type CategoryDocument,
} from '../categories/schemas/category.schema.js';
import {
  Product,
  type ProductDocument,
} from '../products/schemas/product.schema.js';
import { Store, type StoreDocument } from '../stores/schemas/store.schema.js';
import {
  SearchFilterOption,
  SearchSortOption,
  type SearchQueryDto,
} from './dto/search-query.dto.js';

export interface SearchProductSummary {
  id: string;
  slug: string;
  brand: string;
  title: string;
  price: number;
  storeName: string;
  storeCount: number;
  image: string;
  inStock: boolean;
  isNew: boolean;
  category: string;
}

export interface SearchResponsePayload {
  query: string;
  totalResults: number;
  totalStores: number;
  products: SearchProductSummary[];
  meta: PaginationMetaDto;
}

interface PopulatedCategory {
  _id: Types.ObjectId;
  slug: string;
  name: string;
}

interface PopulatedStore {
  _id: Types.ObjectId;
  name: string;
}

@Injectable()
export class SearchService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    @InjectModel(Category.name)
    private readonly categoryModel: Model<CategoryDocument>,
    @InjectModel(Store.name)
    private readonly storeModel: Model<StoreDocument>,
  ) {}

  async search(queryDto: SearchQueryDto): Promise<SearchResponsePayload> {
    const {
      q,
      filter: filterOption,
      sort,
      category,
      brand,
      inStock,
      isNew,
      minPrice,
      maxPrice,
      page,
      limit,
    } = queryDto;
    const skip = (page - 1) * limit;

    const mongoFilter: Record<string, unknown> = {};
    const trimmedQuery = q?.trim() ?? '';

    if (trimmedQuery) {
      const regex = new RegExp(this.escapeRegex(trimmedQuery), 'i');
      mongoFilter.$or = [
        { title: regex },
        { fullTitle: regex },
        { brand: regex },
        { modelNumber: regex },
        { slug: regex },
      ];
    }

    if (category?.trim()) {
      const catTokens = category
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      const objectIds: Types.ObjectId[] = [];
      const slugTokens: string[] = [];

      for (const token of catTokens) {
        if (Types.ObjectId.isValid(token)) {
          objectIds.push(new Types.ObjectId(token));
        } else {
          slugTokens.push(token.toLowerCase());
        }
      }

      if (slugTokens.length > 0) {
        const catDocs = await this.categoryModel
          .find({ slug: { $in: slugTokens } })
          .select('_id')
          .lean()
          .exec();
        for (const catDoc of catDocs) {
          objectIds.push(catDoc._id);
        }
      }

      if (objectIds.length === 0) {
        const empty = createPaginatedResponse<SearchProductSummary>(
          [],
          0,
          page,
          limit,
        );
        return {
          query: trimmedQuery,
          totalResults: 0,
          totalStores: 0,
          products: [],
          meta: empty.meta,
        };
      }

      mongoFilter.category = { $in: objectIds };
    }

    if (brand?.trim()) {
      const brandTokens = brand
        .split(',')
        .map((b) => b.trim())
        .filter(Boolean);
      if (brandTokens.length === 1) {
        mongoFilter.brand = new RegExp(
          `^${this.escapeRegex(brandTokens[0])}$`,
          'i',
        );
      } else if (brandTokens.length > 1) {
        mongoFilter.brand = {
          $in: brandTokens.map(
            (b) => new RegExp(`^${this.escapeRegex(b)}$`, 'i'),
          ),
        };
      }
    }

    if (inStock === true || filterOption === SearchFilterOption.InStock) {
      mongoFilter.inStock = true;
    } else if (inStock === false) {
      mongoFilter.inStock = false;
    }

    if (isNew === true || filterOption === SearchFilterOption.New) {
      mongoFilter.isNewRelease = true;
    } else if (isNew === false) {
      mongoFilter.isNewRelease = false;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceRange: Record<string, number> = {};
      if (minPrice !== undefined) priceRange.$gte = minPrice;
      if (maxPrice !== undefined) priceRange.$lte = maxPrice;
      mongoFilter.lowestPrice = priceRange;
    }

    const effectiveSort =
      sort ??
      (filterOption === SearchFilterOption.LowestPrice
        ? SearchSortOption.LowestPrice
        : SearchSortOption.Newest);

    const sortMap: Record<SearchSortOption, Record<string, SortOrder>> = {
      [SearchSortOption.LowestPrice]: { lowestPrice: 1, createdAt: -1 },
      [SearchSortOption.HighestPrice]: { lowestPrice: -1, createdAt: -1 },
      [SearchSortOption.Popular]: { storeCount: -1, savings: -1 },
      [SearchSortOption.Newest]: { createdAt: -1 },
    };

    const [docs, total, activeStoresCount] = await Promise.all([
      this.productModel
        .find(mongoFilter)
        .populate('category', 'name slug')
        .populate('offers.store', 'name slug')
        .sort(sortMap[effectiveSort])
        .skip(skip)
        .limit(limit)
        .exec(),
      this.productModel.countDocuments(mongoFilter).exec(),
      this.storeModel.countDocuments({ isActive: true }).exec(),
    ]);

    const products: SearchProductSummary[] = docs.map((doc) => {
      const sortedOffers = [...doc.offers].sort(
        (a, b) => a.totalPrice - b.totalPrice,
      );
      const bestOffer = sortedOffers[0];
      const storeObj = bestOffer?.store as unknown as
        | PopulatedStore
        | undefined;
      const categoryObj = doc.category as unknown as
        | PopulatedCategory
        | undefined;

      return {
        id: doc._id.toString(),
        slug: doc.slug,
        brand: doc.brand,
        title: doc.fullTitle || doc.title,
        price: doc.lowestPrice,
        storeName: storeObj?.name ?? 'Buy Me',
        storeCount: doc.storeCount,
        image: doc.image,
        inStock: doc.inStock,
        isNew: doc.isNewRelease,
        category: categoryObj?.slug ?? '',
      };
    });

    const paginated = createPaginatedResponse(products, total, page, limit);

    return {
      query: trimmedQuery,
      totalResults: total,
      totalStores: activeStoresCount,
      products: paginated.items,
      meta: paginated.meta,
    };
  }

  private escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
