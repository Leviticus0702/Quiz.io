import React, { useContext, useEffect, useRef } from 'react'
import styles from './GridBackground.module.scss'

import { CursorContext } from '../../contexts/CursorContext'

const GridBackground = ({ width, height, children, className = '' }) => {
  const { pos } = useContext(CursorContext)
  const pointerRef = useRef(null);
  const containerRef = useRef(null)

  useEffect(() => {
    if (pointerRef.current && containerRef.current) {
      const { x, y } = pos;
      const container = containerRef.current
      const pointer = pointerRef.current

      const containerRect = container.getBoundingClientRect();

      pointer.style.setProperty('top', `${y - containerRect.top}px`);
      pointer.style.setProperty('left', `${x - containerRect.left}px`)
    }
  }, [pos])

  return (
    <div 
      className={`${styles.grid} ${className}`} 
      style={{ width, height }} 
      ref={containerRef}
    >
      <div className={styles.gridPointer} ref={pointerRef}>
        <div className={styles.spot}></div>
      </div>
      <div className={styles.gridBackground}></div>
      <div className={styles.content}>
        {children}
      </div>
    </div>
  )
}

export default GridBackground
