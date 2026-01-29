import React from 'react'
import Modal from './Modal'
import styles from './Joining.module.scss'
import Loader from '../icons/Loader'

const Joining = () => {
  return (
    <Modal>
      <div className={styles.container}>
        <Loader duration={5} />
        <h2>Joining{'.'.repeat(3)}</h2>
      </div>
    </Modal>
  )
}

export default Joining
