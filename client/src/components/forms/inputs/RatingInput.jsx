import React from 'react'
import styles from './RatingInput.module.scss'

/**
 * Rating input component for values between 0 and 5
 * @param {Object} props
 * @param {string} props.className - Additional CSS classes
 * @param {number} props.rating - Current rating value (0-5)
 * @param {function} props.setRating - Function to update rating
 * @param {string} props.placeholder - Placeholder text
 * @param {boolean} props.error - Error state
 * @returns 
 */
const RatingInput = ({ className = '', rating, setRating, placeholder = 'Enter rating (0-5)', error = false, ...props }) => {
  
  const handleChange = (e) => {
    let value = parseInt(e.target.value);
    
    // Handle empty input
    if (isNaN(value)) {
      setRating(0);
      return;
    }
    
    // Clamp value between 0 and 5
    if (value < 0) value = 0;
    if (value > 5) value = 5;
    
    setRating(value);
  };

  return (
    <div className={`${styles.ratingInputContainer} ${className}`}>
      <input 
        className={`${styles.ratingInput} ${error ? styles.error : ''}`}
        type="number"
        min="0"
        max="5"
        step="1"
        value={rating || ''}
        onChange={handleChange}
        placeholder={placeholder}
        {...props}
      />
    </div>
  )
}

export default RatingInput
