import React from 'react'
import { FaStar, FaRegStarHalfStroke, FaStarHalfStroke, FaRegStar } from 'react-icons/fa6'
import styles from './Difficulty.module.scss'

const Difficulty = ({ className, rating = 0, max = 5, showRating = false, label }) => {
  const fullStars = Math.floor(Math.min(rating, max))
  const halfStar = Math.min(rating, max) % 1 >= 0.5 ? 1 : 0
  const emptyStars = max - fullStars - halfStar

  return (
    <div className={styles.difficultyContainer}>
      {Array(fullStars).fill(0).map((_, index) => (
        <FaStar key={`full-${index}`} className={styles.fullStar} />
      ))}
      {halfStar === 1 && <FaStarHalfStroke className={styles.halfStar} />}
      {Array(emptyStars).fill(0).map((_, index) => (
        <FaRegStar key={`empty-${index}`} className={styles.emptyStar} />
      ))}
      {showRating && !label && <span className={styles.ratingText}>{rating}/{max}</span>}
      {label && <span className={styles.labelText}>{label}</span>}
    </div>
  )
}

export default Difficulty
