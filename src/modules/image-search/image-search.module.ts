import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Product, ProductSchema } from '../products/schemas/product.schema.js';
import { ImageSearchController } from './image-search.controller.js';
import { ImageSearchService } from './image-search.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }]),
  ],
  controllers: [ImageSearchController],
  providers: [ImageSearchService],
})
export class ImageSearchModule {}
