import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNumber, Min } from 'class-validator';

export class CreatePriceTrackerDto {
  @ApiProperty({ example: '6754a1f0b5c8a2f1d0e8a301' })
  @IsMongoId()
  productId!: string;

  @ApiProperty({ example: 145000, minimum: 1 })
  @IsNumber()
  @Min(1)
  targetPrice!: number;
}
