import { useState, useEffect } from 'react'
import type { CellContext } from '@tanstack/react-table'
import type { Employee, TableMeta } from '../types'
import { StatusBadge } from './StatusBadge'
import styles from './EditableCell.module.css'

/**
 * EditableCell
 *
 * Renders either a read-only display or an input control based on
 * whether the row is in edit mode (checked via table.options.meta.editingRows).
 *
 * This pattern uses TanStack Table's `meta` on both columns (for config)
 * and the table instance (for edit state + handlers).
 *
 * IMPORTANT: Each cell manages its own local state and syncs to the
 * parent draft on blur/change. This avoids re-rendering the entire
 * table on every keystroke.
 */
export function EditableCell({ getValue, row, column, table }: CellContext<Employee, unknown>) {
  const initialValue = getValue()
  const meta = column.columnDef.meta
  const tableMeta = table.options.meta as TableMeta
  const isEditing = !!tableMeta.editingRows[row.original.id]
  const editable = meta?.editable !== false

  const [value, setValue] = useState(initialValue)

  // Sync with external data changes (e.g. after cancel/revert)
  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  // ── Read-only mode ──────────────────────────────────────────────────
  if (!isEditing || !editable) {
    if (meta?.type === 'currency') {
      return <span className={styles.currency}>{'$' + Number(initialValue).toLocaleString()}</span>
    }
    if (meta?.type === 'status') {
      return <StatusBadge value={initialValue as Employee['status']} />
    }
    return <span>{String(initialValue ?? '')}</span>
  }

  // ── Edit mode ───────────────────────────────────────────────────────
  const commit = (v: unknown) => {
    tableMeta.updateDraft(row.original.id, column.id, v)
  }

  // Select / Status dropdown
  if (meta?.type === 'select' || meta?.type === 'status') {
    return (
      <select
        className={styles.input}
        value={value as string}
        onChange={(e) => {
          setValue(e.target.value)
          commit(e.target.value)
        }}
      >
        {(meta.options ?? []).map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    )
  }

  // Currency (number input)
  if (meta?.type === 'currency') {
    return (
      <input
        className={styles.input}
        type="number"
        step={1000}
        min={0}
        value={value as number}
        onChange={(e) => setValue(Number(e.target.value))}
        onBlur={() => commit(value)}
        style={{ width: 100 }}
      />
    )
  }

  // Date
  if (meta?.type === 'date') {
    return (
      <input
        className={styles.input}
        type="date"
        value={value as string}
        onChange={(e) => {
          setValue(e.target.value)
          commit(e.target.value)
        }}
        style={{ width: 145 }}
      />
    )
  }

  // Default text / email
  return (
    <input
      className={styles.input}
      type={meta?.type === 'email' ? 'email' : 'text'}
      value={value as string}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => commit(value)}
    />
  )
}
