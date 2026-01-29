import React from 'react'
import styles from './Checkbox.module.scss'
import { FaCheck } from "react-icons/fa";

const Checkbox = ({ className, label, checked, setChecked }) => {
  return (
    <div className={`${styles.container} ${className}`}>
      {label && <label className={styles.label}>{label}</label>}
      <div className={styles.checkbox}>
        <FaCheck 
          className={`${styles.checkIcon} ${checked ? styles.checked : ''}`} 
          onClick={() => setChecked(!checked)}
        />
      </div>
    </div>
  )
}

export default Checkbox