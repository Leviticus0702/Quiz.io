import React, { useEffect, useState } from 'react'
import styles from './OnlineUsers.module.scss'
import { FaCircle, FaGamepad, FaUserSlash, FaDoorOpen } from 'react-icons/fa6'
import ListItem from '../cards/ListItem'
import UserAvatar from './UserAvatar'
import { getAllUsers } from '../../services/api'

const icons = {
  online: <FaCircle className={styles.icon} />,
  'in-game': <FaGamepad className={styles.icon} />,
  'in-lobby': <FaDoorOpen className={styles.icon} />,
  offline: <FaUserSlash className={styles.icon} />,
}

const statusLabels = {
  online: 'Online',
  'in-game': 'In Game',
  'in-lobby': 'In Lobby',
  offline: 'Offline'
}

const OnlineUsers = () => {
  // const { onlineUsers, isConnected } = useOnlineUsers();
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await getAllUsers();
        
        if (response.success) {
          // Map users to include status (for now, set all as online)
          // In a real implementation, you'd get this from WebSocket or a status endpoint
          const usersWithStatus = response.data.map(user => ({
            username: user.username,
            avatar: user.avatar,
            status: 'online', // Default status - could be enhanced with WebSocket
            userId: user.id
          }));
          
          setOnlineUsers(usersWithStatus);
        }
      } catch (err) {
        console.error('Error fetching users:', err);
        setOnlineUsers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();

    // Optional: Set up polling to refresh user list every 30 seconds
    const interval = setInterval(fetchUsers, 30000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className={styles.onlineUsersContainer}>
        <div className={styles.loading}>Connecting...</div>
      </div>
    );
  }

  if (onlineUsers.length === 0) {
    return (
      <div className={styles.onlineUsersContainer}>
        <div className={styles.emptyState}>No users online</div>
      </div>
    );
  }

  // Sort users by status: in-game, in-lobby, online
  const sortedUsers = [...onlineUsers].sort((a, b) => {
    const statusOrder = { 'in-game': 0, 'in-lobby': 1, 'online': 2 };
    return (statusOrder[a.status] || 2) - (statusOrder[b.status] || 2);
  });

  return (
    <div className={styles.onlineUsersContainer}>
      {onlineUsers.map((user, index) => (
        <ListItem key={user.userId || index}>
          <div className={styles.userInfo}>
            <UserAvatar 
              avatarString={user.avatar} 
              username={user.username}
              className={styles.avatar}
            />
            <div className={styles.username}>{user.username}</div>
          </div>
          <div className={`${styles.status} ${styles[user.status.replace('-', '')]}`}>
            {statusLabels[user.status] || user.status}
            {icons[user.status] || icons.online}
          </div>
        </ListItem>
      ))}
    </div>
  )
}

export default OnlineUsers