import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signup } from '../../services/api'
import TextInput from './inputs/TextInput'
import PasswordInput from './inputs/PasswordInput'
import Button from './inputs/Button'
import styles from './SignupForm.module.scss'

const SignupForm = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [errorFields, setErrorFields] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async () => {
    setError('');
    setErrorFields({});


    // Validate all fields filled
    if (!username || !email || !password) {
      setError('Please fill in all fields');
      return;
    }

    // Validate passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setErrorFields({
        password: true, confirmPassword: true
      });
      return;
    }

    // Validate all fields filled
    if (!username || !email || !password) {
      setError('Please fill in all fields');
      setErrorFields({
        username: !username,
        email: !email,
        password: !password,
        confirmPassword: !confirmPassword
      });
      return;
    }

    setLoading(true);

    try {
      const data = await signup(username, email, password);
      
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
      handleSignup();
    }
  }

  return (
    <div className={styles.signupForm}>
      {error && 
        <div className={styles.error}>
          <span className={styles.text}>{error}</span>
        </div>
      } 
      <TextInput label={"Username"} placeholder="Username" text={username} setText={setUsername} error={errorFields?.username} />
      <TextInput label={"Email"} placeholder="Email" text={email} setText={setEmail} error={errorFields?.email} />
      <PasswordInput label={"Password"} placeholder="Password" password={password} setPassword={setPassword} error={errorFields?.password} />
      <PasswordInput label={"Confirm Password"} placeholder="Confirm Password" password={confirmPassword} setPassword={setConfirmPassword} error={errorFields?.confirmPassword} />
      <Button onClick={handleSignup} text={loading ? "Creating account..." : "Sign Up"} disabled={loading} />
    </div>
  )
}

export default SignupForm