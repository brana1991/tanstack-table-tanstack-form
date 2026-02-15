import type { BudgetRow, Priority } from './types'

// ── Seed data ───────────────────────────────────────────────────────────

export const PRIORITIES: Priority[] = ['Critical', 'High', 'Medium', 'Low']

const DEPARTMENTS = [
  { department: 'Engineering',  lead: 'Alex Chen',       headcount: 42, allocation: 30, priority: 'Critical' as Priority, locked: false },
  { department: 'Marketing',    lead: 'Jordan Patel',    headcount: 18, allocation: 20, priority: 'High' as Priority,     locked: false },
  { department: 'Sales',        lead: 'Taylor Kim',      headcount: 25, allocation: 18, priority: 'High' as Priority,     locked: false },
  { department: 'Design',       lead: 'Morgan Tanaka',   headcount: 12, allocation: 10, priority: 'Medium' as Priority,   locked: false },
  { department: 'Operations',   lead: 'Casey Rivera',    headcount: 15, allocation: 8,  priority: 'Medium' as Priority,   locked: false },
  { department: 'Finance',      lead: 'Quinn Larsen',    headcount: 8,  allocation: 6,  priority: 'Low' as Priority,      locked: false },
  { department: 'HR',           lead: 'Avery Dubois',    headcount: 6,  allocation: 5,  priority: 'Low' as Priority,      locked: false },
  { department: 'Legal',        lead: 'Blake Volkov',    headcount: 4,  allocation: 3,  priority: 'Low' as Priority,      locked: false },
]

export const DEFAULT_TOTAL_BUDGET = 2_000_000

export function makeBudgetData(totalBudget: number): BudgetRow[] {
  return DEPARTMENTS.map((d, i) => ({
    id: `dept-${i + 1}`,
    ...d,
    amount: Math.round(totalBudget * (d.allocation / 100)),
  }))
}

// ── Cross-row rebalance logic ───────────────────────────────────────────
/**
 * When one row's allocation changes, redistribute the difference
 * proportionally across all OTHER unlocked rows.
 *
 * This is the key "one edit affects many rows" pattern.
 *
 * Rules:
 *  - Locked rows are never adjusted
 *  - The edited row keeps its new value
 *  - Remaining unlocked rows absorb the difference proportionally
 *  - Total always stays at 100%
 *  - Amounts are recomputed from allocations
 */
export function rebalanceAllocations(
  rows: BudgetRow[],
  editedId: string,
  newAllocation: number,
  totalBudget: number,
): BudgetRow[] {
  // Clamp the new value
  const clamped = Math.max(0, Math.min(100, newAllocation))

  // Separate rows into categories
  const editedRow = rows.find(r => r.id === editedId)!
  const lockedRows = rows.filter(r => r.locked && r.id !== editedId)
  const otherUnlocked = rows.filter(r => !r.locked && r.id !== editedId)

  // How much allocation is "fixed" (locked rows + the edited row)
  const lockedSum = lockedRows.reduce((s, r) => s + r.allocation, 0)
  const remaining = 100 - lockedSum - clamped

  // Distribute `remaining` across otherUnlocked proportionally
  const otherCurrentSum = otherUnlocked.reduce((s, r) => s + r.allocation, 0)

  const updated = rows.map(r => {
    if (r.id === editedId) {
      // The row the user just changed
      const alloc = clamped
      return { ...r, allocation: alloc, amount: Math.round(totalBudget * (alloc / 100)) }
    }
    if (r.locked) {
      // Locked rows don't move
      return { ...r, amount: Math.round(totalBudget * (r.allocation / 100)) }
    }
    // Proportionally redistribute
    let alloc: number
    if (otherCurrentSum === 0) {
      // Edge case: all other rows were at 0, split evenly
      alloc = otherUnlocked.length > 0 ? remaining / otherUnlocked.length : 0
    } else {
      alloc = (r.allocation / otherCurrentSum) * remaining
    }
    // Round to 1 decimal
    alloc = Math.round(alloc * 10) / 10
    return { ...r, allocation: alloc, amount: Math.round(totalBudget * (alloc / 100)) }
  })

  return updated
}

/**
 * Recompute amounts when total budget changes (affects ALL rows).
 */
export function recomputeAmounts(rows: BudgetRow[], totalBudget: number): BudgetRow[] {
  return rows.map(r => ({
    ...r,
    amount: Math.round(totalBudget * (r.allocation / 100)),
  }))
}

// ── Diff: returns all rows that changed vs original ─────────────────────

export function diffRows(
  original: BudgetRow[],
  updated: BudgetRow[],
): Array<{ id: string; changes: Record<string, unknown> }> {
  const diffs: Array<{ id: string; changes: Record<string, unknown> }> = []
  for (let i = 0; i < updated.length; i++) {
    const o = original[i]
    const u = updated[i]
    const changes: Record<string, unknown> = {}
    for (const key of Object.keys(u) as (keyof BudgetRow)[]) {
      if (o[key] !== u[key]) changes[key] = u[key]
    }
    if (Object.keys(changes).length > 0) {
      diffs.push({ id: u.id, changes })
    }
  }
  return diffs
}
