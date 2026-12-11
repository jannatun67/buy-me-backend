import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import type { Model } from 'mongoose';
import { AppModule } from '../app.module.js';
import {
  Category,
  type CategoryDocument,
} from '../modules/categories/schemas/category.schema.js';
import {
  Notification,
  NotificationType,
  type NotificationDocument,
} from '../modules/notifications/schemas/notification.schema.js';
import {
  PriceTracker,
  type PriceTrackerDocument,
} from '../modules/price-tracker/schemas/price-tracker.schema.js';
import {
  Product,
  type ProductDocument,
} from '../modules/products/schemas/product.schema.js';
import {
  Store,
  type StoreDocument,
} from '../modules/stores/schemas/store.schema.js';
import {
  User,
  UserRole,
  type UserDocument,
} from '../modules/users/schemas/user.schema.js';
import {
  Wishlist,
  type WishlistDocument,
} from '../modules/wishlist/schemas/wishlist.schema.js';

async function seed(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const storeModel = app.get<Model<StoreDocument>>(getModelToken(Store.name));
    const categoryModel = app.get<Model<CategoryDocument>>(
      getModelToken(Category.name),
    );
    const productModel = app.get<Model<ProductDocument>>(
      getModelToken(Product.name),
    );
    const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));
    const wishlistModel = app.get<Model<WishlistDocument>>(
      getModelToken(Wishlist.name),
    );
    const trackerModel = app.get<Model<PriceTrackerDocument>>(
      getModelToken(PriceTracker.name),
    );
    const notificationModel = app.get<Model<NotificationDocument>>(
      getModelToken(Notification.name),
    );

    const storesData = [
      {
        name: 'Pickaboo',
        slug: 'pickaboo',
        websiteUrl: 'https://www.pickaboo.com',
        rating: 4.7,
        isActive: true,
      },
      {
        name: 'Star Tech',
        slug: 'star-tech',
        websiteUrl: 'https://www.startech.com.bd',
        rating: 4.8,
        isActive: true,
      },
      {
        name: 'Gadget & Gear',
        slug: 'gadget-and-gear',
        websiteUrl: 'https://gadgetandgear.com',
        rating: 4.6,
        isActive: true,
      },
      {
        name: 'Daraz',
        slug: 'daraz',
        websiteUrl: 'https://www.daraz.com.bd',
        rating: 4.3,
        isActive: true,
      },
      {
        name: 'Ryans Computers',
        slug: 'ryans-computers',
        websiteUrl: 'https://www.ryans.com',
        rating: 4.7,
        isActive: true,
      },
    ];

    const storeBySlug = new Map<string, StoreDocument>();
    for (const store of storesData) {
      const doc = await storeModel
        .findOneAndUpdate({ slug: store.slug }, store, {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
        })
        .exec();
      storeBySlug.set(store.slug, doc);
    }

    const categoriesData = [
      { name: 'Smartphones', slug: 'smartphones', iconKey: 'smartphone' },
      { name: 'Laptops', slug: 'laptops', iconKey: 'laptop' },
      { name: 'Computers', slug: 'computers', iconKey: 'monitor' },
      { name: 'Tablets', slug: 'tablets', iconKey: 'tablet' },
      { name: 'Smart Watches', slug: 'smart-watches', iconKey: 'watch' },
      { name: 'Headphones', slug: 'headphones', iconKey: 'headphones' },
      { name: 'Cameras', slug: 'cameras', iconKey: 'camera' },
      { name: 'TVs', slug: 'tvs', iconKey: 'tv' },
      { name: 'Appliances', slug: 'appliances', iconKey: 'refrigerator' },
      { name: 'Gaming', slug: 'gaming', iconKey: 'gamepad' },
      { name: 'Fashion', slug: 'fashion', iconKey: 'shirt' },
      { name: 'Electronics', slug: 'electronics', iconKey: 'cpu' },
    ];

    const categoryBySlug = new Map<string, CategoryDocument>();
    for (const category of categoriesData) {
      const doc = await categoryModel
        .findOneAndUpdate(
          { slug: category.slug },
          { ...category, isActive: true },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        )
        .exec();
      categoryBySlug.set(category.slug, doc);
    }

    const productsData = [
      {
        title: 'iPhone 15 Pro Max',
        fullTitle: 'iPhone 15 Pro Max 256GB',
        slug: 'iphone-15-pro-max',
        brand: 'Apple',
        modelNumber: 'Model A2849',
        categorySlug: 'smartphones',
        image: '/images/iphone-15-pro-max.png',
        isNewRelease: false,
        offers: [
          {
            storeSlug: 'pickaboo',
            price: 148500,
            deliveryCharge: 0,
            productUrl: 'https://www.pickaboo.com/iphone-15-pro-max',
            inStock: true,
          },
          {
            storeSlug: 'gadget-and-gear',
            price: 149900,
            deliveryCharge: 60,
            productUrl: 'https://gadgetandgear.com/iphone-15-pro-max',
            inStock: true,
          },
          {
            storeSlug: 'star-tech',
            price: 156020,
            deliveryCharge: 100,
            productUrl: 'https://www.startech.com.bd/iphone-15-pro-max',
            inStock: true,
          },
        ],
        priceHistory: [
          { date: new Date('2026-09-01'), price: 155000 },
          { date: new Date('2026-09-25'), price: 153800 },
          { date: new Date('2026-10-18'), price: 155600 },
          { date: new Date('2026-11-10'), price: 151800 },
          { date: new Date('2026-11-28'), price: 150100 },
          { date: new Date('2026-12-04'), price: 148500 },
        ],
      },
      {
        title: 'MacBook Air M3',
        fullTitle: 'MacBook Air M3 13-inch 256GB',
        slug: 'macbook-air-m3',
        brand: 'Apple',
        modelNumber: 'MRXN3LL/A',
        categorySlug: 'laptops',
        image: '/images/macbook-air-m3.png',
        isNewRelease: true,
        offers: [
          {
            storeSlug: 'star-tech',
            price: 129500,
            deliveryCharge: 0,
            productUrl: 'https://www.startech.com.bd/macbook-air-m3',
            inStock: true,
          },
          {
            storeSlug: 'ryans-computers',
            price: 131000,
            deliveryCharge: 0,
            productUrl: 'https://www.ryans.com/macbook-air-m3',
            inStock: true,
          },
          {
            storeSlug: 'gadget-and-gear',
            price: 133500,
            deliveryCharge: 100,
            productUrl: 'https://gadgetandgear.com/macbook-air-m3',
            inStock: true,
          },
        ],
        priceHistory: [
          { date: new Date('2026-09-10'), price: 135000 },
          { date: new Date('2026-10-15'), price: 132000 },
          { date: new Date('2026-11-20'), price: 129500 },
        ],
      },
      {
        title: 'iPad Air M2 11"',
        fullTitle: 'Apple iPad Air M2 11-inch Wi-Fi 128GB',
        slug: 'ipad-air-m2-11',
        brand: 'Apple',
        modelNumber: 'MUWC3LL/A',
        categorySlug: 'tablets',
        image: '/images/ipad-air-m2.png',
        isNewRelease: true,
        offers: [
          {
            storeSlug: 'gadget-and-gear',
            price: 74500,
            deliveryCharge: 0,
            productUrl: 'https://gadgetandgear.com/ipad-air-m2',
            inStock: true,
          },
          {
            storeSlug: 'pickaboo',
            price: 77000,
            deliveryCharge: 0,
            productUrl: 'https://www.pickaboo.com/ipad-air-m2',
            inStock: true,
          },
          {
            storeSlug: 'star-tech',
            price: 79900,
            deliveryCharge: 100,
            productUrl: 'https://www.startech.com.bd/ipad-air-m2',
            inStock: true,
          },
        ],
        priceHistory: [
          { date: new Date('2026-09-12'), price: 80000 },
          { date: new Date('2026-10-20'), price: 77500 },
          { date: new Date('2026-12-01'), price: 74500 },
        ],
      },
      {
        title: 'Sony WH-1000XM5',
        fullTitle: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
        slug: 'sony-wh-1000xm5',
        brand: 'Sony',
        modelNumber: 'WH-1000XM5/B',
        categorySlug: 'headphones',
        image: '/images/sony-wh-1000xm5.png',
        isNewRelease: false,
        offers: [
          {
            storeSlug: 'daraz',
            price: 34900,
            deliveryCharge: 0,
            productUrl: 'https://www.daraz.com.bd/sony-wh-1000xm5',
            inStock: true,
          },
          {
            storeSlug: 'pickaboo',
            price: 36500,
            deliveryCharge: 0,
            productUrl: 'https://www.pickaboo.com/sony-wh-1000xm5',
            inStock: true,
          },
          {
            storeSlug: 'star-tech',
            price: 38400,
            deliveryCharge: 100,
            productUrl: 'https://www.startech.com.bd/sony-wh-1000xm5',
            inStock: true,
          },
        ],
        priceHistory: [
          { date: new Date('2026-09-15'), price: 38500 },
          { date: new Date('2026-10-22'), price: 36900 },
          { date: new Date('2026-12-02'), price: 34900 },
        ],
      },
      {
        title: 'Galaxy S24 Ultra',
        fullTitle: 'Samsung Galaxy S24 Ultra 256GB',
        slug: 'galaxy-s24-ultra',
        brand: 'Samsung',
        modelNumber: 'SM-S928B',
        categorySlug: 'smartphones',
        image: '/images/galaxy-s24-ultra.png',
        isNewRelease: false,
        offers: [
          {
            storeSlug: 'pickaboo',
            price: 124000,
            deliveryCharge: 0,
            productUrl: 'https://www.pickaboo.com/galaxy-s24-ultra',
            inStock: true,
          },
          {
            storeSlug: 'gadget-and-gear',
            price: 126500,
            deliveryCharge: 0,
            productUrl: 'https://gadgetandgear.com/galaxy-s24-ultra',
            inStock: true,
          },
          {
            storeSlug: 'daraz',
            price: 129900,
            deliveryCharge: 100,
            productUrl: 'https://www.daraz.com.bd/galaxy-s24-ultra',
            inStock: false,
          },
        ],
        priceHistory: [
          { date: new Date('2026-09-05'), price: 132000 },
          { date: new Date('2026-10-18'), price: 126000 },
          { date: new Date('2026-12-03'), price: 124000 },
        ],
      },
      {
        title: 'ASUS ROG Zephyrus G16',
        fullTitle: 'ASUS ROG Zephyrus G16 RTX 4070 Gaming Laptop',
        slug: 'asus-rog-zephyrus-g16',
        brand: 'ASUS',
        modelNumber: 'GU605MI',
        categorySlug: 'laptops',
        image: '/images/asus-rog-zephyrus-g16.png',
        isNewRelease: true,
        offers: [
          {
            storeSlug: 'star-tech',
            price: 189000,
            deliveryCharge: 0,
            productUrl: 'https://www.startech.com.bd/asus-rog-zephyrus-g16',
            inStock: true,
          },
          {
            storeSlug: 'ryans-computers',
            price: 194000,
            deliveryCharge: 0,
            productUrl: 'https://www.ryans.com/asus-rog-zephyrus-g16',
            inStock: true,
          },
          {
            storeSlug: 'pickaboo',
            price: 201000,
            deliveryCharge: 0,
            productUrl: 'https://www.pickaboo.com/asus-rog-zephyrus-g16',
            inStock: true,
          },
        ],
        priceHistory: [
          { date: new Date('2026-09-20'), price: 201000 },
          { date: new Date('2026-11-05'), price: 195000 },
          { date: new Date('2026-12-01'), price: 189000 },
        ],
      },
    ];

    const productBySlug = new Map<string, ProductDocument>();
    for (const item of productsData) {
      const category = categoryBySlug.get(item.categorySlug);
      if (!category) continue;

      const offers = item.offers.map((offer) => {
        const store = storeBySlug.get(offer.storeSlug);
        if (!store) {
          throw new Error(`Missing store ${offer.storeSlug}`);
        }
        return {
          store: store._id,
          price: offer.price,
          deliveryCharge: offer.deliveryCharge,
          totalPrice: offer.price + offer.deliveryCharge,
          productUrl: offer.productUrl,
          inStock: offer.inStock,
          lastCheckedAt: new Date(),
        };
      });

      const totals = offers.map((o) => o.totalPrice);
      const lowestPrice = Math.min(...totals);
      const highestPrice = Math.max(...totals);

      const doc = await productModel
        .findOneAndUpdate(
          { slug: item.slug },
          {
            title: item.title,
            fullTitle: item.fullTitle,
            slug: item.slug,
            brand: item.brand,
            modelNumber: item.modelNumber,
            category: category._id,
            image: item.image,
            isNewRelease: item.isNewRelease,
            inStock: offers.some((o) => o.inStock),
            lowestPrice,
            highestPrice,
            savings: Math.max(0, highestPrice - lowestPrice),
            storeCount: offers.length,
            offers,
            priceHistory: item.priceHistory,
          },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        )
        .exec();

      productBySlug.set(item.slug, doc);
    }

    for (const category of categoryBySlug.values()) {
      const count = await productModel
        .countDocuments({ category: category._id })
        .exec();
      await categoryModel
        .findByIdAndUpdate(category._id, { itemCount: count })
        .exec();
    }

    const demoEmail = 'tanvir.dhaka@gmail.com';
    const passwordHash = await bcrypt.hash('StrongPass123!', 10);
    const demoUser = await userModel
      .findOneAndUpdate(
        { email: demoEmail },
        {
          $setOnInsert: {
            name: 'Tanvir Ahmed',
            email: demoEmail,
            passwordHash,
            initials: 'TA',
            role: UserRole.User,
            alertPreferences: { pushAlerts: true, emailAlerts: true },
            isActive: true,
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      )
      .exec();

    const adminEmail = 'admin@buyme.com.bd';
    const adminPasswordHash = await bcrypt.hash('AdminPass123!', 10);
    await userModel
      .findOneAndUpdate(
        { email: adminEmail },
        {
          $set: { role: UserRole.Admin, isActive: true },
          $setOnInsert: {
            name: 'Buy Me Admin',
            email: adminEmail,
            passwordHash: adminPasswordHash,
            initials: 'BM',
            alertPreferences: { pushAlerts: true, emailAlerts: true },
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      )
      .exec();

    const iphone = productBySlug.get('iphone-15-pro-max');
    const macbook = productBySlug.get('macbook-air-m3');
    const sony = productBySlug.get('sony-wh-1000xm5');
    const galaxy = productBySlug.get('galaxy-s24-ultra');

    if (iphone && macbook && galaxy) {
      for (const product of [iphone, macbook, galaxy]) {
        await wishlistModel
          .findOneAndUpdate(
            { user: demoUser._id, product: product._id },
            { user: demoUser._id, product: product._id },
            { upsert: true, setDefaultsOnInsert: true },
          )
          .exec();
      }
    }

    if (iphone && sony) {
      await trackerModel
        .findOneAndUpdate(
          { user: demoUser._id, product: iphone._id },
          { user: demoUser._id, product: iphone._id, targetPrice: 150000, isActive: true },
          { upsert: true, setDefaultsOnInsert: true },
        )
        .exec();

      await trackerModel
        .findOneAndUpdate(
          { user: demoUser._id, product: sony._id },
          { user: demoUser._id, product: sony._id, targetPrice: 32000, isActive: true },
          { upsert: true, setDefaultsOnInsert: true },
        )
        .exec();
    }

    const existingNotifCount = await notificationModel
      .countDocuments({ user: demoUser._id })
      .exec();

    if (existingNotifCount === 0 && iphone && galaxy && sony) {
      await notificationModel.insertMany([
        {
          user: demoUser._id,
          product: iphone._id,
          productSlug: iphone.slug,
          type: NotificationType.TargetReached,
          title: 'Target Price Reached',
          description: 'iPhone 15 Pro Max dropped to ৳1,48,500 at Pickaboo.',
          isRead: false,
        },
        {
          user: demoUser._id,
          product: galaxy._id,
          productSlug: galaxy.slug,
          type: NotificationType.PriceDrop,
          title: 'Price Dropped ৳2,000',
          description: 'Galaxy S24 Ultra is now ৳1,24,000 at Pickaboo.',
          isRead: false,
        },
        {
          user: demoUser._id,
          product: sony._id,
          productSlug: sony.slug,
          type: NotificationType.BackInStock,
          title: 'Back in Stock',
          description: 'Sony WH-1000XM5 is available again at Star Tech.',
          isRead: true,
        },
      ]);
    }

    console.log(
      'Seed completed successfully. Demo user: tanvir.dhaka@gmail.com / StrongPass123! | Admin user: admin@buyme.com.bd / AdminPass123!',
    );
  } finally {
    await app.close();
  }
}

await seed();
