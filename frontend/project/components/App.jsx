import React, { useState, useMemo, useCallback } from 'react';
import {
  Users, BarChart2, CalendarDays, CheckCircle2, XCircle,
  ClipboardList, ChevronRight, LayoutDashboard, Download
} from 'lucide-react';
import { initialBatches, initialAttendance } from './mockData';
import StatCard from './StatCard';
import BatchCard from './BatchCard';
import AttendanceTable from './AttendanceTable';
import AttendanceChart from './AttendanceChart';
import styles from './App.module.css';

const today = new Date().toISOString().split('T')[0];

const formatDisplayDate = (dateStr) => {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};

const formatShort = (dateStr) => {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

export default function App() {
  const [attendance, setAttendance] = useState(initialAttendance);
  const [selectedBatchId, setSelectedBatchId] = useState(initialBatches[0].id);
  const [selectedDate, setSelectedDate] = useState(today);
  const [activeTab, setActiveTab] = useState('mark'); // 'mark' | 'overview'

  const selectedBatch = initialBatches.find(b => b.id === selectedBatchId);

  const toggleAttendance = useCallback((studentId, date, status) => {
    const key = `${studentId}_${date}`;
    setAttendance(prev => ({ ...prev, [key]: status }));
  }, []);

  const markAllForDate = (status) => {
    const updates = {};
    selectedBatch.students.forEach(s => {
      updates[`${s.id}_${selectedDate}`] = status;
    });
    setAttendance(prev => ({ ...prev, ...updates }));
  };

  // Calculate today's attendance % for a batch
  const getBatchTodayPct = useCallback((batch) => {
    const students = batch.students;
    const marked = students.filter(s => attendance[`${s.id}_${selectedDate}`]);
    if (marked.length === 0) return null;
    const present = students.filter(s => attendance[`${s.id}_${selectedDate}`] === 'present').length;
    return Math.round((present / students.length) * 100);
  }, [attendance, selectedDate]);

  // Stats for selected batch on selected date
  const batchStats = useMemo(() => {
    const students = selectedBatch.students;
    const total = students.length;
    const present = students.filter(s => attendance[`${s.id}_${selectedDate}`] === 'present').length;
    const absent = students.filter(s => attendance[`${s.id}_${selectedDate}`] === 'absent').length;
    const unmarked = total - present - absent;
    const pct = total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, absent, unmarked, pct };
  }, [attendance, selectedBatch, selectedDate]);

  // Chart data: last 10 weekdays
  const chartData = useMemo(() => {
    const days = [];
    const d = new Date();
    while (days.length < 10) {
      const dow = d.getDay();
      if (dow !== 0 && dow !== 6) {
        days.unshift(d.toISOString().split('T')[0]);
      }
      d.setDate(d.getDate() - 1);
    }
    return days.map(date => {
      const row = { date: formatShort(date) };
      initialBatches.forEach(batch => {
        const total = batch.students.length;
        const present = batch.students.filter(s => attendance[`${s.id}_${date}`] === 'present').length;
        const marked = batch.students.filter(s => attendance[`${s.id}_${date}`]).length;
        row[batch.name] = marked > 0 ? Math.round((present / total) * 100) : null;
      });
      return row;
    });
  }, [attendance]);

  // Overall stats across all batches
  const overallStats = useMemo(() => {
    const allStudents = initialBatches.flatMap(b => b.students);
    const total = allStudents.length;
    const present = allStudents.filter(s => attendance[`${s.id}_${selectedDate}`] === 'present').length;
    const absent = allStudents.filter(s => attendance[`${s.id}_${selectedDate}`] === 'absent').length;
    return { total, present, absent, pct: total > 0 ? Math.round((present / total) * 100) : 0 };
  }, [attendance, selectedDate]);

  const exportCSV = () => {
    const rows = [['Roll No', 'Name', 'Batch', 'Date', 'Status']];
    initialBatches.forEach(batch => {
      batch.students.forEach(s => {
        const key = `${s.id}_${selectedDate}`;
        rows.push([s.rollNo, s.name, batch.name, selectedDate, attendance[key] || 'unmarked']);
      });
    });
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${selectedDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.app}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <div className={styles.logo}>
            <ClipboardList size={22} color="#3b82f6" />
            <div>
              <p className={styles.logoTitle}>AttendanceIQ</p>
              <p className={styles.logoSub}>Training Manager</p>
            </div>
          </div>
        </div>

        <nav className={styles.nav}>
          <button
            className={`${styles.navBtn} ${activeTab === 'mark' ? styles.navActive : ''}`}
            onClick={() => setActiveTab('mark')}
          >
            <CheckCircle2 size={16} />
            Mark Attendance
          </button>
          <button
            className={`${styles.navBtn} ${activeTab === 'overview' ? styles.navActive : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <LayoutDashboard size={16} />
            Overview
          </button>
        </nav>

        <div className={styles.sidebarSection}>
          <p className={styles.sectionLabel}>Batches</p>
          {initialBatches.map(batch => (
            <BatchCard
              key={batch.id}
              batch={batch}
              isSelected={selectedBatchId === batch.id}
              onClick={() => setSelectedBatchId(batch.id)}
              attendancePct={getBatchTodayPct(batch)}
            />
          ))}
        </div>
      </aside>

      {/* Main content */}
      <main className={styles.main}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.breadcrumb}>
            <span className={styles.breadcrumbRoot}>Dashboard</span>
            <ChevronRight size={14} color="#484f58" />
            <span>{activeTab === 'mark' ? 'Mark Attendance' : 'Overview'}</span>
          </div>
          <div className={styles.headerRight}>
            <div className={styles.datePickerWrap}>
              <CalendarDays size={16} color="#8b949e" />
              <input
                type="date"
                className={styles.datePicker}
                value={selectedDate}
                max={today}
                onChange={e => setSelectedDate(e.target.value)}
              />
            </div>
            <button className={styles.exportBtn} onClick={exportCSV}>
              <Download size={14} />
              Export CSV
            </button>
          </div>
        </header>

        {/* Stats row */}
        <div className={styles.statsRow}>
          <StatCard
            label="Total Students (All Batches)"
            value={overallStats.total}
            sub={`${initialBatches.length} active batches`}
            icon={Users}
            color="#3b82f6"
          />
          <StatCard
            label="Present Today"
            value={overallStats.present}
            sub={`${overallStats.pct}% attendance rate`}
            icon={CheckCircle2}
            color="#22c55e"
          />
          <StatCard
            label="Absent Today"
            value={overallStats.absent}
            sub="Across all batches"
            icon={XCircle}
            color="#ef4444"
          />
          <StatCard
            label="Batch Attendance"
            value={`${batchStats.pct}%`}
            sub={`${selectedBatch.name} — ${formatShort(selectedDate)}`}
            icon={BarChart2}
            color="#a855f7"
          />
        </div>

        {activeTab === 'overview' && (
          <section className={styles.section}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Attendance Trend — Last 10 Days</h2>
            </div>
            <div className={styles.card}>
              <AttendanceChart data={chartData} batches={initialBatches} />
            </div>

            <div className={styles.batchGrid}>
              {initialBatches.map(batch => {
                const students = batch.students;
                const present = students.filter(s => attendance[`${s.id}_${selectedDate}`] === 'present').length;
                const pct = Math.round((present / students.length) * 100);
                return (
                  <div key={batch.id} className={styles.batchSummaryCard} style={{ '--batch-color': batch.color }}>
                    <div className={styles.batchSummaryTop}>
                      <div>
                        <p className={styles.batchSummaryName}>{batch.name}</p>
                        <p className={styles.batchSummaryCourse}>{batch.course}</p>
                        <p className={styles.batchSummaryTrainer}>Trainer: {batch.trainer}</p>
                      </div>
                      <div className={styles.batchPctCircle} style={{ background: batch.color + '20', color: batch.color }}>
                        {pct}%
                      </div>
                    </div>
                    <div className={styles.batchSummaryBar}>
                      <div className={styles.batchSummaryFill} style={{ width: pct + '%', background: batch.color }} />
                    </div>
                    <div className={styles.batchSummaryMeta}>
                      <span>{present}/{students.length} present</span>
                      <span>{students.length - present} absent</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {activeTab === 'mark' && (
          <section className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <h2 className={styles.sectionTitle}>
                  <span style={{ color: selectedBatch.color }}>{selectedBatch.name}</span>
                  {' '}— Attendance for {formatDisplayDate(selectedDate)}
                </h2>
                <p className={styles.sectionSub}>
                  {selectedBatch.course} · Trainer: {selectedBatch.trainer}
                </p>
              </div>
              <div className={styles.bulkActions}>
                <span className={styles.bulkLabel}>Mark All:</span>
                <button className={styles.markAllPresent} onClick={() => markAllForDate('present')}>
                  ✓ All Present
                </button>
                <button className={styles.markAllAbsent} onClick={() => markAllForDate('absent')}>
                  ✗ All Absent
                </button>
              </div>
            </div>

            {/* Mini stats for selected batch */}
            <div className={styles.miniStats}>
              <div className={styles.miniStat}>
                <span className={styles.miniStatNum} style={{ color: '#3b82f6' }}>{batchStats.total}</span>
                <span className={styles.miniStatLabel}>Total</span>
              </div>
              <div className={styles.miniStat}>
                <span className={styles.miniStatNum} style={{ color: '#22c55e' }}>{batchStats.present}</span>
                <span className={styles.miniStatLabel}>Present</span>
              </div>
              <div className={styles.miniStat}>
                <span className={styles.miniStatNum} style={{ color: '#ef4444' }}>{batchStats.absent}</span>
                <span className={styles.miniStatLabel}>Absent</span>
              </div>
              <div className={styles.miniStat}>
                <span className={styles.miniStatNum} style={{ color: '#f59e0b' }}>{batchStats.unmarked}</span>
                <span className={styles.miniStatLabel}>Unmarked</span>
              </div>
              <div className={styles.miniStatBar}>
                <div className={styles.miniBarTrack}>
                  <div
                    className={styles.miniBarFill}
                    style={{
                      width: batchStats.pct + '%',
                      background: batchStats.pct >= 75 ? '#22c55e' : batchStats.pct >= 50 ? '#f59e0b' : '#ef4444'
                    }}
                  />
                </div>
                <span className={styles.miniBarLabel} style={{
                  color: batchStats.pct >= 75 ? '#22c55e' : batchStats.pct >= 50 ? '#f59e0b' : '#ef4444'
                }}>
                  {batchStats.pct}% Attendance
                </span>
              </div>
            </div>

            <AttendanceTable
              students={selectedBatch.students}
              attendance={attendance}
              selectedDate={selectedDate}
              batchId={selectedBatchId}
              onToggle={toggleAttendance}
            />
          </section>
        )}
      </main>
    </div>
  );
}