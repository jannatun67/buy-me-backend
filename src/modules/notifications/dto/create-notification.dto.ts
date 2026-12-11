import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { NotificationType } from '../schemas/notification.schema.js';

export class CreateNotificationDto {
  @ApiPropertyOptional({ description: 'Optional Product ObjectId' })
  @IsMongoId()
  @IsOptional()
  productId?: string;

  @ApiProperty({ example: 'iphone-15-pro-max' })
  @IsString()
  @IsNotEmpty()
  productSlug!: string;

  @ApiProperty({ enum: NotificationType })
  @IsEnum(NotificationType)
  type!: NotificationType;

  @ApiProperty({ example: 'Target Price Reached' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ example: 'iPhone 15 Pro Max dropped to ৳1,48,500 at Pickaboo.' })
  @IsString()
  @IsNotEmpty()
  description!: string;
}
