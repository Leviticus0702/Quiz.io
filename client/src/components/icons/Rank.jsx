import React from 'react'
import { GiRank1, GiRank2, GiRank3 } from 'react-icons/gi';
import styles from './Rank.module.scss'

const Rank = ({ level, className }) => {
  return (
    <>
      {level === 1 && 
        <GiRank3 className={`${styles.gold} ${className}`}/>
      }{level === 2 && 
        <GiRank2 className={`${styles.silver} ${className}`} />
      }{level === 3 && 
        <GiRank1 className={`${styles.bronze} ${className}`}/>
      }
    </>
  )
}

export default Rank
