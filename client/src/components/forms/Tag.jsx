import React from 'react'
import { FaX } from 'react-icons/fa6'
import styles from './Tag.module.scss'

/**
 * Simple wrapper for <span> elements with a cancel button functionality.
 * This acts as a tag, with the option to add a onCancel button.
 */
const Tag = ({ text, onCancel = null, className='' }) => {
  return (
    <div className={`${styles.tag} ${className}`} onClick={(e) => e.stopPropagation()}>
      <span className={styles.text}>{ text }</span>
      { onCancel && <button className={styles.cancel} onClick={(e) => {
          e.stopPropagation()
          onCancel()
        }}
        ><FaX className={styles.icon} /></button> 
      }
    </div>
  )
}

export default Tag
