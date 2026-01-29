// UserInfoShort.jsx - Updated with API integration
import React, { useState, useEffect } from 'react'
import styles from './UserInfoShort.module.scss'
import UserStats from './UserStats'
import { getCurrentUser } from '../../services/api'

const UserInfoShort = () => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const response = await getCurrentUser();
        
        if (response.success) {
          setUserData({
            ...response.user,
            joinedDateFmt: formatDate(response.user.dateJoined)
          });
        }
      } catch (err) {
        console.error('Error fetching user data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  if (loading) {
    return (
      <div className={styles.userInfoShortContainer}>
        <p className={styles.loading}>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.userInfoShortContainer}>
        <p className={styles.error}>Error loading user data</p>
      </div>
    );
  }

  return (
    <div className={styles.userInfoShortContainer}>
      <div className={styles.userDetails}>
        <h3 className={styles.username}>{userData?.username || 'N/A'}</h3>
        <p className={styles.joinedDate}>Joined on {userData?.joinedDateFmt || 'N/A'}</p>
      </div>
      <p className={styles.userEmail}>{userData?.email || 'N/A'}</p>
      <div className={styles.line}></div>
      <UserStats date={false} small winLoss />
      <div className={styles.line}></div>
    </div>
  )
}

export default UserInfoShort