import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Min,
  ValidateNested,
} from 'class-validator';
import { AddOfferDto } from './add-offer.dto.js';

export class PriceHistoryPointDto {
  @ApiProperty({ example: 148500, minimum: 0 })
  @IsNumber()
  @Min(0)
  price!: number;

  @ApiProperty({ example: '2026-12-04T00:00:00.000Z' })
  @IsDateString()
  date!: string;
}

export class CreateProductDto {
  @ApiProperty({ example: 'iPhone 15 Pro Max' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ example: 'iPhone 15 Pro Max 256GB' })
  @IsString()
  @IsNotEmpty()
  fullTitle!: string;

  @ApiProperty({ example: 'iphone-15-pro-max' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must be lowercase alphanumeric with hyphens',
  })
  slug!: string;

  @ApiProperty({ example: 'Apple' })
  @IsString()
  @IsNotEmpty()
  brand!: string;

  @ApiPropertyOptional({ example: 'Model A2849' })
  @IsString()
  @IsOptional()
  modelNumber?: string;

  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: { type: 'string' },
    example: {
      Display: '6.7 inch OLED',
      Storage: '256GB',
      RAM: '12GB',
      Battery: '4685 mAh',
    },
  })
  @IsObject()
  @IsOptional()
  specifications?: Record<string, string>;

  @ApiProperty({
    example: '6754a1f0b5c8a2f1d0e8a201',
    description: 'MongoDB ObjectId referencing Category',
  })
  @IsMongoId()
  category!: string;

  @ApiProperty({ example: 'https://cdn.example.com/products/iphone-15-pro-max.png' })
  @IsString()
  @IsNotEmpty()
  image!: string;

  @ApiPropertyOptional({ default: false })
  @IsBoolean()
  @IsOptional()
  isNewRelease?: boolean;

  @ApiPropertyOptional({ type: [AddOfferDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AddOfferDto)
  @IsOptional()
  offers?: AddOfferDto[];

  @ApiPropertyOptional({ type: [PriceHistoryPointDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PriceHistoryPointDto)
  @IsOptional()
  priceHistory?: PriceHistoryPointDto[];
}
