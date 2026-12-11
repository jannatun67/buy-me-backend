import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Min } from 'class-validator';

export class UpdateTargetPriceDto {
  @ApiProperty({ example: 145000, minimum: 1 })
  @IsNumber()
  @Min(1)
  targetPrice!: number;
}
