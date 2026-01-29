import React from 'react'
import styles from './UserCard.module.scss'
import Avatar from '../../assets/avatar.png';

const UserCard = () => {
  return (
    <div className={styles.container}>
      <div className={styles.avatar}>
        <img src={Avatar} alt="User Avatar" className={styles.image} />
      </div>
      <h3 className={styles.username}>Username</h3>
    </div>
  )
}

export default UserCard
