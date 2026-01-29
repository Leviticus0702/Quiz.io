import React, { useState, useEffect } from 'react'
import styles from './UserStats.module.scss'
import { getUserProfile } from '../../services/api'

const UserStats = ({ date, winLoss, small }) => {
  const [userStatsData, setUserStatsData] = useState(null);
  const [loading, setLoading] = useState(true);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  useEffect(() => {
    const fetchUserStats = async () => {
      try {
        setLoading(true);
        const response = await getUserProfile();
        
        if (response.success) {
          const profile = response.profile;
          setUserStatsData({
            gamesPlayed: profile.gamesPlayed || 0,
            highestScore: profile.highestScore || 0,
            gamesWon: profile.gamesWon || 0,
            joinedDate: profile.memberSince,
            joinedDateFmt: formatDate(profile.memberSince)
          });
        }
      } catch (err) {
        console.error('Error fetching user stats:', err);
        // Set default values on error
        setUserStatsData({
          gamesPlayed: 0,
          highestScore: 0,
          gamesWon: 0,
          joinedDate: 'N/A',
          joinedDateFmt: 'N/A'
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUserStats();
  }, []);

  if (loading) {
    return (
      <div className={`${styles.userStatsContainer} ${small ? styles.small : ''}`}>
        <div className={styles.loading}>Loading stats...</div>
      </div>
    );
  }

  return (
    <div className={`${styles.userStatsContainer} ${small ? styles.small : ''}`}>
      <div className={styles.statItem}>
        <div className={styles.statValue}>{userStatsData?.gamesPlayed || 0}</div>
        <div className={styles.statLabel}>Games Played</div>
      </div>
      <div className={styles.statItem}>
        <div className={styles.statValue}>{userStatsData?.highestScore || 0}</div>
        <div className={styles.statLabel}>Highest Score</div>
      </div>
      {winLoss && (
        <div className={styles.statItem}>
          <div className={styles.statValue}>
            {userStatsData?.gamesWon || 0}
            <span className={styles.separator}>/</span>
            {userStatsData?.gamesWon !== undefined && userStatsData?.gamesPlayed !== undefined
              ? (userStatsData.gamesPlayed - userStatsData.gamesWon)
              : 0
            }
          </div>
          <div className={styles.statLabel}>Win/Loss Ratio</div>
        </div>
      )}
      {date && (
        <div className={styles.statItem}>
          <div className={styles.statValue}>{userStatsData?.joinedDateFmt || 'N/A'}</div>
          <div className={styles.statLabel}>Member Since</div>
        </div>
      )}
    </div>
  )
}

export default UserStats