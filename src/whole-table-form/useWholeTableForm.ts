import { useState, useCallback, useMemo } from 'react'
import type { BudgetRow, FormErrors } from './types'
import {
  makeBudgetData,
  DEFAULT_TOTAL_BUDGET,
  rebalanceAllocations,
  recomputeAmounts,
  diffRows,
} from './data'

/**
 * useWholeTableForm
 *
 * The entire table is ONE form. Editing a cell can trigger cross-row side effects.
 *
 * KEY DIFFERENCE from per-row editing:
 * ────────────────────────────────────
 * - There's a single "Edit All" / "Save All" / "Cancel All" toggle
 * - Changing allocation on one row rebalances ALL other unlocked rows
 * - Changing the total budget recomputes ALL amounts
 * - Validation is form-level (allocations must sum to 100)
 * - On save, we diff the entire form and produce a batch update payload
 *
 * HOW THIS MAPS TO TANSTACK FORM:
 * ────────────────────────────────
 * Replace `formData` with:
 *   const form = useForm<BudgetFormState>({
 *     defaultValues: { totalBudget: 2_000_000, rows: initialRows },
 *     onSubmit: ({ value }) => api.batchUpdate(diffRows(snapshot, value.rows)),
 *     validators: {
 *       onChange: ({ value }) => {
 *         const sum = value.rows.reduce((s, r) => s + r.allocation, 0)
 *         return Math.abs(sum - 100) > 0.1 ? 'Allocations must sum to 100%' : undefined
 *       }
 *     }
 *   })
 *
 * Then in updateField, use form.setFieldValue + form.validateField.
 * The cross-row rebalance logic stays the same — you'd call
 *   form.setFieldValue('rows', rebalanceAllocations(...))
 * which updates all rows at once.
 */
export function useWholeTableForm() {
  const [isEditing, setIsEditing] = useState(false)
  const [totalBudget, setTotalBudget] = useState(DEFAULT_TOTAL_BUDGET)
  const [formData, setFormData] = useState<BudgetRow[]>(() => makeBudgetData(DEFAULT_TOTAL_BUDGET))
  const [snapshot, setSnapshot] = useState<BudgetRow[]>([])
  const [snapshotBudget, setSnapshotBudget] = useState(DEFAULT_TOTAL_BUDGET)
  const [saveLog, setSaveLog] = useState<Array<{ timestamp: string; changes: Array<{ id: string; changes: Record<string, unknown> }> }>>([])

  // ── Validation ──────────────────────────────────────────────────────
  const errors = useMemo<FormErrors>(() => {
    const e: FormErrors = { fields: {} }
    const sum = formData.reduce((s, r) => s + r.allocation, 0)
    if (Math.abs(sum - 100) > 0.5) {
      e.allocationSum = `Allocations sum to ${sum.toFixed(1)}% (must be 100%)`
    }
    // Per-row: allocation can't be negative
    for (const r of formData) {
      if (r.allocation < 0) {
        e.fields[`${r.id}.allocation`] = 'Cannot be negative'
      }
    }
    return e
  }, [formData])

  const hasErrors = !!errors.allocationSum || Object.keys(errors.fields).length > 0

  // ── Enter edit mode ─────────────────────────────────────────────────
  const startEditing = useCallback(() => {
    setSnapshot(formData.map(r => ({ ...r })))
    setSnapshotBudget(totalBudget)
    setIsEditing(true)
  }, [formData, totalBudget])

  // ── Cancel: revert everything ───────────────────────────────────────
  const cancelEditing = useCallback(() => {
    setFormData(snapshot.map(r => ({ ...r })))
    setTotalBudget(snapshotBudget)
    setIsEditing(false)
  }, [snapshot, snapshotBudget])

  // ── Save: diff + log ────────────────────────────────────────────────
  const saveAll = useCallback(() => {
    if (hasErrors) return

    const diffs = diffRows(snapshot, formData)
    if (diffs.length > 0) {
      setSaveLog(prev => [{
        timestamp: new Date().toLocaleTimeString(),
        changes: diffs,
      }, ...prev].slice(0, 10))

      // ─── THIS IS WHERE YOU'D CALL YOUR API ───
      // await api.batchUpdate(diffs)
      console.log('[BATCH SAVE]', diffs)
    }

    setSnapshot([])
    setIsEditing(false)
  }, [formData, snapshot, hasErrors])

  // ── Update a single field (with cross-row side effects) ─────────────
  const updateField = useCallback((rowId: string, field: keyof BudgetRow, value: unknown) => {
    setFormData(prev => {
      // CROSS-ROW EFFECT: allocation change → rebalance others
      if (field === 'allocation') {
        return rebalanceAllocations(prev, rowId, value as number, totalBudget)
      }

      // CROSS-ROW EFFECT: locking a row might need rebalance if allocations are off
      if (field === 'locked') {
        return prev.map(r => r.id === rowId ? { ...r, locked: value as boolean } : r)
      }

      // Simple single-row update for other fields
      return prev.map(r =>
        r.id === rowId ? { ...r, [field]: value } as BudgetRow : r
      )
    })
  }, [totalBudget])

  // ── Update total budget (affects ALL rows) ──────────────────────────
  const updateTotalBudget = useCallback((newBudget: number) => {
    setTotalBudget(newBudget)
    setFormData(prev => recomputeAmounts(prev, newBudget))
  }, [])

  // ── Computed values ─────────────────────────────────────────────────
  const allocationSum = formData.reduce((s, r) => s + r.allocation, 0)
  const totalAmount = formData.reduce((s, r) => s + r.amount, 0)

  return {
    isEditing,
    formData,
    totalBudget,
    errors,
    hasErrors,
    allocationSum,
    totalAmount,
    startEditing,
    cancelEditing,
    saveAll,
    updateField,
    updateTotalBudget,
    saveLog,
  }
}
