import React, { useEffect, useState, useRef } from 'react'
import { FaBell, FaCheck } from 'react-icons/fa6'
import styles from './Notification.module.scss'
import { useNotifications } from '../../contexts/NotificationContext'

// Custom hook to skip first run
const useUpdateEffect = (effect, deps) => {
  const isFirstRender = useRef(true);
  const prevDepsRef = useRef();

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      prevDepsRef.current = deps;
      return;
    }
    
    // Only run if deps actually changed
    const hasChanged = !prevDepsRef.current || 
      deps.some((dep, index) => dep !== prevDepsRef.current[index]);
    
    if (hasChanged) {
      prevDepsRef.current = deps;
      return effect();
    }
  }, deps);
};

const Notification = () => {
  const { notifications, unreadCount, markAsRead, removeNotification } = useNotifications();
  const [notificationPreview, setNotificationPreview] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);

  // Debug logging
  console.log('[Notification Component] Notifications:', notifications);
  console.log('[Notification Component] Unread count:', unreadCount);
  console.log('[Notification Component] Notification count:', notifications.length);

  const handleBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setShowNotifications(false);
    }
  };

  useUpdateEffect(() => {
    if (notifications.length > 0) {
      const latestUnread = notifications.filter(n => !n.read).pop();
      if (latestUnread) {
        setNotificationPreview(latestUnread);
        setTimeout(() => {
          setNotificationPreview(null);
        }, 5000);
      }
    }
  }, [notifications]);

  return (
    <div 
      className={styles.notificationContainer}
      onBlur={handleBlur}
      tabIndex={0}
    >
      <div 
        className={styles.header} 
        onClick={() => setShowNotifications(!showNotifications)}
      >
        <div className={`${styles.preview} ${notificationPreview ? styles.show : ''}`}>
          {notificationPreview ? notificationPreview.message : ''}
        </div>
        <div className={styles.notificationCount}>
          {unreadCount}
        </div>
        <FaBell className={`${styles.bellIcon} ${unreadCount > 0 ? styles.hasNotifications : ''}`} />
      </div>
      <div className={`${styles.notificationList} ${showNotifications ? styles.show : ''}`}>
        {notifications.length === 0 ? (
          <div className={styles.noNotifications}>No notifications</div>
        ) : (
          notifications.map(notification => (
            <div key={notification.id} className={`${styles.notificationItem} ${notification.read ? styles.read : styles.unread}`}>
              {notification.message}
              <FaCheck className={styles.readIcon} onClick={() => {
                removeNotification(notification.id);
              }} />
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Notification
