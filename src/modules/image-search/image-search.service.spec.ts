import type { Model } from 'mongoose';
import { describe, expect, it } from 'vitest';
import type { ProductDocument } from '../products/schemas/product.schema.js';
import { ImageSearchService } from './image-search.service.js';

describe('ImageSearchService.analyze', () => {
  it('returns the stub response shape pending vision-model integration', async () => {
    const service = new ImageSearchService(
      {} as unknown as Model<ProductDocument>,
    );

    await expect(
      service.analyze('iphone.jpg', 'iPhone 15 Pro Max'),
    ).resolves.toEqual({
      detectedProduct: null,
      confidence: 0,
      matchedProducts: [],
    });
  });
});
