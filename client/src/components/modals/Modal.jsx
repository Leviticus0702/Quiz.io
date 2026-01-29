import React from 'react'
import styles from './Modal.module.scss'

const Modal = ({ children, close }) => {
  const handleWrapperClick = (e) => {
    e.stopPropagation();
  }

  return (
    <div className={styles.modal} onClick={close}>
      <div className={styles.wrapper} onClick={handleWrapperClick}>
        {children}
      </div>
    </div>
  )
}

export default Modal
