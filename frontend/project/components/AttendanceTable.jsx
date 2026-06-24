import React from 'react';
import styles from './AttendanceTable.module.css';

export default function AttendanceTable({ students, attendance, selectedDate, batchId, onToggle }) {
  const getStatus = (studentId) => {
    const key = `${studentId}_${selectedDate}`;
    return attendance[key] || null;
  };

  const getStudentPercentage = (studentId) => {
    const allKeys = Object.keys(attendance).filter(k => k.startsWith(studentId + '_'));
    if (allKeys.length === 0) return null;
    const present = allKeys.filter(k => attendance[k] === 'present').length;
    return Math.round((present / allKeys.length) * 100);
  };

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Roll No</th>
            <th>Student Name</th>
            <th>Overall %</th>
            <th>Today's Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {students.map(student => {
            const status = getStatus(student.id);
            const pct = getStudentPercentage(student.id);
            return (
              <tr key={student.id} className={status === 'absent' ? styles.absentRow : ''}>
                <td className={styles.rollNo}>{student.rollNo}</td>
                <td className={styles.name}>{student.name}</td>
                <td>
                  {pct !== null ? (
                    <div className={styles.pctCell}>
                      <div className={styles.pctBar}>
                        <div
                          className={styles.pctFill}
                          style={{
                            width: pct + '%',
                            background: pct >= 75 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444'
                          }}
                        />
                      </div>
                      <span style={{ color: pct >= 75 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444' }}>
                        {pct}%
                      </span>
                    </div>
                  ) : <span className={styles.noData}>—</span>}
                </td>
                <td>
                  <span className={`${styles.badge} ${status === 'present' ? styles.present : status === 'absent' ? styles.absent : styles.unmarked}`}>
                    {status === 'present' ? '✓ Present' : status === 'absent' ? '✗ Absent' : '— Unmarked'}
                  </span>
                </td>
                <td>
                  <div className={styles.actions}>
                    <button
                      className={`${styles.btn} ${status === 'present' ? styles.btnActive : styles.btnPresent}`}
                      onClick={() => onToggle(student.id, selectedDate, 'present')}
                    >
                      P
                    </button>
                    <button
                      className={`${styles.btn} ${status === 'absent' ? styles.btnActiveAbsent : styles.btnAbsent}`}
                      onClick={() => onToggle(student.id, selectedDate, 'absent')}
                    >
                      A
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}