import React, { PropsWithChildren, useMemo, useState } from 'react';
import { NotificationContext } from '@/hooks/use-notification';
import {
  Notification,
  NotificationPriority,
  NotificationStatus,
  NotificationType,
} from '@/constants/interfaces';

const seedNotifications: Notification[] = [
  {
    id: '1',
    userId: 'system',
    title: 'Đặt bàn thành công',
    message: 'Bàn của bạn đã được xác nhận cho 19:00 hôm nay tại Nhà Hàng Hương Việt',
    type: NotificationType.reservationConfirmed,
    priority: NotificationPriority.medium,
    status: NotificationStatus.unread,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    userId: 'system',
    title: 'Khuyến mãi đặc biệt',
    message: 'Giảm 30% cho tất cả món ăn chính trong tuần này! Áp dụng đến 23:59 Chủ nhật',
    type: NotificationType.promotionCreated,
    priority: NotificationPriority.high,
    status: NotificationStatus.unread,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '3',
    userId: 'system',
    title: 'Món ăn đã sẵn sàng',
    message: 'Phở Bò Đặc Biệt của bạn đã được chuẩn bị xong. Vui lòng đến quầy lấy món',
    type: NotificationType.orderReady,
    priority: NotificationPriority.medium,
    status: NotificationStatus.read,
    readAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '4',
    userId: 'system',
    title: 'Đánh giá trải nghiệm',
    message: 'Hãy chia sẻ cảm nhận của bạn về bữa ăn hôm qua tại Nhà Hàng Hương Việt',
    type: NotificationType.newReview,
    priority: NotificationPriority.low,
    status: NotificationStatus.read,
    readAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '5',
    userId: 'system',
    title: 'Điểm thưởng mới',
    message: 'Bạn vừa nhận được 50 điểm thưởng từ đơn hàng gần nhất. Tổng điểm: 250',
    type: NotificationType.orderPaymentSuccess,
    priority: NotificationPriority.low,
    status: NotificationStatus.read,
    readAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export function NotificationProvider({ children }: PropsWithChildren) {
  const [notifications, setNotifications] = useState<Notification[]>(seedNotifications);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => notification.status === NotificationStatus.unread)
      .length,
    [notifications]
  );

  const markAsRead = (id: string) => {
    const now = new Date();
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === id
          ? {
              ...notification,
              status: NotificationStatus.read,
              readAt: notification.readAt ?? now,
              updatedAt: now,
            }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    const now = new Date();
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.status === NotificationStatus.read
          ? notification
          : {
              ...notification,
              status: NotificationStatus.read,
              readAt: notification.readAt ?? now,
              updatedAt: now,
            }
      )
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((notification) => notification.id !== id));
  };

  const addNotification = (notification: Notification) => {
    setNotifications((prev) => [notification, ...prev]);
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        addNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
