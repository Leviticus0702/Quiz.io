import React from 'react'
import styles from './ListItem.module.scss'

const ListItem = ({ className, children, ...props }) => {
  return (
    <div className={`${styles.listItem} ${className}`} {...props}>
      {children}
    </div>
  )
}

export default ListItem
