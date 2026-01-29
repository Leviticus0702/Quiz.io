import React from 'react'
import styles from './GlassCard.module.scss'

const GlassCard = ({ className = '', children }) => {
  return (
    <div className={`${styles.container} ${className}`}>
      {children}
    </div>
  )
}

export default GlassCard
