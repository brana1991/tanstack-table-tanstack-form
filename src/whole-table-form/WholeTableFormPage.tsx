import { useState } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type SortingState,
} from '@tanstack/react-table'

import { budgetColumns } from './columns'
import { useWholeTableForm } from './useWholeTableForm'
import { AllocationBar } from './components/AllocationBar'
import styles from './WholeTableForm.module.css'

export function WholeTableFormPage() {
  const {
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
  } = useWholeTableForm()

  const [sorting, setSorting] = useState<SortingState>([])

  const table = useReactTable({
    data: formData,
    columns: budgetColumns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getRowId: (row) => row.id,
    meta: {
      isEditing,
      updateField,
      errors,
    },
  })

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <div>
            <h1>Budget Allocation</h1>
            <p>
              Whole-table form — editing one row's allocation rebalances all other
              unlocked rows. Lock rows to protect them from redistribution.
            </p>
          </div>
          <div className={styles.headerActions}>
            {!isEditing ? (
              <button className={styles.editAllBtn} onClick={startEditing}>
                Edit Budget
              </button>
            ) : (
              <div className={styles.editActions}>
                <button
                  className={styles.saveAllBtn}
                  onClick={saveAll}
                  disabled={hasErrors}
                  title={hasErrors ? 'Fix validation errors first' : 'Save all changes'}
                >
                  Save All
                </button>
                <button className={styles.cancelAllBtn} onClick={cancelEditing}>
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Total budget control */}
        <div className={styles.budgetControl}>
          <label className={styles.budgetLabel}>Total Budget</label>
          {isEditing ? (
            <div className={styles.budgetInputRow}>
              <span className={styles.budgetPrefix}>$</span>
              <input
                className={styles.budgetInput}
                type="number"
                step={100000}
                min={0}
                value={totalBudget}
                onChange={(e) => updateTotalBudget(Number(e.target.value) || 0)}
              />
            </div>
          ) : (
            <span className={styles.budgetValue}>${totalBudget.toLocaleString()}</span>
          )}
        </div>

        {/* Allocation visualization */}
        <AllocationBar rows={formData} />

        {/* Validation banner */}
        {isEditing && errors.allocationSum && (
          <div className={styles.errorBanner}>
            ⚠️ {errors.allocationSum}
          </div>
        )}

        {/* Table */}
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((header) => {
                    const canSort = header.column.getCanSort()
                    const sorted = header.column.getIsSorted()
                    const align = header.column.columnDef.meta?.align || 'left'
                    return (
                      <th
                        key={header.id}
                        onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                        className={canSort ? styles.sortable : undefined}
                        style={{ width: header.column.getSize(), textAlign: align }}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {canSort && (
                          <span className={sorted ? styles.sortActive : styles.sortIdle}>
                            {sorted === 'asc' ? ' ↑' : sorted === 'desc' ? ' ↓' : ' ↕'}
                          </span>
                        )}
                      </th>
                    )
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className={
                    isEditing
                      ? row.original.locked
                        ? styles.lockedRow
                        : styles.editingRow
                      : styles.row
                  }
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      style={{ textAlign: cell.column.columnDef.meta?.align || 'left' }}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            {/* Footer totals */}
            <tfoot>
              <tr className={styles.totalRow}>
                <td colSpan={2}><strong>Totals</strong></td>
                <td style={{ textAlign: 'right' }}>
                  <strong>{formData.reduce((s, r) => s + r.headcount, 0)}</strong>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <strong className={Math.abs(allocationSum - 100) > 0.5 ? styles.errorText : ''}>
                    {allocationSum.toFixed(1)}%
                  </strong>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <strong>${totalAmount.toLocaleString()}</strong>
                </td>
                <td colSpan={2}></td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Save log */}
        {saveLog.length > 0 && (
          <div className={styles.logPanel}>
            <div className={styles.logTitle}>Batch Save Log (partial updates)</div>
            {saveLog.map((entry, i) => (
              <div key={i} className={styles.logEntry}>
                <div className={styles.logTime}>[{entry.timestamp}] — {entry.changes.length} row(s) changed:</div>
                {entry.changes.map((ch, j) => (
                  <div key={j} className={styles.logRow}>
                    &nbsp;&nbsp;{ch.id} → <code>{JSON.stringify(ch.changes)}</code>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Notes */}
        <div className={styles.notes}>
          <h3>How this works</h3>
          <p>
            <strong>Single form, multiple rows.</strong> The entire table is one form state.
            There's no per-row Edit — it's "Edit Budget" for the whole table.
          </p>
          <p>
            <strong>Cross-row side effects.</strong> Changing one row's allocation triggers{' '}
            <code>rebalanceAllocations()</code> which proportionally adjusts all other unlocked rows.
            Try changing Engineering's allocation and watch the others move.
          </p>
          <p>
            <strong>Lock rows.</strong> Click 🔓 to lock a row — it won't be affected by rebalancing.
            Locked rows keep their allocation fixed while others absorb the change.
          </p>
          <p>
            <strong>Total budget.</strong> Changing the total budget recomputes all amounts
            (but keeps percentages the same). This is another "one edit → all rows update" pattern.
          </p>
          <p>
            <strong>Form-level validation.</strong> Allocations must sum to 100%.
            The error banner and red total show when they don't. Save is disabled until valid.
          </p>
          <p>
            <strong>Batch partial updates.</strong> On save, every row is diffed against its snapshot.
            Only changed rows (and only their changed fields) go into the payload.
          </p>
          <p>
            <strong>TanStack Form equivalent.</strong> Replace <code>useWholeTableForm</code> with a single{' '}
            <code>useForm&lt;BudgetFormState&gt;</code> where <code>rows</code> is an array field.
            Cross-row logic goes in <code>onChange</code> validators or <code>onChangeAsync</code>.
            Use <code>form.setFieldValue('rows', rebalancedRows)</code> to update all rows at once.
          </p>
        </div>
      </div>
    </div>
  )
}
