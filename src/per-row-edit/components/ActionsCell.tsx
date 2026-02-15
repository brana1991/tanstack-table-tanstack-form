import type { CellContext } from '@tanstack/react-table'
import type { Employee, TableMeta } from '../types'
import styles from './ActionsCell.module.css'

export function ActionsCell({ row, table }: CellContext<Employee, unknown>) {
  const meta = table.options.meta as TableMeta
  const isEditing = !!meta.editingRows[row.original.id]

  if (isEditing) {
    return (
      <div className={styles.actions}>
        <button
          className={styles.saveBtn}
          onClick={() => meta.saveRow(row.original.id)}
        >
          <CheckIcon /> Save
        </button>
        <button
          className={styles.cancelBtn}
          onClick={() => meta.cancelRow(row.original.id)}
        >
          <XIcon /> Cancel
        </button>
      </div>
    )
  }

  return (
    <button
      className={styles.editBtn}
      onClick={() => meta.editRow(row.original.id)}
    >
      <PenIcon /> Edit
    </button>
  )
}

// Tiny inline SVG icons
function PenIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}
