import { useState, useCallback } from 'react'
import type { Employee, ChangeLogEntry } from '../types'
import { getChangedFields } from '../lib/data'

/**
 * useEditableTable
 *
 * Manages per-row editing state, draft snapshots, and partial-update diffing.
 *
 * KEY DESIGN DECISIONS:
 * ─────────────────────
 * 1. editingRows is keyed by row.id (not array index) → stable across sort/filter/paginate
 * 2. When Edit is clicked, we snapshot the original row into `snapshots`
 * 3. Draft changes update both `drafts` (for save) and `data` (for live preview)
 * 4. Cancel → restore from snapshot. Save → diff snapshot vs draft, log changes.
 * 5. This hook could be swapped for TanStack Form in production (see notes in README)
 */
export function useEditableTable(initialData: Employee[]) {
  const [data, setData] = useState<Employee[]>(initialData)
  const [snapshots, setSnapshots] = useState<Record<string, Employee>>({})
  const [drafts, setDrafts] = useState<Record<string, Employee>>({})
  const [editingRows, setEditingRows] = useState<Record<string, boolean>>({})
  const [changeLogs, setChangeLogs] = useState<ChangeLogEntry[]>([])

  // ── Enter edit mode for a row ──────────────────────────────────────
  const editRow = useCallback((id: string) => {
    const row = data.find(r => r.id === id)
    if (!row) return

    // Snapshot the current state so we can revert on cancel
    setSnapshots(prev => ({ ...prev, [id]: { ...row } }))
    setDrafts(prev => ({ ...prev, [id]: { ...row } }))
    setEditingRows(prev => ({ ...prev, [id]: true }))
  }, [data])

  // ── Cancel editing: revert to snapshot ─────────────────────────────
  const cancelRow = useCallback((id: string) => {
    const snap = snapshots[id]
    if (snap) {
      // Restore original row data
      setData(prev => prev.map(r => r.id === id ? { ...snap } : r))
    }
    // Clean up state
    setSnapshots(prev => { const n = { ...prev }; delete n[id]; return n })
    setDrafts(prev => { const n = { ...prev }; delete n[id]; return n })
    setEditingRows(prev => { const n = { ...prev }; delete n[id]; return n })
  }, [snapshots])

  // ── Update a single field in the draft ─────────────────────────────
  const updateDraft = useCallback((id: string, columnId: string, value: unknown) => {
    setDrafts(prev => ({
      ...prev,
      [id]: { ...prev[id], [columnId]: value } as Employee,
    }))
    // Also update visible data for immediate feedback
    setData(prev => prev.map(r =>
      r.id === id ? { ...r, [columnId]: value } as Employee : r
    ))
  }, [])

  // ── Save: compute diff, log partial update, commit ─────────────────
  const saveRow = useCallback((id: string) => {
    const snap = snapshots[id]
    const draft = drafts[id]
    if (!snap || !draft) return

    // Compute what actually changed (partial update payload)
    const changes = getChangedFields(snap, draft)
    if (changes) {
      setChangeLogs(prev => [
        {
          id,
          changes,
          timestamp: new Date().toLocaleTimeString(),
        },
        ...prev,
      ].slice(0, 30))

      // ─── THIS IS WHERE YOU'D CALL YOUR API ───
      // await api.patch(`/employees/${id}`, changes)
      // Only sending changed fields, not the whole row!
      console.log(`[SAVE] Row ${id} — partial update:`, changes)
    }

    // Commit draft to data
    setData(prev => prev.map(r => r.id === id ? { ...draft } : r))

    // Clean up
    setSnapshots(prev => { const n = { ...prev }; delete n[id]; return n })
    setDrafts(prev => { const n = { ...prev }; delete n[id]; return n })
    setEditingRows(prev => { const n = { ...prev }; delete n[id]; return n })
  }, [snapshots, drafts])

  return {
    data,
    setData,
    editingRows,
    editRow,
    cancelRow,
    saveRow,
    updateDraft,
    changeLogs,
    editingCount: Object.keys(editingRows).length,
  }
}
