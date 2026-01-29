import React, { useState, useEffect } from 'react'
import styles from './LeaderboardLong.module.scss'
import Rank from '../icons/Rank';
import ListItem from '../cards/ListItem';
import { getMyMatches } from '../../services/api';

const LeaderboardLong = () => {
  const [matchHistory, setMatchHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMatchHistory = async () => {
      try {
        setLoading(true);
        const response = await getMyMatches();
        setMatchHistory(response.matches || []);
      } catch (err) {
        console.error('Error fetching match history:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMatchHistory();
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  if (loading) {
    return (
      <>
        <h2 className={styles.title}>Match History</h2>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          Loading match history...
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <h2 className={styles.title}>Match History</h2>
        <div style={{ textAlign: 'center', padding: '2rem', color: 'red' }}>
          Error loading match history: {error}
        </div>
      </>
    );
  }

  return (
    <>
      <h2 className={styles.title}>Match History</h2>
      <div className={styles.header}>
        <div className={styles.date}>Date</div>
        <div className={styles.rank}>Your Rank</div>
        <div className={styles.entry}>Your Score</div>
        <div className={styles.entry}>Winner</div>
        <div className={styles.entry}>Highest Score</div>
      </div>
      <div className={styles.leaderboardContainer}>
        {matchHistory.length === 0 ?
          <div className={styles.error}>No matches yet</div>
          : matchHistory.map((entry, index) => (
              <ListItem className={styles.leaderboardEntry} key={index}>
                <div className={styles.date}>{formatDate(entry.date)}</div>
                <div className={styles.rank}>
                  {entry.myRank <= 3 ? (
                    <Rank level={entry.myRank} className={'w-5 h-5'}/>
                  ) : (
                    <div>{entry.myRank}.</div>
                  )} 
                </div>
                <div className={styles.entry}>{entry.myScore}</div>
                <div className={styles.entry}>{entry.winner}</div>
                <div className={styles.entry}>{entry.winnerScore}</div>
              </ListItem>
            ))
        }
      </div>
    </>
  )
}

export default LeaderboardLong
