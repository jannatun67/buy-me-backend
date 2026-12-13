import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../../shared/decorators/public.decorator.js';
import { Roles } from '../../shared/decorators/roles.decorator.js';
import { ParseObjectIdPipe } from '../../shared/pipes/parse-object-id.pipe.js';
import { RolesGuard } from '../../shared/guards/roles.guard.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { AddOfferDto } from './dto/add-offer.dto.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { QueryProductsDto } from './dto/query-products.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { ProductsService } from './products.service.js';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Create a product with embedded store offers (Admin only)' })
  async create(@Body() dto: CreateProductDto) {
    return await this.productsService.create(dto);
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'List products with pagination and filters' })
  async findAll(@Query() query: QueryProductsDto) {
    return await this.productsService.findAll(query);
  }

  @Public()
  @Get('id/:id')
  @ApiOperation({ summary: 'Get product details by ObjectId (populated store offers)' })
  async findById(@Param('id', ParseObjectIdPipe) id: string) {
    return await this.productsService.findById(id);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Get product details by slug (populated store offers)' })
  @ApiParam({ name: 'slug', example: 'iphone-15-pro-max' })
  async findBySlug(@Param('slug') slug: string) {
    return await this.productsService.findBySlug(slug);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Update a product (Admin only)' })
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return await this.productsService.update(id, dto);
  }

  @Post(':id/offers')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Add or update a store offer on a product (Admin only)' })
  async addOrUpdateOffer(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: AddOfferDto,
  ) {
    return await this.productsService.addOrUpdateOffer(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Delete a product (Admin only)' })
  async remove(@Param('id', ParseObjectIdPipe) id: string) {
    return await this.productsService.remove(id);
  }
}
