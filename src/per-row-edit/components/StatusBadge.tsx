import type { EmployeeStatus } from '../types'
import styles from './StatusBadge.module.css'

const COLOR_MAP: Record<EmployeeStatus, { bg: string; fg: string; bd: string }> = {
  Active:     { bg: '#dcfce7', fg: '#166534', bd: '#bbf7d0' },
  'On Leave': { bg: '#fef9c3', fg: '#854d0e', bd: '#fde68a' },
  Probation:  { bg: '#fee2e2', fg: '#991b1b', bd: '#fecaca' },
  Remote:     { bg: '#dbeafe', fg: '#1e40af', bd: '#bfdbfe' },
}

export function StatusBadge({ value }: { value: EmployeeStatus }) {
  const c = COLOR_MAP[value] ?? COLOR_MAP.Active
  return (
    <span
      className={styles.badge}
      style={{ background: c.bg, color: c.fg, borderColor: c.bd }}
    >
      <span className={styles.dot} style={{ background: c.fg }} />
      {value}
    </span>
  )
}
