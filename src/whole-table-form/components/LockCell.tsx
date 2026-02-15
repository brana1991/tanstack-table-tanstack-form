import type { CellContext } from '@tanstack/react-table'
import type { BudgetRow } from '../types'
import styles from './LockCell.module.css'

export function LockCell({ row, table }: CellContext<BudgetRow, unknown>) {
  const meta = table.options.meta!
  const isEditing = !!meta.isEditing
  const locked = row.original.locked

  if (!isEditing) {
    return locked ? <span className={styles.locked}>🔒</span> : <span className={styles.unlocked}>—</span>
  }

  return (
    <button
      className={locked ? styles.lockBtn : styles.unlockBtn}
      onClick={() => meta.updateField?.(row.original.id, 'locked', !locked)}
      title={locked ? 'Unlock — allow rebalancing' : 'Lock — protect from rebalancing'}
    >
      {locked ? '🔒 Locked' : '🔓 Unlock'}
    </button>
  )
}
