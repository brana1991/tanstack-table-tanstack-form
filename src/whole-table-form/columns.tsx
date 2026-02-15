import { createColumnHelper } from '@tanstack/react-table'
import type { BudgetRow } from './types'
import { PRIORITIES } from './data'
import { BudgetCell } from './components/BudgetCell'
import { LockCell } from './components/LockCell'

const col = createColumnHelper<BudgetRow>()

export const budgetColumns = [
  col.accessor('department', {
    header: 'Department',
    size: 140,
    cell: BudgetCell,
    meta: { type: 'text', editable: false },
  }),

  col.accessor('lead', {
    header: 'Lead',
    size: 140,
    cell: BudgetCell,
    meta: { type: 'text' },
  }),

  col.accessor('headcount', {
    header: 'Headcount',
    size: 90,
    cell: BudgetCell,
    meta: { type: 'number', align: 'right' },
  }),

  col.accessor('allocation', {
    header: 'Allocation %',
    size: 120,
    cell: BudgetCell,
    meta: { type: 'percent', align: 'right' },
  }),

  col.accessor('amount', {
    header: 'Amount',
    size: 130,
    cell: BudgetCell,
    meta: { type: 'currency', editable: false, align: 'right' },
  }),

  col.accessor('priority', {
    header: 'Priority',
    size: 110,
    cell: BudgetCell,
    meta: { type: 'priority', options: PRIORITIES },
  }),

  col.accessor('locked', {
    header: 'Lock',
    size: 100,
    cell: LockCell,
  }),
]
