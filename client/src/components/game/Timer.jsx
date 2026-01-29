import React from 'react'
import styles from './Timer.module.scss'

const Timer = ({ current, total }) => {
  return (
    <>
      <div 
        className={styles.timerBar}
        style={{
          '--progress': `${(current / total) * 100}%`
        }}
      ></div>
      <div className={styles.timerLabel}>
        {Math.floor(current / 60)}:{current % 60 < 10 ? `0${current % 60}` : current % 60}
      </div>
    </>
  )
}

export default Timer
