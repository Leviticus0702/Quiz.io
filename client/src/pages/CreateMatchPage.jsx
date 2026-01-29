import React, { useState, useEffect } from 'react'
import { FaArrowLeft } from 'react-icons/fa6'
import styles from './CreateMatchPage.module.scss'
import { useNavigate } from "react-router-dom"
import { createMatch, getAvailableUsers } from '../services/api'
import { FaEarthAfrica, FaCheck, FaArrowRight } from 'react-icons/fa6'
import UserAvatar from '../components/userInfo/UserAvatar'

const CreateMatchPage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedPlayers, setSelectedPlayers] = useState([])
  const [matchSettings, setMatchSettings] = useState({
    title: '',
    categories: [],
    questionCount: 20, // 4 categories × 5 questions = 20 total
    timePerQuestion: 20,
    isPublic: false
  })
  const [availableUsers, setAvailableUsers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loadingUsers, setLoadingUsers] = useState(true)

  const categories = [
    'History',
    'Science',
    'Geography',
    'Literature',
    'Sports',
    'Entertainment',
    'Art',
    'Technology'
  ]

  // Fetch users on mount
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoadingUsers(true)
        const response = await getAvailableUsers()
        if (response.success) {
          const token = localStorage.getItem('token')
          let currentUserId = null
          if (token) {
            const payload = JSON.parse(atob(token.split('.')[1]))
            currentUserId = payload.id
          }
          
          const users = response.data
            .filter(user => user.id !== currentUserId)
            .map(user => ({
              id: user.id,
              username: user.username,
              avatar: user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`
            }))
          
          setAvailableUsers(users)
        }
      } catch (err) {
        console.error('Error fetching users:', err)
      } finally {
        setLoadingUsers(false)
      }
    }

    fetchUsers()
  }, [])

  const back = () => {
    window.history.back()
  }

  const handleTitleChange = (e) => {
    setMatchSettings(prev => ({ ...prev, title: e.target.value }))
  }

  const handleCategoryToggle = (category) => {
    setMatchSettings(prev => {
      const currentCategories = prev.categories
      const isSelected = currentCategories.includes(category)
      
      // If already selected, remove it
      if (isSelected) {
        return {
          ...prev,
          categories: currentCategories.filter(c => c !== category)
        }
      }
      
      // If less than 4 categories, add it
      if (currentCategories.length < 4) {
        return {
          ...prev,
          categories: [...currentCategories, category]
        }
      }
      
      // If already 4 categories, show alert
      setError('You can only select exactly 4 categories')
      setTimeout(() => setError(null), 3000)
      return prev
    })
  }

  const handlePlayerToggle = (user) => {
    setSelectedPlayers(prev => {
      const isSelected = prev.some(p => p.id === user.id)
      return isSelected
        ? prev.filter(p => p.id !== user.id)
        : [...prev, user]
    })
  }

  const handlePublicToggle = () => {
    setMatchSettings(prev => ({ ...prev, isPublic: !prev.isPublic }))
  }

  const filteredUsers = availableUsers.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleCreateMatch = async () => {
  try {
    setLoading(true)
    setError(null)

    console.log('Creating match with settings:', matchSettings)
    console.log('Selected players:', selectedPlayers)

    if (!matchSettings.title || matchSettings.title.trim() === '') {
      setError('Please enter a match title')
      setLoading(false)
      return
    }

    // IMPORTANT: Validate exactly 4 categories
    if (matchSettings.categories.length !== 4) {
      setError('Please select exactly 4 categories')
      setLoading(false)
      return
    }

    if (!matchSettings.isPublic && selectedPlayers.length === 0) {
      setError('Please select at least one player for a private match')
      setLoading(false)
      return
    }

    console.log('Sending match creation request...')
    const response = await createMatch({
      title: matchSettings.title,
      categories: matchSettings.categories,
      questionCount: 20, // 4 categories × 5 questions
      timePerQuestion: matchSettings.timePerQuestion,
      isPublic: matchSettings.isPublic,
      invitedPlayers: matchSettings.isPublic ? [] : selectedPlayers.map(p => p.id)
    })

    console.log('Match created successfully:', response)
    
    // Check if enough questions were loaded
    if (response.totalQuestions < 20) {
      console.warn(`⚠️ Only ${response.totalQuestions} questions available (expected 20)`)
      setError(`Warning: Only ${response.totalQuestions} questions available. Game may be shorter than expected.`)
      // Continue anyway but show warning
    }
    
    console.log('Navigating to lobby:', `/lobby/${response.matchId}`)
    
    // Small delay to ensure everything is ready before navigation
    await new Promise(resolve => setTimeout(resolve, 300))
    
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

  // Calculate how many more categories are needed
  const categoriesNeeded = 4 - matchSettings.categories.length

  return (
    <div className={styles.container}>
      {error && (
        <div className={styles.errorBanner}>
          {error}
        </div>
      )}
      
      {/* CreateMatch Component Inline */}
      <div className={styles.createMatchContainer}>
        <div className={styles.header}>
          <h1>Create New Match</h1>
        </div>

        <div className={styles.content}>
          {/* Match Settings */}
          <div className={styles.section}>
            <h2>Match Settings</h2>
            
            <div className={styles.inputGroup}>
              <label>Match Title</label>              
              <input
                type="text"
                value={matchSettings.title}
                onChange={handleTitleChange}
                placeholder="Enter match title..."
                className={styles.textInput}
              />
            </div>

            {/* PUBLIC/PRIVATE TOGGLE */}
            <div className={styles.inputGroup}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={matchSettings.isPublic || false}
                  onChange={handlePublicToggle}
                  className={styles.checkbox}
                />
                <span className={styles.checkboxText}>
                  Make this match public
                </span>
              </label>
              <p className={styles.helperText}>
                {matchSettings.isPublic 
                  ? 'Any user can join this match' 
                  : 'Only invited players can join this match'}
              </p>
            </div>

            <div className={styles.inputGroup}>
              <label>
                Categories (Select exactly 4)
                {categoriesNeeded > 0 && (
                  <span className={styles.categoryCounter}>
                    {categoriesNeeded} more needed
                  </span>
                )}
                {categoriesNeeded === 0 && (
                  <span className={styles.categoryCounterComplete}>
                    <FaCheck /> All 4 selected
                  </span>
                )}
              </label>
              <p className={styles.helperText}>
                Each category will have 5 questions (20 total questions)
              </p>
              <div className={styles.categoryGrid}>
                {categories.map(category => {
                  const isSelected = matchSettings.categories.includes(category)
                  const canSelect = isSelected || matchSettings.categories.length < 4
                  
                  return (
                    <button
                      key={category}
                      className={`${styles.categoryButton} ${
                        isSelected ? styles.selected : ''
                      } ${!canSelect ? styles.disabled : ''}`}
                      onClick={() => handleCategoryToggle(category)}
                      disabled={!canSelect}
                    >
                      {category}
                      {isSelected && <span className={styles.checkmark}><FaCheck /></span>}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Player Selection - Only show if NOT public */}
          {!matchSettings.isPublic && (
            <div className={styles.section}>
              <h2>Invite Players</h2>
              
              <div className={styles.inputGroup}>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search players..."
                  className={styles.searchInput}
                />
              </div>

              <div className={styles.selectedPlayers}>
                <p className={styles.selectedCount}>
                  Selected: {selectedPlayers.length} player(s)
                </p>
                {selectedPlayers.length > 0 && (
                  <div className={styles.selectedPlayersList}>
                    {selectedPlayers.map(player => (
                      <div key={player.id} className={styles.selectedPlayerChip}>
                        <UserAvatar
                          className={styles.participantAvatar}
                          username={player.username}
                        />
                        <span>{player.username}</span>
                        <button onClick={() => handlePlayerToggle(player)}>×</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={styles.playersList}>
                {loadingUsers ? (
                  <div className={styles.loading}>Loading players...</div>
                ) : filteredUsers.length === 0 ? (
                  <div className={styles.emptyState}>
                    {searchTerm ? 'No players found' : 'No available players'}
                  </div>
                ) : (
                  filteredUsers.map(user => {
                    const isSelected = selectedPlayers.some(p => p.id === user.id)
                    return (
                      <div
                        key={user.id}
                        className={`${styles.playerCard} ${isSelected ? styles.selected : ''}`}
                        onClick={() => handlePlayerToggle(user)}
                      >
                        <UserAvatar 
                          className={styles.participantAvatar} 
                          username={user.username} 
                        />
                        <span>{user.username}</span>
                        {isSelected && <div className={styles.checkmark}><FaCheck /></div>}
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          )}

          {/* Public Match Notice */}
          {matchSettings.isPublic && (
            <div className={styles.section}>
              <div className={styles.publicNotice}>
                <h3><FaEarthAfrica /> Public Match</h3>
                <p>This match will be visible to all users and anyone can join.</p>
                <p>No need to invite specific players.</p>
              </div>
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <button
            className={`${styles.backButton} ${styles.button}`}
            onClick={back}
          >
            Back to Home
          </button>
          <button
            className={`${styles.createButton} ${styles.button}`}
            onClick={handleCreateMatch}
            disabled={loading || !matchSettings.title || matchSettings.categories.length !== 4}
          >
            {loading ? 'Creating...' : 'Create Match'}<FaArrowRight />
          </button>
        </div>
      </div>
    </div>
  )
}

export default CreateMatchPage