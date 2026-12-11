import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../shared/dto/pagination-query.dto.js';

export enum DealFilterTab {
  TodaysBest = 'todays_best',
  BiggestDrops = 'biggest_drops',
  Cheapest = 'cheapest',
  Trending = 'trending',
}

export class QueryDealsDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: DealFilterTab,
    default: DealFilterTab.TodaysBest,
  })
  @IsEnum(DealFilterTab)
  @IsOptional()
  tab: DealFilterTab = DealFilterTab.TodaysBest;
}
