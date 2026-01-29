import React, { useMemo } from 'react'
import styles from './AvatarSmall.module.scss'

const UserAvatar = ({ avatarString, username, className = '' }) => {
  const avatarUrls = useMemo(() => {
    const baseUrl = (import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:5000/api').replace(/\/api$/, '');
    return Array.from({ length: 33 }, (_, i) => `${baseUrl}/static/avatars/avatar_${i + 1}.jpg`);
  }, []);

  const skinUrls = useMemo(() => {
    const baseUrl = (import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:5000/api').replace(/\/api$/, '');
    return Array.from({ length: 11 }, (_, i) => `${baseUrl}/static/skins/skin_${i + 1}.png`);
  }, []);

  const getAvatarIndices = (avatarStr) => {
    console.log('[UserAvatar] Parsing avatar string:', avatarStr, 'for user:', username);
    
    if (!avatarStr) {
      console.log('[UserAvatar] No avatar string provided, using default');
      return { avatarIndex: 0, skinIndex: 0 };
    }

    const match = avatarStr.match(/avatar=(\d+);skin=(\d+)/);
    if (match) {
      const avatarNum = parseInt(match[1], 10);
      const skinNum = parseInt(match[2], 10);
      
      const avatarIndex = Math.max(0, Math.min(avatarNum - 1, avatarUrls.length - 1));
      const skinIndex = Math.max(0, Math.min(skinNum - 1, skinUrls.length - 1));
      
      console.log('[UserAvatar] Parsed avatar:', { avatarNum, skinNum, avatarIndex, skinIndex });
      return { avatarIndex, skinIndex };
    }

    console.log('[UserAvatar] Failed to parse avatar string, using default');
    return { avatarIndex: 0, skinIndex: 0 };
  };

  const { avatarIndex, skinIndex } = getAvatarIndices(avatarString);

  return (
    <div className={`${styles.avatarContainer} ${className}`}>
      <div className={styles.shadow}></div>
      <img
        src={avatarUrls[avatarIndex]}
        alt={`${username}'s avatar`}
        className={styles.avatarImage}
      />
      <img
        src={skinUrls[skinIndex]}
        alt={`${username}'s clothes`}
        className={styles.clothesImage}
      />
    </div>
  )
}

export default UserAvatar
