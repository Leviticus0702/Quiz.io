import React from 'react'
import styles from './TextInput.module.scss'

/**
 * Simple wrapper for text input elements conforming to design style
 * @param {*} param0 
 * @returns 
 */
const TextInput = ({ className, text, setText, placeholder, label, error, ...props }) => {
  return (
    <div className={`${styles.textInputContainer} ${className}`}>
      {label && <label className={`${styles.label} ${error ? styles.error : ''}`}>{label}{error && ' *'}</label>}
      <input className={`${styles.textInput} ${error ? styles.error : ''}`} type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} {...props} />
    </div>
  )
}

export default TextInput
