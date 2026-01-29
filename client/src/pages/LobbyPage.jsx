import React, { useState, useEffect } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import styles from './LobbyPage.module.scss'
import useWebSocket from '../hooks/useWebSocket'
import Loader from '../components/icons/Loader'
import { FaCheck, FaCircle, FaRegCircle } from 'react-icons/fa6'

const LobbyPage = () => {
  const { matchId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const isCreator = location.state?.isCreator || false
  
  const [players, setPlayers] = useState([])
  const [countdown, setCountdown] = useState(null)
  const [allReady, setAllReady] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [connectionStatus, setConnectionStatus] = useState('Connecting...')
  
  const { isConnected, sendMessage, addMessageHandler, disconnect } = useWebSocket(matchId, 'lobby')

  // Get current user info
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        const userData = { id: payload.id, username: payload.username }
        setCurrentUser(userData)
        console.log('[Lobby] Current user:', userData)
      } catch (err) {
        console.error('[Lobby] Error parsing token:', err)
      }
    }
  }, [])

  // Update connection status display
  useEffect(() => {
    if (isConnected) {
      setConnectionStatus('Connected')
    } else {
      setConnectionStatus('Connecting...')
    }
  }, [isConnected])

  // Handle WebSocket messages
  useEffect(() => {
    if (!isConnected) {
      console.log('[Lobby] Waiting for connection...')
      return
    }

    console.log('[Lobby] Setting up message handlers')
    
    const cleanup = addMessageHandler((message) => {
      console.log('[Lobby] Received message:', message.type, message)

      switch (message.type) {
        case 'connected':
          console.log('[Lobby] WebSocket connected, joining lobby...')
          // Send join_lobby message after connection is confirmed
          setTimeout(() => {
            sendMessage({
              type: 'join_lobby',
              matchId: matchId
            })
          }, 100)
          break

        case 'lobby_state':
          console.log('[Lobby] Received lobby state:', message.players)
          setPlayers(message.players || [])
          break

        case 'player_joined':
          console.log('[Lobby] Player joined:', message.player)
          setPlayers(prev => {
            // Check if player already exists
            if (prev.some(p => p.id === message.player.id)) {
              return prev
            }
            return [...prev, message.player]
          })
          break

        case 'player_left':
          console.log('[Lobby] Player left:', message.playerId)
          setPlayers(prev => prev.filter(p => p.id !== message.playerId))
          break

        case 'player_ready':
          console.log('[Lobby] Player ready status changed:', message.playerId, message.ready)
          setPlayers(prev => prev.map(p => 
            p.id === message.playerId 
              ? { ...p, ready: message.ready }
              : p
          ))
          break

        case 'all_players_ready':
          console.log('[Lobby] All players ready!')
          setAllReady(true)
          break

        case 'match_starting':
          { console.log('[Lobby] Match starting in', message.countdown, 'seconds')
          setCountdown(message.countdown)
          let count = message.countdown
          const interval = setInterval(() => {
            count--
            setCountdown(count)
            if (count <= 0) {
              clearInterval(interval)
              console.log('[Lobby] Navigating to match page...')
              navigate(`/match/${matchId}`, { 
                replace: true,
                state: { fromLobby: true }
              })
            }
          }, 1000)
          break }

        case 'error':
          console.error('[Lobby] Error:', message.message)
          alert(message.message)
          break

        default:
          console.log('[Lobby] Unknown message type:', message.type)
          break
      }
    })

    return cleanup
  }, [isConnected, addMessageHandler, matchId, navigate, sendMessage])

  const handleToggleReady = () => {
    if (!isConnected) {
      alert('Not connected to server')
      return
    }

    console.log('[Lobby] Toggling ready status')
    sendMessage({
      type: 'player_ready',
      matchId
    })
  }

  const handleStartMatch = () => {
    if (!isCreator) {
      alert('Only the match creator can start the game')
      return
    }

    if (!isConnected) {
      alert('Not connected to server')
      return
    }

    if (players.length === 0) {
      alert('No players in lobby')
      return
    }
    
    console.log('[Lobby] Starting match...')
    sendMessage({
      type: 'start_match',
      matchId
    })
  }

  const handleLeaveLobby = () => {
    console.log('[Lobby] Leaving lobby...')
    if (isConnected) {
      sendMessage({
        type: 'leave_lobby',
        matchId
      })
    }
    disconnect()
    navigate('/')
  }

  const currentPlayerReady = players.find(p => p.id === currentUser?.id)?.ready || false

  return (
    <div className={styles.lobbyContainer}>
      <div className={styles.lobbyCard}>
        <div className={styles.lobbyHeader}>
          <h1 className={styles.title}>Match Lobby</h1>
          <div className={styles.connectionStatus}>
            {isConnected ? (
              <span className={styles.connected}><FaCircle /> {connectionStatus}</span>
            ) : (
              <span className={styles.disconnected}><FaRegCircle /> {connectionStatus}</span>
            )}
          </div>
        </div>

        {/* Debug info - Remove in production */}
        {process.env.NODE_ENV === 'development' && (
          <div style={{ 
            padding: '10px', 
            background: 'rgba(0,0,0,0.3)', 
            margin: '10px',
            fontSize: '12px',
            color: 'white'
          }}>
            <div>Match ID: {matchId}</div>
            <div>Current User: {currentUser?.username || 'Loading...'}</div>
            <div>Is Creator: {isCreator ? 'Yes' : 'No'}</div>
            <div>Connection: {isConnected ? 'Connected' : 'Disconnected'}</div>
            <div>Players: {players.length}</div>
          </div>
        )}

        {countdown !== null && (
          <div className={styles.countdownOverlay}>
            <Loader className={styles.loader} />
            <h2>Match Starting in {countdown}</h2>
          </div>
        )}

        <div className={styles.playersSection}>
          <h2 className={styles.sectionTitle}>
            Players ({players.length})
          </h2>
          
          {players.length === 0 ? (
            <div style={{ 
              padding: '20px', 
              textAlign: 'center', 
              color: '#888' 
            }}>
              Waiting for players to join...
            </div>
          ) : (
            <div className={styles.playersList}>
              {players.map((player) => (
                <div 
                  key={player.id} 
                  className={`${styles.playerCard} ${player.ready ? styles.ready : ''}`}
                >
                  <img 
                    src={player.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${player.username}`}
                    alt={player.username}
                    className={styles.avatar}
                  />
                  <div className={styles.playerInfo}>
                    <span className={styles.username}>{player.username}</span>
                    {player.id === currentUser?.id && (
                      <span className={styles.youBadge}>(You)</span>
                    )}
                  </div>
                  <div className={styles.readyStatus}>
                    {player.ready ? (
                      <span className={styles.readyBadge}><FaCheck /> Ready</span>
                    ) : (
                      <span className={styles.notReadyBadge}>Not Ready</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styles.lobbyActions}>
          <button 
            className={`${styles.button} ${styles.readyButton} ${currentPlayerReady ? styles.ready : ''}`}
            onClick={handleToggleReady}
            disabled={countdown !== null || !isConnected}
          >
            {currentPlayerReady ? 'Not Ready' : 'Ready Up'}
          </button>

          {isCreator && (
            <button 
              className={`${styles.button} ${styles.startButton}`}
              onClick={handleStartMatch}
              disabled={!allReady || players.length === 0 || countdown !== null || !isConnected}
              title={!isConnected ? 'Not connected to server' : ''}
            >
              {allReady ? 'Start Match Now' : 'Waiting for Players...'}
            </button>
          )}

          <button 
            className={`${styles.button} ${styles.leaveButton}`}
            onClick={handleLeaveLobby}
            disabled={countdown !== null}
          >
            Leave Lobby
          </button>
        </div>
      </div>
    </div>
  )
}

export default LobbyPage