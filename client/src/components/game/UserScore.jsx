import React, { useState } from 'react'
import styles from './UserScore.module.scss'
import Rank from '../icons/Rank'

        // <div className='flex flex-row justify-center items-center rounded-md bg-gray-800 w-auto h-1/2 ml-10 mr-auto gap-2 p-4'>
        //   {rank && <Rank level={rank} className={'w-8 h-8 mr-2'} />}
        //   <div>
        //     <div className='text-sm'>Tour Score</div>
        //     <div className='text-lg font-bold'>1200</div>
        //   </div>
        // </div>

const UserScore = ({ className, score=0, rank=1 }) => {
  return (
    <div className={`${styles.userScoreContainer} ${className}`}>
      {rank <= 2 ? 
        <Rank className={styles.rankIcon} level={rank} />
      : null}
      <div className={styles.scoreDetails}>
        <div className={styles.scoreLabel}>Tour Score</div>
        <div className={styles.scoreValue}>{score}</div>
      </div>
    </div>
  )
}

export default UserScore
