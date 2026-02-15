import type { ChangeLogEntry } from '../types'
import styles from './ChangeLog.module.css'

export function ChangeLog({ logs }: { logs: ChangeLogEntry[] }) {
  if (logs.length === 0) return null

  return (
    <div className={styles.container}>
      <div className={styles.title}>Change Log — Partial Updates (would be API payloads)</div>
      {logs.map((log, i) => (
        <div key={i} className={styles.entry}>
          <span className={styles.time}>[{log.timestamp}]</span>{' '}
          Row <strong>{log.id}</strong>
          {' → '}
          <code>{JSON.stringify(log.changes)}</code>
        </div>
      ))}
    </div>
  )
}
