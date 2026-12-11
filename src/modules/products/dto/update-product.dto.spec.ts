import { plainToInstance } from 'class-transformer';
import { describe, expect, it } from 'vitest';
import { UpdateProductDto } from './update-product.dto.js';

describe('UpdateProductDto', () => {
  it('leaves omitted fields undefined during partial updates', () => {
    const dto = plainToInstance(UpdateProductDto, {
      title: 'iPhone 15 Pro Max Updated',
    });

    expect(dto.title).toBe('iPhone 15 Pro Max Updated');
    expect(dto.isNewRelease).toBeUndefined();
    expect(dto.offers).toBeUndefined();
    expect(dto.priceHistory).toBeUndefined();
  });
});
