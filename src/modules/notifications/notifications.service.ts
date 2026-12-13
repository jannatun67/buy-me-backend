import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types, type Model } from 'mongoose';
import {
  createPaginatedResponse,
  type PaginationMetaDto,
} from '../../shared/dto/paginated-response.dto.js';
import type { BroadcastNotificationDto } from './dto/broadcast-notification.dto.js';
import type { CreateNotificationDto } from './dto/create-notification.dto.js';
import type { QueryNotificationsDto } from './dto/query-notifications.dto.js';
import { User, type UserDocument } from '../users/schemas/user.schema.js';
import {
  Notification,
  type NotificationDocument,
  type NotificationType,
} from './schemas/notification.schema.js';

export interface NotificationResponseItem {
  id: string;
  productSlug: string;
  type: NotificationType;
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
}

export interface PaginatedNotificationsResponse {
  items: NotificationResponseItem[];
  unreadCount: number;
  meta: PaginationMetaDto;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name)
    private readonly notificationModel: Model<NotificationDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async findAllForUser(
    userId: string,
    query: QueryNotificationsDto,
  ): Promise<PaginatedNotificationsResponse> {
    const { page, limit, unreadOnly } = query;
    const skip = (page - 1) * limit;
    const userObjectId = new Types.ObjectId(userId);

    const filter: Record<string, unknown> = { user: userObjectId };
    if (unreadOnly) {
      filter.isRead = false;
    }

    const [docs, total, unreadCount] = await Promise.all([
      this.notificationModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.notificationModel.countDocuments(filter).exec(),
      this.notificationModel
        .countDocuments({ user: userObjectId, isRead: false })
        .exec(),
    ]);

    const items: NotificationResponseItem[] = docs.map((doc) => {
      const createdAt = (doc as unknown as { createdAt?: Date }).createdAt;
      return {
        id: doc._id.toString(),
        productSlug: doc.productSlug,
        type: doc.type,
        title: doc.title,
        description: doc.description,
        timestamp: (createdAt ?? new Date()).toISOString(),
        isRead: doc.isRead,
      };
    });

    const paginated = createPaginatedResponse(items, total, page, limit);
    return {
      items: paginated.items,
      unreadCount,
      meta: paginated.meta,
    };
  }

  async getUnreadCount(userId: string): Promise<{ unreadCount: number }> {
    const unreadCount = await this.notificationModel
      .countDocuments({ user: new Types.ObjectId(userId), isRead: false })
      .exec();
    return { unreadCount };
  }

  async createForUser(
    userId: string,
    dto: CreateNotificationDto,
  ): Promise<NotificationResponseItem> {
    const created = new this.notificationModel({
      user: new Types.ObjectId(userId),
      product: dto.productId ? new Types.ObjectId(dto.productId) : undefined,
      productSlug: dto.productSlug,
      type: dto.type,
      title: dto.title,
      description: dto.description,
      isRead: false,
    });
    const saved = await created.save();
    const createdAt = (saved as unknown as { createdAt?: Date }).createdAt;
    return {
      id: saved._id.toString(),
      productSlug: saved.productSlug,
      type: saved.type,
      title: saved.title,
      description: saved.description,
      timestamp: (createdAt ?? new Date()).toISOString(),
      isRead: saved.isRead,
    };
  }

  async broadcast(
    dto: BroadcastNotificationDto,
  ): Promise<{ recipientCount: number; createdCount: number }> {
    const targetedIds =
      dto.userIds && dto.userIds.length > 0
        ? [...new Set(dto.userIds)]
        : undefined;

    const filter = targetedIds
      ? { _id: { $in: targetedIds.map((id) => new Types.ObjectId(id)) } }
      : { isActive: true };

    const recipients = await this.userModel
      .find(filter)
      .select('_id')
      .lean()
      .exec();

    if (recipients.length === 0) {
      return { recipientCount: 0, createdCount: 0 };
    }

    const productId = dto.productId
      ? new Types.ObjectId(dto.productId)
      : undefined;

    const docs = recipients.map((recipient) => ({
      user: recipient._id,
      product: productId,
      productSlug: dto.productSlug,
      type: dto.type,
      title: dto.title,
      description: dto.description,
      isRead: false,
    }));

    const created = await this.notificationModel.insertMany(docs);

    return {
      recipientCount: recipients.length,
      createdCount: created.length,
    };
  }

  async markAsRead(
    userId: string,
    notificationId: string,
  ): Promise<{ id: string; isRead: true }> {
    const updated = await this.notificationModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(notificationId),
          user: new Types.ObjectId(userId),
        },
        { isRead: true },
        { new: true },
      )
      .exec();

    if (!updated) {
      throw new NotFoundException(
        `Notification with id "${notificationId}" not found`,
      );
    }

    return { id: updated._id.toString(), isRead: true };
  }

  async markAllAsRead(userId: string): Promise<{ updatedCount: number }> {
    const result = await this.notificationModel
      .updateMany(
        { user: new Types.ObjectId(userId), isRead: false },
        { isRead: true },
      )
      .exec();
    return { updatedCount: result.modifiedCount };
  }
}
