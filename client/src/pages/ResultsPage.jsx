import React, { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import styles from './ResultsPage.module.scss'
import Rank from '../components/icons/Rank'
import DashboardCard from '../components/cards/DashboardCard'
import LeaderboardShort from '../components/game/LeaderboardShort'
import UserAvatar from '../components/userInfo/UserAvatar'

const ResultsPage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const matchId = searchParams.get('matchId')
  
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [matchResults, setMatchResults] = useState(null)
  const [finalScores, setFinalScores] = useState([])

  useEffect(() => {
    const fetchMatchResults = async () => {
      if (!matchId) {
        setError('No match ID provided')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const token = localStorage.getItem('token')
        
        if (!token) {
          setError('No authentication token')
          setLoading(false)
          return
        }

        const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'
        const response = await fetch(`${API_BASE}/matches/${matchId}/results`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          credentials: 'include'
        })

        if (!response.ok) {
          throw new Error('Failed to fetch match results')
        }

        const data = await response.json()
        console.log('[ResultsPage] Match results:', data)
        console.log('[ResultsPage] Participants with avatars:', data.participants.map(p => ({
          username: p.user.username,
          avatar: p.user.avatar
        })))
        
        setMatchResults(data)
        
        // Format scores for leaderboard
        const formattedScores = data.participants.map((p, index) => ({
          rank: index + 1,
          username: p.user.username,
          score: p.score,
          avatar: p.user.avatar
        }))
        
        setFinalScores(formattedScores)
        setLoading(false)

      } catch (err) {
        console.error('[ResultsPage] Error fetching results:', err)
        setError(err.message)
        setLoading(false)
      }
    }

    fetchMatchResults()
  }, [matchId])

  if (loading) {
    return (
      <div className={styles.resultsPage}>
        <DashboardCard className={styles.resultsContainer}>
          <div style={{ padding: '2rem', textAlign: 'center' }}>
            Loading results...
          </div>
        </DashboardCard>
      </div>
    )
  }

  if (error) {
    return (
      <div className={styles.resultsPage}>
        <DashboardCard className={styles.resultsContainer}>
          <div className={styles.header}>
            <button className={styles.backButton} onClick={() => navigate('/')}>
              Go to Home
            </button>
          </div>
          <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>
            Error: {error}
          </div>
        </DashboardCard>
      </div>
    )
  }

  // Get top 3 players for podium
  const topThree = finalScores.slice(0, 3)
  const firstPlace = topThree[0]
  const secondPlace = topThree[1]
  const thirdPlace = topThree[2]

  return (
    <div className={styles.resultsPage}>
      <DashboardCard className={styles.resultsContainer}>
        <div className={styles.header}>
          <h1 className={styles.matchTitle}>{matchResults?.title || 'Match Results'}</h1>
          <button className={styles.backButton} onClick={() => navigate('/')}>
            Go to Home
          </button>
        </div>
        
        <div className={styles.podiumContainer}>
          <div className={styles.podium}>
            {/* Second Place */}
            {secondPlace && (
              <div className={`${styles.secondPlace} ${styles.podiumPlace}`}>
                <Rank level={2} className={styles.rankIcon} />
                <div className={styles.avatarPlaceholder}>
                  <UserAvatar 
                    avatarString={secondPlace.avatar} 
                    username={secondPlace.username} 
                  />
                </div>
                <div className={styles.score}>{secondPlace.score} pts</div>
                <div className={styles.username}>{secondPlace.username}</div>
              </div>
            )}

            {/* First Place */}
            {firstPlace && (
              <div className={`${styles.firstPlace} ${styles.podiumPlace}`}>
                <Rank level={1} className={styles.rankIcon} />
                <div className={styles.avatarPlaceholder}>
                  <UserAvatar 
                    avatarString={firstPlace.avatar} 
                    username={firstPlace.username} 
                  />
                </div>
                <div className={styles.score}>{firstPlace.score} pts</div>
                <div className={styles.username}>{firstPlace.username}</div>
              </div>
            )}

            {/* Third Place */}
            {thirdPlace && (
              <div className={`${styles.thirdPlace} ${styles.podiumPlace}`}>
                <Rank level={3} className={styles.rankIcon} />
                <div className={styles.avatarPlaceholder}>
                  <UserAvatar 
                    avatarString={thirdPlace.avatar} 
                    username={thirdPlace.username} 
                  />
                </div>
                <div className={styles.score}>{thirdPlace.score} pts</div>
                <div className={styles.username}>{thirdPlace.username}</div>
              </div>
            )}
          </div>
        </div>

        <LeaderboardShort 
          title='Final Leaderboard' 
          data={finalScores} 
        />

        {matchResults && (
          <div className={styles.matchStats}>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Category:</span>
              <span className={styles.statValue}>{matchResults.category?.name || 'N/A'}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Players:</span>
              <span className={styles.statValue}>{finalScores.length}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Duration:</span>
              <span className={styles.statValue}>
                {matchResults.startTime && matchResults.endTime
                  ? `${Math.round((new Date(matchResults.endTime) - new Date(matchResults.startTime)) / 1000 / 60)} min`
                  : 'N/A'}
              </span>
            </div>
          </div>
        )}
      </DashboardCard>
    </div>
  )
}

export default ResultsPage