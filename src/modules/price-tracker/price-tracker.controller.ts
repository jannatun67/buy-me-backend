import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../shared/decorators/current-user.decorator.js';
import { ParseObjectIdPipe } from '../../shared/pipes/parse-object-id.pipe.js';
import { CreatePriceTrackerDto } from './dto/create-price-tracker.dto.js';
import { UpdateTargetPriceDto } from './dto/update-target-price.dto.js';
import { PriceTrackerService } from './price-tracker.service.js';

@ApiTags('Price Tracker')
@ApiBearerAuth('access-token')
@Controller('price-tracker')
export class PriceTrackerController {
  constructor(private readonly priceTrackerService: PriceTrackerService) {}

  @Get()
  @ApiOperation({ summary: 'List tracked products for current user' })
  async findAll(@CurrentUser('userId') userId: string) {
    return await this.priceTrackerService.findAllForUser(userId);
  }

  @Post()
  @ApiOperation({ summary: 'Track a product or update its target price' })
  async trackOrUpdate(
    @CurrentUser('userId') userId: string,
    @Body() dto: CreatePriceTrackerDto,
  ) {
    return await this.priceTrackerService.trackOrUpdate(userId, dto);
  }

  @Patch(':productId')
  @ApiOperation({ summary: 'Update target price for a tracked product' })
  async updateTargetPrice(
    @CurrentUser('userId') userId: string,
    @Param('productId', ParseObjectIdPipe) productId: string,
    @Body() dto: UpdateTargetPriceDto,
  ) {
    return await this.priceTrackerService.updateTargetPrice(
      userId,
      productId,
      dto,
    );
  }

  @Delete(':productId')
  @ApiOperation({ summary: 'Stop tracking a product' })
  async remove(
    @CurrentUser('userId') userId: string,
    @Param('productId', ParseObjectIdPipe) productId: string,
  ) {
    return await this.priceTrackerService.remove(userId, productId);
  }
}
