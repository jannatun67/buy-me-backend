import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsMongoId } from 'class-validator';

export class SyncWishlistDto {
  @ApiProperty({
    type: [String],
    description:
      'Product ObjectIds saved in the guest wishlist before login, merged into the authenticated wishlist.',
    example: ['6754a1f0b5c8a2f1d0e8a301', '6754a1f0b5c8a2f1d0e8a302'],
  })
  @IsArray()
  @IsMongoId({ each: true })
  guestProductIds!: string[];
}
