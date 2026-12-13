import { Types, type Model } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';
import type { UserDocument } from '../users/schemas/user.schema.js';
import type { BroadcastNotificationDto } from './dto/broadcast-notification.dto.js';
import { NotificationsService } from './notifications.service.js';
import {
  NotificationType,
  type NotificationDocument,
} from './schemas/notification.schema.js';

describe('NotificationsService.broadcast', () => {
  it('creates one notification per targeted user', async () => {
    const userIds = [new Types.ObjectId(), new Types.ObjectId()];
    const userModel = {
      find: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          lean: vi.fn().mockReturnValue({
            exec: vi.fn().mockResolvedValue(userIds.map((_id) => ({ _id }))),
          }),
        }),
      }),
    } as unknown as Model<UserDocument>;

    const insertMany = vi.fn().mockResolvedValue(userIds.map(() => ({})));
    const notificationModel = {
      insertMany,
    } as unknown as Model<NotificationDocument>;

    const service = new NotificationsService(notificationModel, userModel);

    const dto = {
      productSlug: 'iphone-15-pro-max',
      type: NotificationType.PriceDrop,
      title: 'Price dropped',
      description: 'iPhone 15 Pro Max dropped at Pickaboo.',
      userIds: userIds.map((id) => id.toString()),
    } as BroadcastNotificationDto;

    await expect(service.broadcast(dto)).resolves.toEqual({
      recipientCount: 2,
      createdCount: 2,
    });

    const docs = insertMany.mock.calls[0][0] as Array<{
      user: Types.ObjectId;
      productSlug: string;
      isRead: boolean;
    }>;
    expect(docs).toHaveLength(2);
    expect(docs.map((doc) => doc.user.toString())).toEqual(
      userIds.map((id) => id.toString()),
    );
    expect(docs[0].productSlug).toBe('iphone-15-pro-max');
    expect(docs[0].isRead).toBe(false);
  });
});
