import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../../services/api'
import TextInput from './inputs/TextInput'
import PasswordInput from './inputs/PasswordInput'
import Button from './inputs/Button'
import styles from './LoginForm.module.scss'
import { use } from 'react'

const LoginForm = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [errorFields, setErrorFields] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError('');
    setErrorFields({});

    if (!username || !password) {
      setError('Please fill in all fields');
      setErrorFields({
        username: !username,
        password: !password
      });
      return;
    }

    setLoading(true);

    try {
      const data = await login(username, password);
      
      // Store token
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
      
      // Redirect to home
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const enterToSubmit = (e) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  }

  return (
    <div className={styles.loginForm}>
      {error && 
        <div className={styles.error}>
          <span className={styles.text}>{error}</span>
        </div>
      } 
      <TextInput label={"Username"} text={username} setText={setUsername} placeholder="Username" error={errorFields?.username} />
      <PasswordInput label={"Password"} password={password} setPassword={setPassword} placeholder="Password" error={errorFields?.password} />
      <Button onClick={handleLogin} text={loading ? "Logging in..." : "Login"} disabled={loading} />
    </div>
  )
}

export default LoginForm