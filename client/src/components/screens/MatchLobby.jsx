import React from 'react'
import styles from './MatchLobby.module.scss'
import DashboardCard from '../cards/DashboardCard';
import Difficulty from '../icons/Difficulty';
import UserCard from '../cards/UserCard';
import Timer from '../game/Timer';

const MatchLobby = () => {
  return (
    <DashboardCard className={styles.container}>
      <Timer current={20} total={60} />
      <div className={styles.header}>
        <h2 className={styles.title}>Match Lobby: </h2>
        <h2 className={styles.name}>Match Name</h2>
      </div>
      <div className={styles.difficulty}>
        <Difficulty rating={2}/>
      </div>
      <div className={styles.line}></div>
      <div className={styles.details}>
        <div className={styles.item}>
          <span className={styles.value}>3</span>
          <span className={styles.label}>Round</span>
        </div>
        <div className={styles.item}>
          <span className={styles.value}>20s</span>
          <span className={styles.label}>Time per Question</span>
        </div>
        <div className={styles.item}>
          <span className={styles.value}>5/10</span>
          <span className={styles.label}>Waiting on Players</span>
        </div>
      </div>
      <div className={styles.line}></div>
      <div className={styles.playerGrid}>
        <UserCard />
        <UserCard />
        <UserCard />
        <UserCard />
        <UserCard />
      </div>
    </DashboardCard>
  )
}

export default MatchLobby
