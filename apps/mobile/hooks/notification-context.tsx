import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  type: string;
  read: boolean;
  icon: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: number) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: number) => void;
  addNotification: (notification: Notification) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 1,
      title: "Đặt bàn thành công",
      message: "Bàn của bạn đ�� được xác nhận cho 19:00 hôm nay tại Nhà Hàng Hương Việt",
      time: "5 phút trước",
      type: "booking",
      read: false,
      icon: "✅"
    },
    {
      id: 2,
      title: "Khuyến mãi đặc biệt",
      message: "Giảm 30% cho tất cả món ăn chính trong tuần này! Áp dụng đến 23:59 Chủ nhật",
      time: "1 giờ trước",
      type: "promotion",
      read: false,
      icon: "🎉"
    },
    {
      id: 3,
      title: "Món ăn đã sẵn sàng",
      message: "Phở Bò Đặc Biệt của bạn đã được chuẩn bị xong. Vui lòng đến quầy lấy món",
      time: "2 giờ trước",
      type: "order",
      read: true,
      icon: "🍜"
    },
    {
      id: 4,
      title: "Đánh giá trải nghiệm",
      message: "Hãy chia sẻ cảm nhận của bạn về bữa ăn hôm qua tại Nhà Hàng Hương Việt",
      time: "1 ngày trước",
      type: "review",
      read: true,
      icon: "⭐"
    },
    {
      id: 5,
      title: "Điểm thưởng mới",
      message: "Bạn vừa nhận được 50 điểm thưởng từ đơn hàng gần nhất. Tổng điểm: 250",
      time: "2 ngày trước",
      type: "points",
      read: true,
      icon: "🏆"
    }
  ]);

  const markAsRead = (id: number) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  const deleteNotification = (id: number) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const addNotification = (notification: Notification) => {
    setNotifications(prev => [notification, ...prev]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      addNotification,
    }}>
      {children}
    </NotificationContext.Provider>
  );
};
