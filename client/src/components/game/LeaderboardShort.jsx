import React, { useEffect, useState } from 'react'
import styles from './LeaderboardShort.module.scss'
import Rank from '../icons/Rank'
import UserAvatar from '../userInfo/UserAvatar'

const LeaderboardShort = ({ title = 'Leaderboard', data = [] }) => {

  useEffect(() => {
    data.forEach((entry, index) => {
      if (!entry.hasOwnProperty('rank') || !entry.hasOwnProperty('username') || !entry.hasOwnProperty('score')) {
        console.error(`Invalid leaderboard entry at index ${index}. Entry requires 'rank', 'username', and 'score' fields:`, entry);
      }
    });
  }, [data]);

  return (
    <>
      {title && <h2 className={styles.title}>{title}</h2>}
      <div className={styles.leaderboardContainer}>
        {data.length === 0 ?
          <div className={styles.error}>No scores yet</div>
          : data.map((entry, index) => (
            <div key={index} className={styles.leaderboardEntry}>
              <div className={styles.rank}>
                {index <= 2 ? (
                  <Rank level={index+1} className={styles.rankIcon}/>
                ) : (
                  <div>{index + 1}.</div>
                )} 
              </div>
              <div className={styles.avatarContainer}>
                <UserAvatar 
                  avatarString={entry.avatar} 
                  username={entry.username}
                  className={styles.avatar}
                />
              </div>
              <div className={styles.username}>{entry.username}</div>
              <div className={styles.score}>{entry.score}</div>
            </div>
          ))
        }
      </div>
    </>
  )
}

export default LeaderboardShort
