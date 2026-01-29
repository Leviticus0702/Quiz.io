import React from 'react'
import styles from './Loader.module.scss'
import { FaCircle } from 'react-icons/fa6'

const Loader = ({ className, duration = 3 }) => {
  const delay = duration / 12;

  return (
    <div 
      className={`${styles.loaderContainer} ${className}`}
      style={{ width: 'auto '}}
    >
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className={styles.loaderItem}>
          <div 
            className={styles.dot}
            style={{ 
              animationDelay: `${index * delay}s`, 
              animationDuration: `${duration}s`
            }} 
          />
        </div>
      ))}
    </div>
  )
}

export default Loader
