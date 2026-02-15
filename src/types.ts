import type { RowData } from '@tanstack/react-table'

// ── Domain types ────────────────────────────────────────────────────────

export type Employee = {
  id: string
  firstName: string
  lastName: string
  email: string
  department: string
  salary: number
  status: EmployeeStatus
  startDate: string
}

export type EmployeeStatus = 'Active' | 'On Leave' | 'Probation' | 'Remote'

// ── Column meta: describes how each column behaves in edit mode ─────────

export type ColumnType = 'text' | 'email' | 'number' | 'currency' | 'date' | 'select' | 'status'

export interface EditableColumnMeta {
  /** Input type when in edit mode */
  type: ColumnType
  /** Options for select / status columns */
  options?: string[]
  /** Whether the column is editable (default true if meta is present) */
  editable?: boolean
}

// ── Table meta: passed via useReactTable({ meta }) ──────────────────────

export interface TableMeta {
  editingRows: Record<string, boolean>
  editRow: (id: string) => void
  cancelRow: (id: string) => void
  saveRow: (id: string) => void
  updateDraft: (id: string, columnId: string, value: unknown) => void
}

// ── Extend TanStack Table types ─────────────────────────────────────────

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface TableMeta<TData extends RowData> {
    editingRows: Record<string, boolean>
    editRow: (id: string) => void
    cancelRow: (id: string) => void
    saveRow: (id: string) => void
    updateDraft: (id: string, columnId: string, value: unknown) => void
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    type: ColumnType
    options?: string[]
    editable?: boolean
  }
}

// ── Change log entry ────────────────────────────────────────────────────

export interface ChangeLogEntry {
  id: string
  changes: Record<string, unknown>
  timestamp: string
}
