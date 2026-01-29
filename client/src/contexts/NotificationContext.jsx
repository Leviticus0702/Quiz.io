import React, { createContext, useContext, useState, useEffect } from 'react';
import useWebSocket from '../hooks/useWebSocket';

const NotificationContext = createContext();

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [browserNotificationPermission, setBrowserNotificationPermission] = useState('default');

  // Use WebSocket for notifications (without joining a specific match/lobby)
  const { addMessageHandler, sendMessage, isConnected } = useWebSocket(null, 'notifications');

  // Request browser notification permission on mount
  useEffect(() => {
    if ('Notification' in window) {
      setBrowserNotificationPermission(Notification.permission);
      if (Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
          setBrowserNotificationPermission(permission);
        });
      }
    }
  }, []);

  useEffect(() => {
    // Only request notifications when connected
    if (isConnected) {
      console.log('[NotificationContext] WebSocket connected, requesting notifications...');
      sendMessage({ type: 'get_notifications' });
    } else {
      console.log('[NotificationContext] WebSocket not connected yet, waiting...');
    }
  }, [isConnected, sendMessage]);

  // Debug WebSocket connection status
  useEffect(() => {
    console.log('[NotificationContext] WebSocket connection status changed:', isConnected);
  }, [isConnected]);

  useEffect(() => {
    // Handle incoming notifications
    const cleanup = addMessageHandler((data) => {
      console.log('[NotificationContext] Received message:', data.type, data);
      switch (data.type) {
        case 'notifications':
          console.log('[NotificationContext] Setting notifications:', data.notifications);
          setNotifications(data.notifications || []);
          updateUnreadCount(data.notifications || []);
          break;
        case 'new_notification':
          console.log('[NotificationContext] New notification received:', data.notification);
          setNotifications(prev => {
            const updated = [...prev, data.notification];
            updateUnreadCount(updated);
            return updated;
          });
          
          // Show browser notification
          showBrowserNotification(data.notification);
          break;
        default:
          break;
      }
    });

    return cleanup;
  }, [addMessageHandler]);

  const updateUnreadCount = (notifications) => {
    const unread = notifications.filter(n => !n.read).length;
    setUnreadCount(unread);
  };

  const showBrowserNotification = (notification) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      const browserNotification = new Notification('Quiz Game', {
        body: notification.message,
        icon: '/favicon.ico',
        tag: notification.id,
        requireInteraction: false
      });

      // Auto-close after 5 seconds
      setTimeout(() => {
        browserNotification.close();
      }, 5000);

      // Handle click to focus window
      browserNotification.onclick = () => {
        window.focus();
        browserNotification.close();
      };
    }
  };

  const markAsRead = (notificationId) => {
    setNotifications(prev => {
      const updated = prev.map(n => 
        n.id === notificationId ? { ...n, read: true } : n
      );
      updateUnreadCount(updated);
      return updated;
    });

    // Notify server
    sendMessage({ type: 'mark_notification_read', notificationId });
  };

  const removeNotification = (notificationId) => {
    setNotifications(prev => {
      const updated = prev.filter(n => n.id !== notificationId);
      updateUnreadCount(updated);
      return updated;
    });
  };

  const value = {
    notifications,
    unreadCount,
    markAsRead,
    removeNotification,
    browserNotificationPermission,
    showBrowserNotification
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};
