import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { Product, ProductSchema } from '../products/schemas/product.schema.js';
import { PriceTrackerController } from './price-tracker.controller.js';
import { PriceTrackerService } from './price-tracker.service.js';
import {
  PriceTracker,
  PriceTrackerSchema,
} from './schemas/price-tracker.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PriceTracker.name, schema: PriceTrackerSchema },
      { name: Product.name, schema: ProductSchema },
    ]),
    NotificationsModule,
  ],
  controllers: [PriceTrackerController],
  providers: [PriceTrackerService],
})
export class PriceTrackerModule {}
