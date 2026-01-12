import React from 'react'
import styles from './SimpleLoader.module.css'
export default function SimpleLoader({
  bg = true
}) {
  return (
    <div className={`${bg ? styles.parent : ''}`}>
      <div className={styles.loader}></div>
    </div>
  )
}



