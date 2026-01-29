import React, { useState, useEffect } from 'react'
import styles from './Home.module.scss'
import DashboardCard from '../components/cards/DashboardCard'
import UserInfoShort from '../components/userInfo/UserInfoShort'
import AvatarLarge from '../components/userInfo/AvatarLarge'
import OnlineUsers from '../components/userInfo/OnlineUsers'
import LeaderboardShort from '../components/game/LeaderboardShort'
import Dropdown from '../components/forms/inputs/Dropdown'
import { useNavigate } from "react-router-dom";
import { getLeaderboard } from '../services/api'

const leaderboardFilterOptions = ['Daily', 'Weekly', 'Monthly', 'All Time'];

const Home = () => {
  const [leaderboardFilter, setLeaderboardFilter] = useState(3); // Default to "All Time"
  const [filteredLeaderboardData, setFilteredLeaderboardData] = useState([]);
  const [leaderboardFullData, setLeaderboardFullData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterLoading, setFilterLoading] = useState(false);

  const navigation = useNavigate(); 
  
  const goToCreateMatch = () => { 
    navigation('/create-match');
  }

  const goToJoinMatch = () => {
    navigation('/join-match');
  }

  // Map dropdown selection to API filter values
  const getFilterValue = (index) => {
    const filterMap = {
      0: 'today',
      1: 'last week',
      2: 'last month',
      3: 'none' // All time
    };
    return filterMap[index] || 'none';
  };

  // Fetch leaderboard data
  const fetchLeaderboardData = async (filter, type = 'accumulated') => {
    try {
      const filterValue = getFilterValue(filter);
      const data = await getLeaderboard(filterValue);
      console.log('[Home] Leaderboard data with avatars:', data.map(entry => ({
        username: entry.username,
        avatar: entry.avatar
      })));
      
      // Format data to match LeaderboardShort component expectations
      const formattedData = data.map((entry, index) => ({
        rank: index + 1,
        username: entry.username,
        avatar: entry.avatar,
        score: entry.highestScore,
        gamesPlayed: entry.gamesPlayed,
        averageDifficulty: entry.averageDifficulty,
        gamesWon: entry.gamesWon,
        winRate: entry.winRate
      }));

      return formattedData;
    } catch (err) {
      console.error('[Home] Error fetching leaderboard:', err);
      return [];
    }
  };

  // Fetch filtered leaderboard when filter changes
  useEffect(() => {
    const loadFilteredLeaderboard = async () => {
      try {
        setFilterLoading(true);
        console.log('[Home] Loading filtered leaderboard - Filter index:', leaderboardFilter);
        const data = await fetchLeaderboardData(leaderboardFilter, 'accumulated');
        setFilteredLeaderboardData(data.slice(0, 7)); // Show top 7
      } catch (err) {
        console.error('[Home] Error loading filtered leaderboard:', err);
        setFilteredLeaderboardData([]);
      } finally {
        setFilterLoading(false);
      }
    };

    loadFilteredLeaderboard();
  }, [leaderboardFilter]);

  // Fetch full leaderboard on mount (All Time)
  useEffect(() => {
    const loadFullLeaderboard = async () => {
      try {
        setLoading(true);
        console.log('[Home] Loading full leaderboard (All Time)');
        const data = await fetchLeaderboardData(3, 'accumulated'); // All Time
        setLeaderboardFullData(data.slice(0, 10)); // Show top 10
      } catch (err) {
        console.error('[Home] Error loading full leaderboard:', err);
        setLeaderboardFullData([]);
      } finally {
        setLoading(false);
      }
    };

    loadFullLeaderboard();
  }, []);

  return (
    <div className={styles.dashboardGrid}>
      <DashboardCard className={styles.profileCard}>
        <UserInfoShort />
      </DashboardCard>
      <DashboardCard className={styles.usersContainer}>
        <OnlineUsers />
      </DashboardCard>
      <DashboardCard className={styles.matchContainer}>
        <h1 className={styles.header}>
          Let's Play!
        </h1>
        <div className={styles.buttonContainer}>
          <button className={`${styles.primary} ${styles.button}`} onClick={goToCreateMatch}>
            Create Match
          </button>
          <button className={`${styles.secondary} ${styles.button}`} onClick={goToJoinMatch}>
            Join Match
          </button>
        </div>
      </DashboardCard>
      <DashboardCard className={styles.customLeaderboardContainer}>
        <div className={styles.header}>
          <div className={styles.dropdownContainer}>
            <Dropdown 
              className={styles.dropdown}
              items={leaderboardFilterOptions}
              placeholder="Select Timeframe"
              selected={leaderboardFilter}
              setSelected={setLeaderboardFilter}
            />
          </div>
          <div className={styles.text}>
            Leaderboard
          </div>
        </div>
        {filterLoading ? (
          <div className={styles.loadingText}>Loading...</div>
        ) : filteredLeaderboardData.length === 0 ? (
          <div className={styles.loadingText}>
            No data for {leaderboardFilterOptions[leaderboardFilter]}
          </div>
        ) : (
          <LeaderboardShort title={false} data={filteredLeaderboardData} />
        )}
      </DashboardCard>
      <DashboardCard className={styles.leaderboardContainer}>
        {loading ? (
          <div className={styles.loadingText}>Loading...</div>
        ) : leaderboardFullData.length === 0 ? (
          <div className={styles.loadingText}>No completed matches yet</div>
        ) : (
          <LeaderboardShort title={'Overall Leaderboard'} data={leaderboardFullData} />
        )}
      </DashboardCard>
      <DashboardCard className={styles.avatarContainer}>
        <AvatarLarge />
      </DashboardCard>
      <DashboardCard className={styles.emptyContainer}>
      </DashboardCard>
    </div>
  )
}

export default Home