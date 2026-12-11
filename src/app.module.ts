import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AppConfigModule } from './config/app-config.module.js';
import { CoreModule } from './core/core.module.js';
import { DatabaseModule } from './database/database.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard.js';
import { CategoriesModule } from './modules/categories/categories.module.js';
import { DealsModule } from './modules/deals/deals.module.js';
import { ImageSearchModule } from './modules/image-search/image-search.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { PriceTrackerModule } from './modules/price-tracker/price-tracker.module.js';
import { ProductsModule } from './modules/products/products.module.js';
import { SearchModule } from './modules/search/search.module.js';
import { StoresModule } from './modules/stores/stores.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { WishlistModule } from './modules/wishlist/wishlist.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'buy-me-backend',
    }),
    AppConfigModule,
    DatabaseModule,
    CoreModule,
    StoresModule,
    CategoriesModule,
    ProductsModule,
    UsersModule,
    AuthModule,
    WishlistModule,
    PriceTrackerModule,
    DealsModule,
    NotificationsModule,
    SearchModule,
    ImageSearchModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
