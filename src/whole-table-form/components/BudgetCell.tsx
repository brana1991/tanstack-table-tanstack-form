import { useState, useEffect } from 'react'
import type { CellContext } from '@tanstack/react-table'
import type { BudgetRow } from '../types'
import styles from './BudgetCell.module.css'

/**
 * BudgetCell
 *
 * Similar to EditableCell from the per-row variation, but:
 * - Reads `meta.isEditing` (whole-table toggle, not per-row)
 * - Calls `meta.updateField(rowId, field, value)` which may trigger
 *   cross-row side effects (like rebalancing allocations)
 * - Shows field-level errors from `meta.errors.fields`
 */
export function BudgetCell({ getValue, row, column, table }: CellContext<BudgetRow, unknown>) {
  const initialValue = getValue()
  const meta = column.columnDef.meta
  const tableMeta = table.options.meta!
  const isEditing = !!tableMeta.isEditing
  const editable = meta?.editable !== false
  const isLocked = row.original.locked

  const [localValue, setLocalValue] = useState(initialValue)

  useEffect(() => {
    setLocalValue(initialValue)
  }, [initialValue])

  const fieldKey = `${row.original.id}.${column.id}`
  const error = tableMeta.errors?.fields[fieldKey]

  // ── Read-only mode ──────────────────────────────────────────────────
  if (!isEditing || !editable || isLocked) {
    if (meta?.type === 'currency') {
      return <span className={styles.currency}>{'$' + Number(initialValue).toLocaleString()}</span>
    }
    if (meta?.type === 'percent') {
      return (
        <span className={styles.percent}>
          {Number(initialValue).toFixed(1)}%
          {isLocked && isEditing && <span className={styles.lockIcon} title="Locked">🔒</span>}
        </span>
      )
    }
    if (meta?.type === 'priority') {
      return <PriorityBadge value={initialValue as string} />
    }
    return <span>{String(initialValue ?? '')}</span>
  }

  // ── Edit mode ───────────────────────────────────────────────────────
  const commit = (v: unknown) => {
    tableMeta.updateField?.(row.original.id, column.id, v)
  }

  if (meta?.type === 'percent') {
    return (
      <div className={styles.fieldWrapper}>
        <div className={styles.inputRow}>
          <input
            className={`${styles.input} ${error ? styles.inputError : ''}`}
            type="number"
            step={0.5}
            min={0}
            max={100}
            value={localValue as number}
            onChange={(e) => {
              const v = parseFloat(e.target.value) || 0
              setLocalValue(v)
              commit(v)
            }}
            style={{ width: 70 }}
          />
          <span className={styles.suffix}>%</span>
        </div>
        {error && <div className={styles.error}>{error}</div>}
      </div>
    )
  }

  if (meta?.type === 'priority') {
    return (
      <select
        className={styles.input}
        value={localValue as string}
        onChange={(e) => { setLocalValue(e.target.value); commit(e.target.value) }}
      >
        {(meta.options ?? []).map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    )
  }

  if (meta?.type === 'number') {
    return (
      <input
        className={styles.input}
        type="number"
        min={0}
        value={localValue as number}
        onChange={(e) => { const v = parseInt(e.target.value) || 0; setLocalValue(v); commit(v) }}
        style={{ width: 65 }}
      />
    )
  }

  // Default text
  return (
    <input
      className={styles.input}
      type="text"
      value={localValue as string}
      onChange={(e) => setLocalValue(e.target.value)}
      onBlur={() => commit(localValue)}
    />
  )
}

// ── Priority badge ──────────────────────────────────────────────────────

function PriorityBadge({ value }: { value: string }) {
  const colors: Record<string, { bg: string; fg: string; bd: string }> = {
    Critical: { bg: '#fee2e2', fg: '#991b1b', bd: '#fecaca' },
    High:     { bg: '#fff7ed', fg: '#9a3412', bd: '#fed7aa' },
    Medium:   { bg: '#fefce8', fg: '#854d0e', bd: '#fde68a' },
    Low:      { bg: '#f0fdf4', fg: '#166534', bd: '#bbf7d0' },
  }
  const c = colors[value] || colors.Medium
  return (
    <span
      className={styles.badge}
      style={{ background: c.bg, color: c.fg, borderColor: c.bd }}
    >
      {value}
    </span>
  )
}
