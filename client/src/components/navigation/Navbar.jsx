import React from 'react'
import styles from './Navbar.module.scss'
import Notification from './Notification'
import { Link } from 'react-router'
import { FaShapes, FaArrowRightFromBracket } from 'react-icons/fa6'
import { logout } from '../../services/api'

const Navbar = () => {
  const handleLogout = async () => {
    try {
      await logout();
      // Clear any additional local state
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed:', error);
      // Even if logout fails, clear local token and redirect
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
  };

  return (
    <div className={styles.navbarContainer}>
      <div className={styles.logoContainer}>
        <Link to="/" className={styles.logoLink}>
          <FaShapes className={styles.logoIcon} />
        </Link>
      </div>
      <div className={styles.linksContainer}>
        <Link className={styles.link} to="/">Home</Link>
        <Link className={styles.link} to="/profile">Profile</Link>
        <div className={`${styles.link} ${styles.adminLinkContainer}`}>
          <Link className={styles.adminLink} to="/admin">Admin</Link>
        </div>
        <Link className={`${styles.link} ${styles.logoutLink}`} onClick={handleLogout}>
          Logout
          <FaArrowRightFromBracket className={styles.logoutIcon} />
        </Link>
        <Link className={styles.link} to="/test">Test</Link>
      </div>
      <div className={styles.notificationContainer}>
        <Notification />
      </div>
    </div>
  )
}

export default Navbar
