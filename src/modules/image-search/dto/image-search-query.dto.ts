import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class ImageSearchQueryDto {
  @ApiPropertyOptional({
    description: 'Optional product hint or label to refine image matching',
    example: 'Sony WH-1000XM5',
  })
  @IsString()
  @IsOptional()
  hint?: string;
}
