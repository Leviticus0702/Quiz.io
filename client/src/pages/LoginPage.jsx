import React, { useState, useEffect } from 'react'
import styles from './LoginPage.module.scss'
import { FaX } from 'react-icons/fa6'
import LoginForm from '../components/forms/LoginForm'
import SignupForm from '../components/forms/SignupForm'
import { isLoggedIn } from '../services/api'

const LoginPage = () => {
  const [loggedIn, setLoggedIn] = useState(false);
  const queryParams = new URLSearchParams(window.location.search);
  const showParam = queryParams.get('show')?.toLocaleLowerCase();
  const [showSignup, setShowSignup] = useState(showParam && showParam === 'signup');

  // Update URL query param when toggling forms (this improves seperating page states)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const newShowParam = showSignup ? 'signup' : 'login';
    if (params.get('show') !== newShowParam) {
      params.set('show', newShowParam);
      const newUrl = `${window.location.pathname}?${params.toString()}`;
      window.history.replaceState({}, '', newUrl);
    }
  }, [showSignup])

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setLoggedIn(false);
          return;
        }
        
        const isAuth = await isLoggedIn();
        setLoggedIn(isAuth);
        if (isAuth) {
          window.location.href = '/';
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        localStorage.removeItem('token');
        setLoggedIn(false);
      }
    };

    checkAuth();
  }, [])

  return (
    <div className={styles.loginPage}>
      <div className={`${styles.formsContainer} ${showSignup ? styles.left : ''}`}>
        <div className={styles.loginForm}>
          <h1>Login</h1>
          <span 
            className={styles.link}
            onClick={() => setShowSignup(true)}
          >{"Create account >"}</span>
          <div className={styles.form}>
            <LoginForm />
          </div>
        </div>
        <div className={styles.signupForm}>
          <h1>Sign Up</h1>
          <span 
            className={styles.link}
            onClick={() => setShowSignup(false)}
          >{"< Already have an account"}</span>
          <div className={styles.form}>
            <SignupForm />
          </div>
        </div>
        <div className={`${styles.slider} ${showSignup ? styles.left : ''}`}></div>
      </div>
    </div>
  )
}

export default LoginPage
