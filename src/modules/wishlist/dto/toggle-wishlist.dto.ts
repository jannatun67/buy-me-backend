import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId } from 'class-validator';

export class ToggleWishlistDto {
  @ApiProperty({
    example: '6754a1f0b5c8a2f1d0e8a301',
    description: 'MongoDB ObjectId of the product',
  })
  @IsMongoId()
  productId!: string;
}
