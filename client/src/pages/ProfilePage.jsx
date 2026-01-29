import React, { useMemo, useState, useEffect } from 'react'
import styles from './ProfilePage.module.scss'
import LeaderboardLong from '../components/game/LeaderboardLong'
import { getCurrentUser, getProfile, updateAvatar } from '../services/api'
import UserStats from '../components/userInfo/UserStats'
import TextInput from '../components/forms/inputs/TextInput'
import { FaPlay } from 'react-icons/fa6'

const ProfilePage = () => {
  const [userData, setUserData] = useState({});
  const [profileData, setProfileData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editableData, setEditableData] = useState({});
  const [avatarIndex, setAvatarIndex] = useState(0);
  const [skinIndex, setSkinIndex] = useState(0);

  const avatarUrls = useMemo(() => {
    return Array.from({ length: 33 }, (_, i) => `${import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:5000/api'}`
      .replace(/\/api$/, '') + `/static/avatars/avatar_${i + 1}.jpg`);
  }, []);

  const skinUrls = useMemo(() => {
    return Array.from({ length: 11 }, (_, i) => `${import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:5000/api'}`
      .replace(/\/api$/, '') + `/static/skins/skin_${i + 1}.png`);
  }, []);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const [userResponse, profileResponse] = await Promise.all([
          getCurrentUser(),
          getProfile()
        ]);
        
        setUserData(userResponse.user);
        setProfileData(profileResponse.profile);

        const currentAvatarUrl = userResponse.user?.avatar;
        if (currentAvatarUrl && avatarUrls.length > 0) {
          const m = String(currentAvatarUrl).match(/avatar=(\d+);skin=(\d+)/);
          if (m) {
            const a = parseInt(m[1], 10);
            const s = parseInt(m[2], 10);
            if (a >= 1 && a <= avatarUrls.length) setAvatarIndex(a - 1);
            if (s >= 1 && s <= skinUrls.length) setSkinIndex(s - 1);
          }
        }
      } catch (err) {
        console.error('Error fetching user data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.contentContainer}>
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            Loading profile...
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.contentContainer}>
          <div style={{ textAlign: 'center', padding: '2rem', color: 'red' }}>
            Error loading profile: {error}
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short' 
    });
  };

  const handleEditClick = async () => {
    if (editMode) {
      try {
        const avatarSelected = avatarIndex >= 0 && avatarIndex < avatarUrls.length;
        const skinSelected = skinIndex >= 0 && skinIndex < skinUrls.length;
        if (avatarSelected && skinSelected) {
          const result = await updateAvatar(avatarIndex + 1, skinIndex + 1);
          setUserData(prev => ({ ...prev, avatar: result.avatar }));
        }
      } catch (e) {
        console.error('Failed to save avatar:', e);
        alert('Failed to save avatar');
        return;
      }
    } else {
      setEditableData({
        username: userData?.username || '',
        email: userData?.email || ''
      });
    }
    setEditMode(!editMode);
  }

  const handleDeleteClick = () => {
    const confirmed = confirm('Are you sure you want to delete your profile? This action cannot be undone.');
    if (!confirmed || confirmed.toLowerCase() !== 'delete') {
      alert('Profile deletion cancelled.');
      return;
    }
    // Delete profile logic here
    console.log('Deleting profile...');
  }

  return (
    <div className={styles.container}>
      <div className={styles.contentContainer}>
        <div className={styles.profileContainer}>
          <div className={styles.avatarContainer}>
            <div className={styles.shadow}></div>
            <img src={avatarUrls[avatarIndex] || ''} alt="Avatar" className={styles.avatar} />
            <img src={skinUrls[skinIndex] || ''} alt="Skin" className={styles.clothes} />
            {editMode &&
              (<>
                <div 
                  className={`${styles.arrowTopLeft} ${styles.arrow}`}
                  onClick={() => setAvatarIndex((prev) => (prev - 1 + avatarUrls.length) % avatarUrls.length)}
                >
                  <FaPlay className={styles.icon} />
                </div>
                <div 
                  className={`${styles.arrowBottomLeft} ${styles.arrow}`}
                  onClick={() => setSkinIndex((prev) => (prev - 1 + skinUrls.length) % skinUrls.length)}
                >
                  <FaPlay className={styles.icon} />
                </div>                
                <div 
                  className={`${styles.arrowTopRight} ${styles.arrow}`}
                  onClick={() => setAvatarIndex((prev) => (prev + 1) % avatarUrls.length)}
                >
                  <FaPlay className={styles.icon} />
                </div>
                <div 
                  className={`${styles.arrowBottomRight} ${styles.arrow}`}
                  onClick={() => setSkinIndex((prev) => (prev + 1) % skinUrls.length)}
                >
                  <FaPlay className={styles.icon} />
                </div>
              </>)
            }
            {/* <img src={clothes2} alt="Clothes2" className={styles.clothes} /> */}
          </div>
          <div className={styles.infoContainer}>
            {editMode 
              ? (<>
                <TextInput className={styles.usernameInput} 
                  text={editableData?.username || ''} 
                  setText={(val) => setEditableData({...editableData, username: val})}
                />
                <TextInput className={styles.emailInput} 
                  text={editableData?.email || ''} 
                  setText={(val) => setEditableData({...editableData, email: val})}
                />
              </>)
              : (<>
                <h2 className={styles.username}>{userData?.username || 'N/A'}</h2>
                <p className={styles.email}>{userData?.email || 'N/A'}</p>
              </>)
            }
          </div>
          <div className={styles.buttonsContainer}>
            <button className={styles.editButton} onClick={handleEditClick}>
              {editMode ? 'Save Changes' : 'Edit Profile'}
            </button>
            <button className={styles.deleteButton} onClick={handleDeleteClick}>Delete Profile</button>
          </div>
        </div>
        <div className={styles.line}></div>
        <UserStats profileData={profileData} date />
        <div className={styles.line}></div>
        <div className={styles.matchHistoryContainer}>
          <LeaderboardLong />
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
