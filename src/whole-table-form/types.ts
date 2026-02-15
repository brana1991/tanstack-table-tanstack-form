// ── Domain: Budget allocation across departments ────────────────────────

export type BudgetRow = {
  id: string
  department: string
  lead: string
  headcount: number
  /** Allocation as a percentage of total budget (0-100) */
  allocation: number
  /** Computed: totalBudget * (allocation / 100) */
  amount: number
  priority: Priority
  locked: boolean
}

export type Priority = 'Critical' | 'High' | 'Medium' | 'Low'

// ── Form state: the entire table is one form ────────────────────────────

export type BudgetFormState = {
  totalBudget: number
  rows: BudgetRow[]
}

// ── What we pass through table meta ─────────────────────────────────────

export interface WholeTableMeta {
  isEditing: boolean
  updateField: (rowId: string, field: string, value: unknown) => void
  errors: FormErrors
}

export type FormErrors = {
  allocationSum?: string
  fields: Record<string, string>
}

// ── TanStack Table module augmentation ──────────────────────────────────
// Note: Main augmentation is in per-row-edit/types.ts

import type { RowData } from '@tanstack/react-table'

declare module '@tanstack/react-table' {
  interface TableMeta<TData extends RowData> {
    isEditing?: boolean
    updateField?: (rowId: string, field: string, value: unknown) => void
    errors?: FormErrors
  }
}
