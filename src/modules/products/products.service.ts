import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types, type Model, type SortOrder } from 'mongoose';
import {
  createPaginatedResponse,
  type PaginatedResponseDto,
} from '../../shared/dto/paginated-response.dto.js';
import {
  Category,
  type CategoryDocument,
} from '../categories/schemas/category.schema.js';
import { Store, type StoreDocument } from '../stores/schemas/store.schema.js';
import type { AddOfferDto } from './dto/add-offer.dto.js';
import type { CreateProductDto } from './dto/create-product.dto.js';
import {
  ProductSortOption,
  type QueryProductsDto,
} from './dto/query-products.dto.js';
import type { UpdateProductDto } from './dto/update-product.dto.js';
import {
  Product,
  type PriceHistoryPoint,
  type ProductDocument,
  type ProductOffer,
} from './schemas/product.schema.js';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    @InjectModel(Category.name)
    private readonly categoryModel: Model<CategoryDocument>,
    @InjectModel(Store.name)
    private readonly storeModel: Model<StoreDocument>,
  ) {}

  async create(dto: CreateProductDto): Promise<ProductDocument> {
    const existing = await this.productModel
      .findOne({ slug: dto.slug })
      .lean()
      .exec();
    if (existing) {
      throw new ConflictException(
        `Product with slug "${dto.slug}" already exists`,
      );
    }

    await this.assertCategoryExists(dto.category);
    const normalizedOffers = await this.normalizeOffers(dto.offers ?? []);
    const metrics = this.computeOfferMetrics(normalizedOffers);

    const priceHistory: PriceHistoryPoint[] =
      dto.priceHistory && dto.priceHistory.length > 0
        ? dto.priceHistory.map((point) => ({
            price: point.price,
            date: new Date(point.date),
          }))
        : metrics.lowestPrice > 0
          ? [{ price: metrics.lowestPrice, date: new Date() }]
          : [];

    const created = new this.productModel({
      title: dto.title,
      fullTitle: dto.fullTitle,
      slug: dto.slug,
      brand: dto.brand,
      modelNumber: dto.modelNumber,
      specifications: dto.specifications ?? {},
      category: new Types.ObjectId(dto.category),
      image: dto.image,
      isNewRelease: dto.isNewRelease ?? false,
      offers: normalizedOffers,
      priceHistory,
      ...metrics,
    });

    const saved = await created.save();
    await this.syncCategoryItemCount(dto.category);
    return await this.findById(saved._id.toString());
  }

  async findAll(
    query: QueryProductsDto,
  ): Promise<PaginatedResponseDto<ProductDocument>> {
    const {
      page,
      limit,
      q,
      category,
      categorySlug,
      brand,
      inStock,
      isNewRelease,
      minPrice,
      maxPrice,
      sort,
    } = query;
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    if (q?.trim()) {
      const regex = new RegExp(this.escapeRegex(q.trim()), 'i');
      filter.$or = [
        { title: regex },
        { fullTitle: regex },
        { brand: regex },
        { modelNumber: regex },
      ];
    }
    if (category) {
      filter.category = new Types.ObjectId(category);
    } else if (categorySlug?.trim()) {
      const cat = await this.categoryModel
        .findOne({ slug: categorySlug.trim().toLowerCase() })
        .select('_id')
        .lean()
        .exec();
      if (!cat) {
        return createPaginatedResponse([], 0, page, limit);
      }
      filter.category = cat._id;
    }
    if (brand) {
      filter.brand = new RegExp(`^${this.escapeRegex(brand)}$`, 'i');
    }
    if (typeof inStock === 'boolean') {
      filter.inStock = inStock;
    }
    if (typeof isNewRelease === 'boolean') {
      filter.isNewRelease = isNewRelease;
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceFilter: Record<string, number> = {};
      if (minPrice !== undefined) priceFilter.$gte = minPrice;
      if (maxPrice !== undefined) priceFilter.$lte = maxPrice;
      filter.lowestPrice = priceFilter;
    }

    const sortMap: Record<ProductSortOption, Record<string, SortOrder>> = {
      [ProductSortOption.LowestPrice]: { lowestPrice: 1 },
      [ProductSortOption.HighestPrice]: { lowestPrice: -1 },
      [ProductSortOption.BiggestSavings]: { savings: -1 },
      [ProductSortOption.Newest]: { createdAt: -1 },
    };

    const [items, total] = await Promise.all([
      this.productModel
        .find(filter)
        .populate('category', 'name slug iconKey')
        .populate('offers.store', 'name slug logoUrl websiteUrl rating isActive')
        .sort(sortMap[sort])
        .skip(skip)
        .limit(limit)
        .exec(),
      this.productModel.countDocuments(filter).exec(),
    ]);

    return createPaginatedResponse(items, total, page, limit);
  }

  async findById(id: string): Promise<ProductDocument> {
    const product = await this.productModel
      .findById(id)
      .populate('category', 'name slug iconKey')
      .populate('offers.store', 'name slug logoUrl websiteUrl rating isActive')
      .exec();

    if (!product) {
      throw new NotFoundException(`Product with id "${id}" not found`);
    }

    return product;
  }

  async findBySlug(slug: string): Promise<ProductDocument> {
    const product = await this.productModel
      .findOne({ slug: slug.toLowerCase() })
      .populate('category', 'name slug iconKey')
      .populate('offers.store', 'name slug logoUrl websiteUrl rating isActive')
      .exec();

    if (!product) {
      throw new NotFoundException(`Product with slug "${slug}" not found`);
    }

    return product;
  }

  async update(id: string, dto: UpdateProductDto): Promise<ProductDocument> {
    const existing = await this.productModel.findById(id).exec();
    if (!existing) {
      throw new NotFoundException(`Product with id "${id}" not found`);
    }

    const previousCategoryId = existing.category.toString();
    if (dto.category) {
      await this.assertCategoryExists(dto.category);
      existing.category = new Types.ObjectId(dto.category);
    }

    if (dto.title !== undefined) existing.title = dto.title;
    if (dto.fullTitle !== undefined) existing.fullTitle = dto.fullTitle;
    if (dto.slug !== undefined) existing.slug = dto.slug;
    if (dto.brand !== undefined) existing.brand = dto.brand;
    if (dto.modelNumber !== undefined) existing.modelNumber = dto.modelNumber;
    if (dto.specifications !== undefined)
      existing.specifications = dto.specifications;
    if (dto.image !== undefined) existing.image = dto.image;
    if (dto.isNewRelease !== undefined) existing.isNewRelease = dto.isNewRelease;

    if (dto.offers !== undefined) {
      const normalizedOffers = await this.normalizeOffers(dto.offers);
      existing.offers = normalizedOffers;
      Object.assign(existing, this.computeOfferMetrics(normalizedOffers));
    }

    if (dto.priceHistory !== undefined) {
      existing.priceHistory = dto.priceHistory.map((point) => ({
        price: point.price,
        date: new Date(point.date),
      }));
    }

    await existing.save();
    if (dto.category && dto.category !== previousCategoryId) {
      await Promise.all([
        this.syncCategoryItemCount(previousCategoryId),
        this.syncCategoryItemCount(dto.category),
      ]);
    }
    return await this.findById(id);
  }

  async addOrUpdateOffer(
    productId: string,
    dto: AddOfferDto,
  ): Promise<ProductDocument> {
    const product = await this.productModel.findById(productId).exec();
    if (!product) {
      throw new NotFoundException(`Product with id "${productId}" not found`);
    }

    const [normalizedOffer] = await this.normalizeOffers([dto]);
    const existingIdx = product.offers.findIndex(
      (offer) => offer.store.toString() === dto.store,
    );

    if (existingIdx >= 0) {
      product.offers[existingIdx] = normalizedOffer;
    } else {
      product.offers.push(normalizedOffer);
    }

    const previousLowest = product.lowestPrice;
    const metrics = this.computeOfferMetrics(product.offers);
    Object.assign(product, metrics);

    if (metrics.lowestPrice > 0 && metrics.lowestPrice !== previousLowest) {
      product.priceHistory.push({
        price: metrics.lowestPrice,
        date: new Date(),
      });
    }

    await product.save();
    return await this.findById(productId);
  }

  async remove(id: string): Promise<{ deleted: true; id: string }> {
    const deleted = await this.productModel.findByIdAndDelete(id).exec();
    if (!deleted) {
      throw new NotFoundException(`Product with id "${id}" not found`);
    }

    await this.syncCategoryItemCount(deleted.category.toString());
    return { deleted: true, id };
  }

  private async syncCategoryItemCount(categoryId: string): Promise<void> {
    const count = await this.productModel
      .countDocuments({ category: new Types.ObjectId(categoryId) })
      .exec();
    await this.categoryModel
      .findByIdAndUpdate(categoryId, { itemCount: count })
      .exec();
  }

  private async assertCategoryExists(categoryId: string): Promise<void> {
    const exists = await this.categoryModel.exists({ _id: categoryId });
    if (!exists) {
      throw new BadRequestException(
        `Referenced category "${categoryId}" does not exist`,
      );
    }
  }

  private async normalizeOffers(offers: AddOfferDto[]): Promise<ProductOffer[]> {
    if (offers.length === 0) {
      return [];
    }

    const storeIds = [...new Set(offers.map((offer) => offer.store))];
    const foundCount = await this.storeModel
      .countDocuments({ _id: { $in: storeIds } })
      .exec();

    if (foundCount !== storeIds.length) {
      throw new BadRequestException(
        'One or more referenced store IDs in offers do not exist',
      );
    }

    return offers.map((offer) => {
      const deliveryCharge = offer.deliveryCharge ?? 0;
      const totalPrice = offer.totalPrice ?? offer.price + deliveryCharge;

      return {
        store: new Types.ObjectId(offer.store),
        price: offer.price,
        deliveryCharge,
        totalPrice,
        productUrl: offer.productUrl,
        inStock: offer.inStock ?? true,
        lastCheckedAt: offer.lastCheckedAt
          ? new Date(offer.lastCheckedAt)
          : new Date(),
      };
    });
  }

  private computeOfferMetrics(offers: ProductOffer[]): {
    lowestPrice: number;
    highestPrice: number;
    savings: number;
    storeCount: number;
    inStock: boolean;
  } {
    if (offers.length === 0) {
      return {
        lowestPrice: 0,
        highestPrice: 0,
        savings: 0,
        storeCount: 0,
        inStock: false,
      };
    }

    const totals = offers.map((offer) => offer.totalPrice);
    const lowestPrice = Math.min(...totals);
    const highestPrice = Math.max(...totals);

    return {
      lowestPrice,
      highestPrice,
      savings: Math.max(0, highestPrice - lowestPrice),
      storeCount: offers.length,
      inStock: offers.some((offer) => offer.inStock),
    };
  }

  private escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
