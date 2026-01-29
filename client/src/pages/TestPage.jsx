import React, { useState } from 'react'
import { FaArrowLeft } from 'react-icons/fa6'
import styles from './TestPage.module.scss'
import CreateMatch from '../components/screens/CreateMatch'
import { useNavigate } from "react-router-dom"
import { createMatch } from '../services/api'
import { useNotifications } from '../contexts/NotificationContext'

const TestPage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedPlayers, setSelectedPlayers] = useState([])
  const [matchSettings, setMatchSettings] = useState({
    title: '',
    categories: [],
    questionCount: 10,
    timePerQuestion: 20
  })
  const { showBrowserNotification, browserNotificationPermission } = useNotifications()

  const back = () => {
    window.history.back()
  }

  const testNotification = () => {
    const testNotification = {
      id: Date.now(),
      message: 'Test notification - this is working!',
      type: 'success',
      timestamp: new Date().toISOString(),
      read: false
    };
    showBrowserNotification(testNotification);
  }

  const testServerNotification = async () => {
    try {
      // Trigger a server-side notification by updating avatar
      const response = await fetch('/api/users/avatar', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ avatarSkinRef: 'avatar=1;skin=1' })
      });
      
      if (response.ok) {
        console.log('Server notification triggered');
      } else {
        console.error('Failed to trigger server notification');
      }
    } catch (error) {
      console.error('Error triggering server notification:', error);
    }
  }

  const testDirectNotification = () => {
    // Test direct notification to the context
    const { showBrowserNotification } = useNotifications();
    const testNotification = {
      id: Date.now(),
      message: 'Direct test notification - this should appear in the UI!',
      type: 'success',
      timestamp: new Date().toISOString(),
      read: false
    };
    showBrowserNotification(testNotification);
  }

  const handleCreateMatch = async () => {
    try {
      setLoading(true)
      setError(null)

      console.log('Creating match with settings:', matchSettings)
      console.log('Selected players:', selectedPlayers)

      // Validate match settings
      if (!matchSettings.title || matchSettings.title.trim() === '') {
        setError('Please enter a match title')
        setLoading(false)
        return
      }

      if (matchSettings.categories.length === 0) {
        setError('Please select at least one category')
        setLoading(false)
        return
      }

      if (selectedPlayers.length === 0) {
        setError('Please select at least one player')
        setLoading(false)
        return
      }

      // Create match on server
      console.log('Sending match creation request...')
      const response = await createMatch({
        title: matchSettings.title,
        categories: matchSettings.categories,
        questionCount: matchSettings.questionCount,
        timePerQuestion: matchSettings.timePerQuestion,
        invitedPlayers: selectedPlayers.map(p => p.id)
      })

      console.log('Match created successfully:', response)

      // Navigate to lobby with match ID
      console.log('Navigating to lobby:', `/lobby/${response.matchId}`)
      navigate(`/lobby/${response.matchId}`, { 
        state: { 
          matchData: response,
          isCreator: true 
        } 
      })

    } catch (err) {
      console.error('Error creating match:', err)
      setError(err.message || 'Failed to create match')
      setLoading(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.iconContainer} onClick={back}>
        <FaArrowLeft className={styles.icon} />
      </div>
      
      {error && (
        <div className={styles.errorBanner}>
          {error}
        </div>
      )}
      
      <div style={{ padding: '20px', background: 'rgba(0,0,0,0.3)', margin: '10px', borderRadius: '8px' }}>
        <h3>Notification Test</h3>
        <p>Browser notification permission: {browserNotificationPermission}</p>
        <button 
          onClick={testNotification}
          style={{ 
            padding: '10px 20px', 
            background: '#4CAF50', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer',
            marginRight: '10px'
          }}
        >
          Test Browser Notification
        </button>
        <button 
          onClick={testServerNotification}
          style={{ 
            padding: '10px 20px', 
            background: '#2196F3', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Test Server Notification
        </button>
      </div>
      
      <CreateMatch 
        selectedPlayers={selectedPlayers}
        setSelectedPlayers={setSelectedPlayers}
        matchSettings={matchSettings}
        setMatchSettings={setMatchSettings}
        onCreateMatch={handleCreateMatch}
        loading={loading}
      />
    </div>
  )
}

export default TestPage