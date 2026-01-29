import React from 'react'
import styles from './GameProgress.module.scss'

const GameProgress = ({ className, progress = 0, centerText = '', label = ''}) => {
  const precentage = Math.min(100 , Math.max(0, progress));
  
  const svgSize = 120;
  const radius = svgSize / 2;
  const stroke = 10;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (precentage / 100) * circumference;

  return (
    <div className={`${styles.progressContainer} ${className}`}>
      <div className={styles.svgContainer}>
        <svg 
          viewBox={` 0 0 ${svgSize} ${svgSize} `}
          className={styles.circularProgress}>
          <circle
            className={styles.backgroundCircle}
            stroke="currentColor"
            fill="transparent"
            r={normalizedRadius}
            cx={svgSize / 2}
            cy={svgSize / 2}
            strokeWidth={stroke}
          />
          <circle
            className={styles.progressCircle}
            stroke="currentColor"
            fill="transparent"
            r={normalizedRadius}
            cx={svgSize / 2}
            cy={svgSize / 2}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${svgSize / 2} ${svgSize / 2})`}
          />
          <text
            fill='currentColor'
            className={styles.textCenter}
            x="50%"
            y="50%"
            dominantBaseline="middle"
            textAnchor="middle"
          >
            {centerText || `${precentage}%`}
          </text>
        </svg>
      </div>
      <div className={`${styles.label}`}>{label}</div>
    </div>
  )
}

export default GameProgress
