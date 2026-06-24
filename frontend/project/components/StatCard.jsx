import React from 'react';
import styles from './StatCard.module.css';

export default function StatCard({ label, value, sub, icon: Icon, color, trend }) {
  return (
    <div className={styles.card} style={{ '--accent': color }}>
      <div className={styles.iconWrap} style={{ background: color + '20' }}>
        <Icon size={20} color={color} />
      </div>
      <div className={styles.body}>
        <p className={styles.label}>{label}</p>
        <p className={styles.value}>{value}</p>
        {sub && <p className={styles.sub}>{sub}</p>}
      </div>
      {trend !== undefined && (
        <div className={styles.trend} style={{ color: trend >= 0 ? '#22c55e' : '#ef4444' }}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}%
        </div>
      )}
    </div>
  );
}