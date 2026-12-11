import { describe, expect, it, vi } from 'vitest';
import { DealsService } from './deals.service.js';
import { DealFilterTab } from './dto/query-deals.dto.js';

describe('DealsService', () => {
  it('ranks deals by percentage drop for biggest_drops and lowest price for cheapest', async () => {
    const mockProducts = [
      {
        _id: { toString: () => 'p1' },
        slug: 'laptop-a',
        title: 'Laptop A',
        fullTitle: 'Laptop A Pro',
        lowestPrice: 90000,
        highestPrice: 100000,
        savings: 10000,
        storeCount: 3,
        image: '/images/laptop.svg',
        offers: [
          {
            store: { name: 'Star Tech', websiteUrl: 'https://startech.com.bd' },
            totalPrice: 90000,
            productUrl: 'https://startech.com.bd/laptop-a',
          },
        ],
      },
      {
        _id: { toString: () => 'p2' },
        slug: 'headphones-b',
        title: 'Headphones B',
        fullTitle: 'Headphones B ANC',
        lowestPrice: 30000,
        highestPrice: 40000,
        savings: 10000,
        storeCount: 5,
        image: '/images/headphones.svg',
        offers: [
          {
            store: { name: 'Pickaboo', websiteUrl: 'https://pickaboo.com' },
            totalPrice: 30000,
            productUrl: 'https://pickaboo.com/headphones-b',
          },
        ],
      },
    ];

    const execMock = vi.fn().mockResolvedValue(mockProducts);
    const populateMock = vi.fn().mockReturnValue({ exec: execMock });
    const findMock = vi.fn().mockReturnValue({ populate: populateMock });

    const service = new DealsService({ find: findMock } as never);

    const dropsResult = await service.findDeals({
      tab: DealFilterTab.BiggestDrops,
      page: 1,
      limit: 10,
    });
    expect(dropsResult.items[0].slug).toBe('headphones-b');
    expect(dropsResult.items[0].badgeText).toBe('25% Verified Drop');

    const cheapestResult = await service.findDeals({
      tab: DealFilterTab.Cheapest,
      page: 1,
      limit: 10,
    });
    expect(cheapestResult.items[0].currentPrice).toBe(30000);
  });
});
