import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsMongoId, IsOptional } from 'class-validator';
import { CreateNotificationDto } from './create-notification.dto.js';

export class BroadcastNotificationDto extends CreateNotificationDto {
  @ApiPropertyOptional({
    type: [String],
    description:
      'Target user ObjectIds. When omitted or empty, the notification is broadcast to all active users.',
    example: ['6754a1f0b5c8a2f1d0e8a401'],
  })
  @IsArray()
  @IsMongoId({ each: true })
  @IsOptional()
  userIds?: string[];
}
