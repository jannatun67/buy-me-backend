import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../shared/decorators/current-user.decorator.js';
import { ParseObjectIdPipe } from '../../shared/pipes/parse-object-id.pipe.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { SyncWishlistDto } from './dto/sync-wishlist.dto.js';
import { ToggleWishlistDto } from './dto/toggle-wishlist.dto.js';
import { WishlistService } from './wishlist.service.js';

@ApiTags('Wishlist')
@ApiBearerAuth('access-token')
@Controller('wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  @ApiOperation({ summary: 'Get saved wishlist products for current user' })
  async findAll(@CurrentUser('userId') userId: string) {
    return await this.wishlistService.findAllForUser(userId);
  }

  @Post('sync')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Merge guest wishlist product IDs into current user wishlist',
  })
  async sync(
    @CurrentUser('userId') userId: string,
    @Body() dto: SyncWishlistDto,
  ) {
    return await this.wishlistService.sync(userId, dto.guestProductIds);
  }

  @Post('toggle')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Toggle a product in current user wishlist' })
  async toggle(
    @CurrentUser('userId') userId: string,
    @Body() dto: ToggleWishlistDto,
  ) {
    return await this.wishlistService.toggle(userId, dto.productId);
  }

  @Delete(':productId')
  @ApiOperation({ summary: 'Remove a product from wishlist' })
  async remove(
    @CurrentUser('userId') userId: string,
    @Param('productId', ParseObjectIdPipe) productId: string,
  ) {
    return await this.wishlistService.remove(userId, productId);
  }
}
