import React, { useEffect, useState, useMemo } from 'react'
import styles from './AvatarSmall.module.scss'
import { getCurrentUser } from '../../services/api'

const AvatarSmall = ({ className = '' }) => {
  const [avatarIndex, setAvatarIndex] = useState(0);
  const [skinIndex, setSkinIndex] = useState(0);

  const avatarUrls = useMemo(() => {
    const baseUrl = (import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:5000/api').replace(/\/api$/, '');
    return Array.from({ length: 33 }, (_, i) => `${baseUrl}/static/avatars/avatar_${i + 1}.jpg`);
  }, []);

  const skinUrls = useMemo(() => {
    const baseUrl = (import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:5000/api').replace(/\/api$/, '');
    return Array.from({ length: 11 }, (_, i) => `${baseUrl}/static/skins/skin_${i + 1}.png`);
  }, []);

  useEffect(() => {
    const fetchUserAvatar = async () => {
      try {
        const userResponse = await getCurrentUser();
        const avatarString = userResponse.user?.avatar;

        if (avatarString) {
          const match = avatarString.match(/avatar=(\d+);skin=(\d+)/);
          if (match) {
            const a = parseInt(match[1], 10);
            const s = parseInt(match[2], 10);
            if (a >= 1 && a <= avatarUrls.length) setAvatarIndex(a - 1);
            if (s >= 1 && s <= skinUrls.length) setSkinIndex(s - 1);
          }
        }
      } catch (err) {
        console.error('Error fetching user avatar:', err);
      }
    };

    fetchUserAvatar();
  }, [avatarUrls, skinUrls]);

  return (
    <div className={`${styles.avatarContainer} ${className}`}>
      <div className={styles.shadow}></div>
      <img
        src={avatarUrls[avatarIndex]}
        alt="Avatar"
        className={styles.avatarImage}
      />
      <img
        src={skinUrls[skinIndex]}
        alt="Clothes"
        className={styles.clothesImage}
      />
    </div>
  )
}

export default AvatarSmall
