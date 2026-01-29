import React, { useState, useEffect } from 'react'
import styles from './Table.module.scss'
import { FaX, FaPencil } from 'react-icons/fa6';

const Table = ({ className, headers, data, onRowClick, editable = false, onDelete, onEdit, rowIds }) => {
  const [displayHeaders, setDisplayHeaders] = useState([]);
  const [displayData, setDisplayData] = useState([]);

  useEffect(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      console.warn('Data prop must be a non-empty array');
      setDisplayHeaders(headers || []);
      setDisplayData([]);
      return;
    }

    if (!Array.isArray(data[0])) {
      console.warn('Data prop must be a 2D array');
      setDisplayHeaders(headers || []);
      setDisplayData(data);
      return;
    }

    const hasID = headers?.[0]?.toLowerCase() === 'id' || headers?.[0]?.toLowerCase() === 'idx';
    
    let formattedHeaders = headers || [];
    let formattedData = data;

    // Add idx column if needed
    if (!hasID && headers) {
      console.warn('Table header doesnt contain ID column as first column. Idx will automatically be injected.');
      formattedHeaders = ['idx', ...formattedHeaders];
      formattedData = formattedData.map((row, index) => [index + 1, ...row]);
    }

    // Add Actions column if editable and has edit/delete functions
    if (editable && (onEdit || onDelete)) {
      formattedHeaders = [...formattedHeaders, 'Actions'];
      formattedData = formattedData.map((row, rowIndex) => [
        ...row,
        <div key={`actions-${rowIndex}`} className={styles.actionsCell}>
          {onEdit && (
            <button 
              className={styles.editButton} 
              onClick={(e) => {
                e.stopPropagation();
                const rowId = Array.isArray(rowIds) ? rowIds[rowIndex] : row[0];
                onEdit(rowId, rowIndex);
              }}
            >
              <FaPencil className={styles.icon} />
            </button>
          )}
          {onDelete && (
            <button 
              className={styles.deleteButton} 
              onClick={(e) => {
                e.stopPropagation();
                const rowId = Array.isArray(rowIds) ? rowIds[rowIndex] : row[0];
                onDelete(rowId, rowIndex);
              }}
            >
              <FaX className={styles.icon} />
            </button>
          )}
        </div>
      ]);
    }

    setDisplayHeaders(formattedHeaders);
    setDisplayData(formattedData);
  }, [headers, data, editable, onEdit, onDelete]);

  return (
    <div className={styles.tableContainer}>
      <table className={`${styles.table} ${className || ''}`}>
        {displayHeaders.length > 0 && (
          <thead className={styles.thead}>
            <tr className={styles.tr}>
              {displayHeaders.map((header, index) => (
                <th key={index} className={styles.th}>{header}</th>
              ))}
            </tr>
          </thead>
        )}
        <tbody className={styles.tbody}>
          {displayData.map((row, rowIndex) => (
            <tr 
              key={rowIndex} 
              className={styles.tr} 
              onClick={() => onRowClick && onRowClick(rowIndex, row[0])}
            >
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className={styles.td}>
                  <span className={styles.tdBody}>
                    {cell}
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Table
