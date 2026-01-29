import React, { useState } from 'react'
import styles from './Dropdown.module.scss'

import { HiChevronDown } from "react-icons/hi";

/**
 * Custom dropdown component. Doesnt use <select> as to enhance UX and UI
 */
const Dropdown = ({ className = '', items = [], placeholder, selected, setSelected }) => {
  const [open, setOpen] = useState(false)
  if (!placeholder) {
    placeholder = "Select an item"
  }

  /**
   * Handles selecting an item out of the dropdown
   * @param {*} e 
   * @param {*} id 
   */
  const handleSelect = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    console.log(`selecting ${id}`)
    setSelected(id)
    setOpen(false)
  }

  /**
   * Handles toggling the dropdown open state
   * @param {*} e 
   */
  const handleToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(!open)
  }

  const handleBlur = (e) => {    
    setTimeout(() => {
      if (!e.currentTarget.contains(e.relatedTarget)) {
        console.log('blur')
        setOpen(false);
      }
    }, 100);
  }

  const handleContainerClick = (e) => {
    e.stopPropagation();
  }

  return (
    <div className={`${styles.dropdownContainer} ${className}`} onClick={handleContainerClick}>
      <button className={`${styles.button} ${open && styles.open} ${selected >= 0 && styles.selected}`} onClick={handleToggle} onBlur={handleBlur}>{selected >= 0 ? items[selected] : placeholder}</button>
      <div className={styles.iconContainer} onClick={handleToggle} onBlur={handleBlur} tabIndex={0}>
        <HiChevronDown  className={`${styles.icon} ${open ? styles.open : ''}`} />
      </div>
      <div className={`${styles.dropdownMenu} ${open ? styles.open : ''}`}>
        {/* If an item has been selected give the oportunity to clear selection */}
        {selected >= 0 && <div className={styles.item} value={-1} onClick={(e) => handleSelect(e, -1)}>Clear Selection</div>}
        {items.map((item, id) => id != selected && (
          <div key={id} className={styles.item} value={id} onClick={(e) => handleSelect(e, id)}>{item}</div>
        ))}
      </div>
    </div>
  )
}

export default Dropdown
