import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import {
  createPaginatedResponse,
  type PaginatedResponseDto,
} from '../../shared/dto/paginated-response.dto.js';
import type { PaginationQueryDto } from '../../shared/dto/pagination-query.dto.js';
import type { CreateStoreDto } from './dto/create-store.dto.js';
import type { UpdateStoreDto } from './dto/update-store.dto.js';
import { Store, type StoreDocument } from './schemas/store.schema.js';

@Injectable()
export class StoresService {
  constructor(
    @InjectModel(Store.name) private readonly storeModel: Model<StoreDocument>,
  ) {}

  async create(dto: CreateStoreDto): Promise<StoreDocument> {
    const existing = await this.storeModel.findOne({ slug: dto.slug }).lean().exec();
    if (existing) {
      throw new ConflictException(`Store with slug "${dto.slug}" already exists`);
    }

    const created = new this.storeModel(dto);
    return await created.save();
  }

  async findAll(
    query: PaginationQueryDto,
  ): Promise<PaginatedResponseDto<StoreDocument>> {
    const { page, limit } = query;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.storeModel.find().sort({ name: 1 }).skip(skip).limit(limit).exec(),
      this.storeModel.countDocuments().exec(),
    ]);

    return createPaginatedResponse(items, total, page, limit);
  }

  async findById(id: string): Promise<StoreDocument> {
    const store = await this.storeModel.findById(id).exec();
    if (!store) {
      throw new NotFoundException(`Store with id "${id}" not found`);
    }
    return store;
  }

  async findBySlug(slug: string): Promise<StoreDocument> {
    const store = await this.storeModel
      .findOne({ slug: slug.toLowerCase() })
      .exec();
    if (!store) {
      throw new NotFoundException(`Store with slug "${slug}" not found`);
    }
    return store;
  }

  async update(id: string, dto: UpdateStoreDto): Promise<StoreDocument> {
    const updated = await this.storeModel
      .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
      .exec();

    if (!updated) {
      throw new NotFoundException(`Store with id "${id}" not found`);
    }

    return updated;
  }

  async remove(id: string): Promise<{ deleted: true; id: string }> {
    const deleted = await this.storeModel.findByIdAndDelete(id).exec();
    if (!deleted) {
      throw new NotFoundException(`Store with id "${id}" not found`);
    }

    return { deleted: true, id };
  }
}
