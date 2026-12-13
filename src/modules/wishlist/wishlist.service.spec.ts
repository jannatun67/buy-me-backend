import type { Model } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';
import type { ProductDocument } from '../products/schemas/product.schema.js';
import { WishlistService } from './wishlist.service.js';
import type { WishlistDocument } from './schemas/wishlist.schema.js';

const USER_ID = '6754a1f0b5c8a2f1d0e8a401';
const PRODUCT_1 = '6754a1f0b5c8a2f1d0e8a301';
const PRODUCT_2 = '6754a1f0b5c8a2f1d0e8a302';
const UNKNOWN_PRODUCT = '6754a1f0b5c8a2f1d0e8a399';

describe('WishlistService.sync', () => {
  it('deduplicates guest ids, drops unknown products and upserts the rest', async () => {
    const execFindProducts = vi
      .fn()
      .mockResolvedValue([{ _id: PRODUCT_1 }, { _id: PRODUCT_2 }]);
    const productModel = {
      find: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          lean: vi.fn().mockReturnValue({ exec: execFindProducts }),
        }),
      }),
    } as unknown as Model<ProductDocument>;

    const bulkWrite = vi.fn().mockResolvedValue({});
    const wishlistModel = {
      bulkWrite,
      find: vi.fn().mockReturnValue({
        sort: vi.fn().mockReturnValue({
          populate: vi.fn().mockReturnValue({
            exec: vi.fn().mockResolvedValue([]),
          }),
        }),
      }),
    } as unknown as Model<WishlistDocument>;

    const service = new WishlistService(wishlistModel, productModel);

    const result = await service.sync(USER_ID, [
      PRODUCT_1,
      PRODUCT_1,
      PRODUCT_2,
      UNKNOWN_PRODUCT,
    ]);

    expect(bulkWrite).toHaveBeenCalledTimes(1);
    const operations = bulkWrite.mock.calls[0][0] as Array<{
      updateOne: { filter: { product: { toString: () => string } } };
    }>;
    expect(operations).toHaveLength(2);
    expect(
      operations.map((op) => op.updateOne.filter.product.toString()),
    ).toEqual([PRODUCT_1, PRODUCT_2]);
    expect(result).toEqual({ items: [], savedIds: [] });
  });

  it('skips the merge when the guest list is empty', async () => {
    const bulkWrite = vi.fn().mockResolvedValue({});
    const wishlistModel = {
      bulkWrite,
      find: vi.fn().mockReturnValue({
        sort: vi.fn().mockReturnValue({
          populate: vi.fn().mockReturnValue({
            exec: vi.fn().mockResolvedValue([]),
          }),
        }),
      }),
    } as unknown as Model<WishlistDocument>;
    const productModel = {
      find: vi.fn(),
    } as unknown as Model<ProductDocument>;

    const service = new WishlistService(wishlistModel, productModel);

    await expect(service.sync(USER_ID, [])).resolves.toEqual({
      items: [],
      savedIds: [],
    });
    expect(bulkWrite).not.toHaveBeenCalled();
  });
});
