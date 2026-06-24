import React from 'react';
import { Users } from 'lucide-react';
import styles from './BatchCard.module.css';

export default function BatchCard({ batch, isSelected, onClick, attendancePct }) {
  return (
    <div
      className={`${styles.card} ${isSelected ? styles.selected : ''}`}
      onClick={onClick}
      style={{ '--batch-color': batch.color }}
    >
      <div className={styles.dot} />
      <div className={styles.info}>
        <p className={styles.name}>{batch.name}</p>
        <p className={styles.course}>{batch.course}</p>
        <div className={styles.meta}>
          <Users size={12} />
          <span>{batch.students.length} students</span>
          {attendancePct !== null && (
            <span className={styles.pct} style={{
              color: attendancePct >= 75 ? '#22c55e' : attendancePct >= 50 ? '#f59e0b' : '#ef4444'
            }}>
              {attendancePct}% today
            </span>
          )}
        </div>
      </div>
    </div>
  );
}