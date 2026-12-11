import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsUrl,
  Min,
} from 'class-validator';

export class AddOfferDto {
  @ApiProperty({
    example: '6754a1f0b5c8a2f1d0e8a101',
    description: 'MongoDB ObjectId referencing Store',
  })
  @IsMongoId()
  store!: string;

  @ApiProperty({ example: 148500, minimum: 0 })
  @IsNumber()
  @Min(0)
  price!: number;

  @ApiPropertyOptional({ example: 0, minimum: 0, default: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  deliveryCharge = 0;

  @ApiPropertyOptional({
    example: 148500,
    minimum: 0,
    description: 'Defaults to price + deliveryCharge when omitted',
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  totalPrice?: number;

  @ApiProperty({ example: 'https://www.pickaboo.com/iphone-15-pro-max' })
  @IsUrl()
  productUrl!: string;

  @ApiPropertyOptional({ default: true })
  @IsBoolean()
  @IsOptional()
  inStock = true;

  @ApiPropertyOptional({ example: '2026-12-08T12:00:00.000Z' })
  @IsDateString()
  @IsOptional()
  lastCheckedAt?: string;
}
