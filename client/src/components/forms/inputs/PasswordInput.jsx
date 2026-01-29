import React, { useState } from 'react'
import styles from './PasswordInput.module.scss'
import { FaRegEye, FaRegEyeSlash } from 'react-icons/fa6'

/**
 * Custom password input component with visibility toggle.
 * @param {*} param0 
 * @returns 
 */
const PasswordInput = ({ password, setPassword, label, error, ...props }) => {
  const [showPassword, setShowPassword] = useState(false);
  
  return (
    <div className={styles.passwordContainer}>
      {label && <label className={`${styles.label} ${error ? styles.error : ''}`}>Password {error && ' *'}</label>}
      <div className={styles.inputContainer}>
        <input 
          type={showPassword ? "text" : "password"} 
          className={`${styles.passwordInput} ${error ? styles.error : ''}`}
          placeholder="Password" value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          {...props}
        />
        <button 
          type='button' 
          className={`${styles.passwordToggle} ${error ? styles.error : ''}`} 
          onClick={(e) => {
            e.stopPropagation()
            setShowPassword(!showPassword)
          }}
        >
          <FaRegEye  
            className={`${styles.passwordToggleIcon} ${showPassword ? styles.hidden : styles.visible}`} 
          />
          <FaRegEyeSlash 
            className={`${styles.passwordToggleIcon} ${showPassword ? styles.visible : styles.hidden}`} 
          />
        </button>
      </div>
    </div>
  )
}

export default PasswordInput
