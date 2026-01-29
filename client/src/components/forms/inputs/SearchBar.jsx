import React from 'react'
import styles from './SearchBar.module.scss'
import { HiSearch } from 'react-icons/hi'

/**
 * Simple search bar with search button and conforming to system style
 * @param {Object} props
 * @param {string} props.className - Additional CSS classes
 * @param {function} props.onClick - Function called when search button is clicked
 * @param {string} props.searchText - Current search text value
 * @param {function} props.setSearchText - Function to update search text
 * @param {string} props.placeholder - Placeholder text
 * @param {string} props.label - Label for the search bar
 * @param {boolean} props.error - Error state
 * @returns 
 */
const SearchBar = ({ 
  className = '', 
  onClick = () => {}, 
  searchText = '', 
  setSearchText, 
  placeholder = 'Search...', 
  ...props 
}) => {
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      onClick();
    }
  };

  return (
    <div className={`${styles.searchBarContainer} ${className}`}>
      <div className={styles.inputContainer}>
        <input 
          type="search" 
          className={`${styles.searchInput}`}
          placeholder={placeholder}
          value={searchText} 
          onChange={(e) => setSearchText(e.target.value)}
          onKeyUp={handleKeyPress}
          {...props}
        />
        <button 
          type="button"
          className={`${styles.searchButton}`} 
          onClick={onClick}
        >
          <HiSearch className={styles.searchIcon} />
        </button>
      </div>
    </div>
  )
}

export default SearchBar
