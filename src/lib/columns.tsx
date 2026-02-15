import { createColumnHelper } from '@tanstack/react-table'
import type { Employee } from '../types'
import { DEPARTMENTS, STATUSES } from '../lib/data'
import { EditableCell } from '../components/EditableCell'
import { ActionsCell } from '../components/ActionsCell'

const col = createColumnHelper<Employee>()

/**
 * Column definitions.
 *
 * Each column's `meta` describes:
 *  - type:     how to render the edit control (text, select, currency, date, status)
 *  - options:  for select/status dropdowns
 *  - editable: false to disable editing for that column (e.g. ID)
 *
 * The `cell: EditableCell` component reads this meta and renders accordingly.
 */
export const columns = [
  col.accessor('id', {
    header: 'ID',
    size: 100,
    meta: { type: 'text', editable: false },
  }),

  col.accessor('firstName', {
    header: 'First Name',
    size: 120,
    cell: EditableCell,
    meta: { type: 'text' },
  }),

  col.accessor('lastName', {
    header: 'Last Name',
    size: 120,
    cell: EditableCell,
    meta: { type: 'text' },
  }),

  col.accessor('email', {
    header: 'Email',
    size: 220,
    cell: EditableCell,
    meta: { type: 'email' },
  }),

  col.accessor('department', {
    header: 'Dept',
    size: 140,
    cell: EditableCell,
    meta: { type: 'select', options: DEPARTMENTS },
  }),

  col.accessor('salary', {
    header: 'Salary',
    size: 110,
    cell: EditableCell,
    meta: { type: 'currency' },
  }),

  col.accessor('status', {
    header: 'Status',
    size: 120,
    cell: EditableCell,
    meta: { type: 'status', options: STATUSES },
  }),

  col.accessor('startDate', {
    header: 'Start Date',
    size: 140,
    cell: EditableCell,
    meta: { type: 'date' },
  }),

  col.display({
    id: 'actions',
    header: 'Actions',
    size: 170,
    cell: ActionsCell,
  }),
]
