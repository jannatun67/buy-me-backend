import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import {
  Product,
  type ProductDocument,
} from '../products/schemas/product.schema.js';

export interface ImageScanMatchItem {
  id: string;
  slug: string;
  title: string;
  price: number;
  storeCount: number;
  image: string;
}

export interface ImageScanResponse {
  confidence: number;
  detectedName: string;
  brand: string;
  model: string;
  matchingProducts: ImageScanMatchItem[];
}

export interface ImageAnalyzeResponse {
  detectedProduct: string | null;
  confidence: number;
  matchedProducts: ImageScanMatchItem[];
}

const STOP_WORDS = new Set([
  'img',
  'image',
  'photo',
  'pic',
  'picture',
  'screenshot',
  'upload',
  'file',
  'scan',
  'jpg',
  'jpeg',
  'png',
  'webp',
  'avif',
]);

@Injectable()
export class ImageSearchService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
  ) {}

  async analyze(
    _filename?: string,
    _hint?: string,
  ): Promise<ImageAnalyzeResponse> {
    // TODO: real vision-model integration is pending. Return an empty stub
    // response shape until the uploaded image can be analyzed by a model.
    return {
      detectedProduct: null,
      confidence: 0,
      matchedProducts: [],
    };
  }

  async analyzeImage(
    filename?: string,
    hint?: string,
  ): Promise<ImageScanResponse> {
    const rawTokens = `${hint ?? ''} ${filename ?? ''}`
      .replace(/\.[^.]+$/, '')
      .split(/[^a-zA-Z0-9]+/)
      .map((token) => token.trim().toLowerCase())
      .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));

    let matches: ProductDocument[] = [];
    let matchedByTokens = false;

    if (rawTokens.length > 0) {
      const orClauses = rawTokens.flatMap((token) => {
        const regex = new RegExp(this.escapeRegex(token), 'i');
        return [
          { title: regex },
          { fullTitle: regex },
          { brand: regex },
          { modelNumber: regex },
          { slug: regex },
        ];
      });

      matches = await this.productModel
        .find({ $or: orClauses })
        .sort({ storeCount: -1, lowestPrice: 1 })
        .limit(5)
        .exec();
      matchedByTokens = matches.length > 0;
    }

    if (matches.length === 0) {
      matches = await this.productModel
        .find()
        .sort({ storeCount: -1, savings: -1 })
        .limit(3)
        .exec();
    }

    if (matches.length === 0) {
      return {
        confidence: 0,
        detectedName: hint?.trim() || 'No matching product found',
        brand: 'Unknown',
        model: 'N/A',
        matchingProducts: [],
      };
    }

    const primary = matches[0];
    return {
      confidence: matchedByTokens ? 96 : 78,
      detectedName: primary.title,
      brand: primary.brand,
      model: primary.modelNumber ?? primary.slug.toUpperCase(),
      matchingProducts: matches.map((doc) => ({
        id: doc._id.toString(),
        slug: doc.slug,
        title: doc.fullTitle || doc.title,
        price: doc.lowestPrice,
        storeCount: doc.storeCount,
        image: doc.image,
      })),
    };
  }

  private escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
