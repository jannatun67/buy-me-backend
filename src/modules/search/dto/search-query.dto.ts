import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { PaginationQueryDto } from '../../../shared/dto/pagination-query.dto.js';

export enum SearchFilterOption {
  LowestPrice = 'lowest_price',
  InStock = 'in_stock',
  New = 'new',
  All = 'all',
}

export enum SearchSortOption {
  LowestPrice = 'lowest_price',
  HighestPrice = 'highest_price',
  Popular = 'popular',
  Newest = 'newest',
}

export class SearchQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Search keyword', example: 'Apple' })
  @IsString()
  @IsOptional()
  q?: string;

  @ApiPropertyOptional({
    enum: SearchFilterOption,
    default: SearchFilterOption.LowestPrice,
  })
  @IsEnum(SearchFilterOption)
  @IsOptional()
  filter: SearchFilterOption = SearchFilterOption.LowestPrice;

  @ApiPropertyOptional({
    enum: SearchSortOption,
    description: 'Explicit sort order',
  })
  @IsEnum(SearchSortOption)
  @IsOptional()
  sort?: SearchSortOption;

  @ApiPropertyOptional({
    description: 'Comma-separated category slugs or ObjectIds',
    example: 'smartphones,laptops',
  })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({
    description: 'Comma-separated brand names',
    example: 'Apple,Samsung',
  })
  @IsString()
  @IsOptional()
  brand?: string;

  @ApiPropertyOptional()
  @Transform(({ value }: { value: unknown }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  @IsOptional()
  inStock?: boolean;

  @ApiPropertyOptional()
  @Transform(({ value }: { value: unknown }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  @IsOptional()
  isNew?: boolean;

  @ApiPropertyOptional({ minimum: 0 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @IsOptional()
  minPrice?: number;

  @ApiPropertyOptional({ minimum: 0 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @IsOptional()
  maxPrice?: number;
}
