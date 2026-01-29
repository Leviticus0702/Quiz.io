// CreateMatch.jsx - Add this component or update your existing one
import React, { useState, useEffect } from 'react';
import { getAvailableUsers } from '../../services/api';
import styles from './CreateMatch.module.scss';

const CreateMatch = ({ 
  selectedPlayers, 
  setSelectedPlayers, 
  matchSettings, 
  setMatchSettings,
  onCreateMatch,
  loading 
}) => {
  const [availableUsers, setAvailableUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(true);

  const categories = [
    'History',
    'Science',
    'Geography',
    'Literature',
    'Sports',
    'Entertainment',
    'Art',
    'Technology'
  ];

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoadingUsers(true);
        const response = await getAvailableUsers();
        if (response.success) {
          // Get current user ID to exclude from list
          const token = localStorage.getItem('token');
          let currentUserId = null;
          if (token) {
            const payload = JSON.parse(atob(token.split('.')[1]));
            currentUserId = payload.id;
          }
          
          // Filter out current user
          const users = response.data
            .filter(user => user.id !== currentUserId)
            .map(user => ({
              id: user.id,
              username: user.username,
              avatar: user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`
            }));
          
          setAvailableUsers(users);
        }
      } catch (err) {
        console.error('Error fetching users:', err);
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchUsers();
  }, []);

  const handleTitleChange = (e) => {
    setMatchSettings(prev => ({ ...prev, title: e.target.value }));
  };

  const handleCategoryToggle = (category) => {
    setMatchSettings(prev => {
      const categories = prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category];
      return { ...prev, categories };
    });
  };

  const handlePlayerToggle = (user) => {
    setSelectedPlayers(prev => {
      const isSelected = prev.some(p => p.id === user.id);
      return isSelected
        ? prev.filter(p => p.id !== user.id)
        : [...prev, user];
    });
  };

  const handlePublicToggle = () => {
    setMatchSettings(prev => ({ ...prev, isPublic: !prev.isPublic }));
  };

  const filteredUsers = availableUsers.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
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
            <label>Categories</label>
            <div className={styles.categoryGrid}>
              {categories.map(category => (
                <button
                  key={category}
                  className={`${styles.categoryButton} ${
                    matchSettings.categories.includes(category) ? styles.selected : ''
                  }`}
                  onClick={() => handleCategoryToggle(category)}
                >
                  {category}
                </button>
              ))}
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
                      <img src={player.avatar} alt={player.username} />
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
                  const isSelected = selectedPlayers.some(p => p.id === user.id);
                  return (
                    <div
                      key={user.id}
                      className={`${styles.playerCard} ${isSelected ? styles.selected : ''}`}
                      onClick={() => handlePlayerToggle(user)}
                    >
                      <img src={user.avatar} alt={user.username} />
                      <span>{user.username}</span>
                      {isSelected && <span className={styles.checkmark}>✓</span>}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Public Match Notice */}
        {matchSettings.isPublic && (
          <div className={styles.section}>
            <div className={styles.publicNotice}>
              <h3>🌍 Public Match</h3>
              <p>This match will be visible to all users and anyone can join.</p>
              <p>No need to invite specific players.</p>
            </div>
          </div>
        )}
      </div>

      <div className={styles.footer}>
        <button
          className={styles.createButton}
          onClick={onCreateMatch}
          disabled={loading || !matchSettings.title || matchSettings.categories.length === 0}
        >
          {loading ? 'Creating...' : 'Create Match'}
        </button>
      </div>
    </div>
  );
};

export default CreateMatch;