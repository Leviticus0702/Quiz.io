import React from 'react'
import styles from './Button.module.scss'

/**
 * Generic wrapper for button to conform to design style
 * @param {*} param0 
 * @returns 
 */
const Button = ({ text, onClick, disabled = false }) => {
  return (
    <div className={styles.buttonContainer}>
      <button className={styles.button} disabled={disabled} onClick={(e) => {
        e.preventDefault();
        if (!disabled) {
          onClick();
        }
      }} >{text}</button>
    </div>
  )
}

export default Button
