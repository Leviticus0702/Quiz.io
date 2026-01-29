import React from 'react'
import styles from './DashboardCard.module.scss'

const DashboardCard = ({ className, children }) => {
  return (
    <div className={`${styles.dashboardCard} ${className}`}>
      {children}
    </div>
  )
}

export default DashboardCard
