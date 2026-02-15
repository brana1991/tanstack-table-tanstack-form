import type { BudgetRow } from '../types'
import styles from './AllocationBar.module.css'

const COLORS = [
  '#4f46e5', '#0891b2', '#059669', '#d97706',
  '#dc2626', '#7c3aed', '#db2777', '#475569',
]

export function AllocationBar({ rows }: { rows: BudgetRow[] }) {
  return (
    <div className={styles.container}>
      <div className={styles.bar}>
        {rows.map((r, i) => (
          <div
            key={r.id}
            className={styles.segment}
            style={{
              width: `${Math.max(r.allocation, 0.5)}%`,
              background: COLORS[i % COLORS.length],
              opacity: r.locked ? 0.5 : 1,
            }}
            title={`${r.department}: ${r.allocation.toFixed(1)}%`}
          />
        ))}
      </div>
      <div className={styles.legend}>
        {rows.map((r, i) => (
          <span key={r.id} className={styles.legendItem}>
            <span className={styles.legendDot} style={{ background: COLORS[i % COLORS.length] }} />
            <span className={styles.legendLabel}>{r.department}</span>
            <span className={styles.legendValue}>{r.allocation.toFixed(1)}%</span>
          </span>
        ))}
      </div>
    </div>
  )
}
