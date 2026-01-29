import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAvailableMatches } from '../services/api';
import { FaArrowLeft, FaUsers, FaCrown, FaGlobe, FaLock, FaMagnifyingGlass, FaArrowDownWideShort, FaFilterCircleXmark } from 'react-icons/fa6';
import styles from './JoinMatchPage.module.scss';
import UserAvatar from '../components/userInfo/UserAvatar';

const JoinMatchPage = () => {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [filteredMatches, setFilteredMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);

  // Search, Sort, Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc' or 'desc'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState(['all']);

  useEffect(() => {
    // Get current user ID from token
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setCurrentUserId(payload.id);
      } catch (err) {
        console.error('Error parsing token:', err);
      }
    }

    fetchAvailableMatches();
  }, []);

  const fetchAvailableMatches = async () => {
    try {
      setLoading(true);
      const response = await getAvailableMatches();
      console.log('Available matches:', response);
      const matchesData = response.matches || [];
      setMatches(matchesData);
      
      // Extract unique categories
      const uniqueCategories = ['all', ...new Set(matchesData.map(m => m.category))];
      setCategories(uniqueCategories);
      
      setError(null);
    } catch (err) {
      console.error('Error fetching matches:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Apply search, sort, and filter
  useEffect(() => {
    let result = [...matches];

    // 1. Search by title
    if (searchTerm.trim()) {
      result = result.filter(match =>
        match.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 2. Filter by category
    if (selectedCategory !== 'all') {
      result = result.filter(match => match.category === selectedCategory);
    }

    // 3. Sort by last activity (createdAt is used as proxy for activity)
    result.sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      
      if (sortOrder === 'desc') {
        return dateB - dateA; // Newest first
      } else {
        return dateA - dateB; // Oldest first
      }
    });

    setFilteredMatches(result);
  }, [matches, searchTerm, selectedCategory, sortOrder]);

  const handleJoinMatch = (matchId) => {
    navigate(`/lobby/${matchId}`, {
      state: { isCreator: false }
    });
  };

  const handleBack = () => {
    navigate('/');
  };

  const toggleSortOrder = () => {
    setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingContainer}>
          <div className={styles.loadingText}>
            Loading matches...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.backButton} onClick={handleBack}>
        <FaArrowLeft className={styles.icon} />
      </div>

      <div className={styles.contentCard}>
        <h1 className={styles.title}>
          Available Matches
        </h1>

        {error && (
          <div className={styles.errorBanner}>
            {error}
          </div>
        )}

        {/* Search, Sort, Filter Controls */}
        <div className={styles.controls}>
          {/* Search Bar */}
          <div className={styles.searchContainer}>
            <FaMagnifyingGlass className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search by match title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
            {searchTerm && (
              <button 
                className={styles.clearButton}
                onClick={() => setSearchTerm('')}
              >
                ×
              </button>
            )}
          </div>

          {/* Category Filter */}
          <div className={styles.filterContainer}>
            <FaFilterCircleXmark className={styles.filterIcon} />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className={styles.filterSelect}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Button */}
          <button 
            className={styles.sortButton}
            onClick={toggleSortOrder}
            title={`Sort by ${sortOrder === 'desc' ? 'oldest' : 'newest'} first`}
          >
            <FaArrowDownWideShort className={styles.sortIcon} />
            {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
          </button>
        </div>

        {/* Results count */}
        <div className={styles.resultsInfo}>
          Showing {filteredMatches.length} of {matches.length} matches
        </div>

        {filteredMatches.length === 0 ? (
          <div className={styles.emptyState}>
            {matches.length === 0 ? (
              <>
                <div className={styles.emptyIcon}>🎮</div>
                <h2 className={styles.emptyTitle}>No matches available</h2>
                <p className={styles.emptyDescription}>
                  There are no public matches or invites at the moment.
                </p>
                <button
                  onClick={handleBack}
                  className={styles.emptyButton}
                >
                  Go Back Home
                </button>
              </>
            ) : (
              <>
                <div className={styles.emptyIcon}>🔍</div>
                <h2 className={styles.emptyTitle}>No matches found</h2>
                <p className={styles.emptyDescription}>
                  Try adjusting your search or filters
                </p>
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('all');
                  }}
                  className={styles.emptyButton}
                >
                  Clear Filters
                </button>
              </>
            )}
          </div>
        ) : (
          <div className={styles.matchesGrid}>
            {filteredMatches.map((match) => (
              <div
                key={match.matchId}
                className={styles.matchCard}
                onClick={() => handleJoinMatch(match.matchId)}
              >
                {/* Public/Private Badge */}
                <div className={`${styles.matchBadge} ${match.isPublic ? styles.public : styles.private}`}>
                  {match.isPublic ? (
                    <>
                      <FaGlobe className={styles.badgeIcon} />
                      <span>Public</span>
                    </>
                  ) : (
                    <>
                      <FaLock className={styles.badgeIcon} />
                      <span>Private</span>
                    </>
                  )}
                </div>

                <h3 className={styles.matchTitle}>
                  {match.title}
                </h3>

                <div className={styles.matchCreator}>
                  <FaCrown className={styles.crownIcon} />
                  <span>Created by: {match.creator.username}</span>
                </div>

                <div className={styles.matchCategory}>
                  Category: {match.category}
                </div>

                <div className={styles.matchPlayers}>
                  <FaUsers className={styles.playersIcon} />
                  <span>{match.participantCount} / {match.maxPlayers} players</span>
                </div>

                <div className={styles.participantsList}>
                  {match.participants.slice(0, 5).map((participant) => (
                    <div
                      key={participant.id}
                      className={`${styles.participantChip} ${
                        participant.id === currentUserId ? styles.isCurrentUser : ''
                      }`}
                    >
                      <UserAvatar 
                        className={styles.participantAvatar} 
                        username={participant.username} 
                      />
                      <span>{participant.username}</span>
                      {participant.id === currentUserId && (
                        <span className={styles.youBadge}>(You)</span>
                      )}
                    </div>
                  ))}
                  {match.participantCount > 5 && (
                    <div className={styles.moreParticipants}>
                      +{match.participantCount - 5} more
                    </div>
                  )}
                </div>

                <button className={styles.joinButton}>
                  Join Match
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default JoinMatchPage;