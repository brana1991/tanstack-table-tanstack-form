import type { RowData } from '@tanstack/react-table'

/**
 * Shared module augmentation for @tanstack/react-table.
 * All meta fields are optional so both variations can coexist.
 */
declare module '@tanstack/react-table' {
  interface TableMeta<TData extends RowData> {
    // Per-row edit pattern
    editingRows?: Record<string, boolean>
    editRow?: (id: string) => void
    cancelRow?: (id: string) => void
    saveRow?: (id: string) => void
    updateDraft?: (id: string, columnId: string, value: unknown) => void
    // Whole-table form pattern
    isEditing?: boolean
    updateField?: (rowId: string, field: string, value: unknown) => void
    errors?: { allocationSum?: string; fields: Record<string, string> }
  }

  interface ColumnMeta<TData extends RowData, TValue> {
    type?: string
    options?: string[]
    editable?: boolean
    suffix?: string
    align?: 'left' | 'right' | 'center'
  }
}
