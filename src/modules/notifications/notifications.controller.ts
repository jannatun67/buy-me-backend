import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../shared/decorators/current-user.decorator.js';
import { Roles } from '../../shared/decorators/roles.decorator.js';
import { RolesGuard } from '../../shared/guards/roles.guard.js';
import { ParseObjectIdPipe } from '../../shared/pipes/parse-object-id.pipe.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { BroadcastNotificationDto } from './dto/broadcast-notification.dto.js';
import { CreateNotificationDto } from './dto/create-notification.dto.js';
import { QueryNotificationsDto } from './dto/query-notifications.dto.js';
import { NotificationsService } from './notifications.service.js';

@ApiTags('Notifications')
@ApiBearerAuth('access-token')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'List notifications for current user' })
  async findAll(
    @CurrentUser('userId') userId: string,
    @Query() query: QueryNotificationsDto,
  ) {
    return await this.notificationsService.findAllForUser(userId, query);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread notification count' })
  async getUnreadCount(@CurrentUser('userId') userId: string) {
    return await this.notificationsService.getUnreadCount(userId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a notification for current user' })
  async create(
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateNotificationDto,
  ) {
    return await this.notificationsService.createForUser(userId, dto);
  }

  @Post('broadcast')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({
    summary:
      'Broadcast a notification to all active users or given userIds (Admin only)',
  })
  async broadcast(@Body() dto: BroadcastNotificationDto) {
    return await this.notificationsService.broadcast(dto);
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Mark all user notifications as read' })
  async markAllRead(@CurrentUser('userId') userId: string) {
    return await this.notificationsService.markAllAsRead(userId);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark a single notification as read' })
  async markRead(
    @CurrentUser('userId') userId: string,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    return await this.notificationsService.markAsRead(userId, id);
  }
}
