import { useState } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type SortingState,
} from '@tanstack/react-table'

import { makeData } from './lib/data'
import { columns } from './lib/columns'
import { useEditableTable } from './hooks/useEditableTable'
import { ChangeLog } from './components/ChangeLog'
import styles from './App.module.css'

const INITIAL_DATA = makeData(50)

export default function App() {
  const {
    data,
    editingRows,
    editRow,
    cancelRow,
    saveRow,
    updateDraft,
    changeLogs,
    editingCount,
  } = useEditableTable(INITIAL_DATA)

  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  // ── TanStack Table instance ────────────────────────────────────────
  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,

    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),

    // CRITICAL: stable row identity so edits survive sort/filter/paginate
    getRowId: (row) => row.id,

    initialState: {
      pagination: { pageSize: 10 },
    },

    // Pass edit state + handlers to all cells via meta
    meta: {
      editingRows,
      editRow,
      cancelRow,
      saveRow,
      updateDraft,
    },
  })

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <h1>Editable Data Table</h1>
          <p>
            TanStack Table with per-row Edit / Save / Cancel · Sorting &amp; filtering
            stay stable during edits · Only changed fields sent on save
          </p>
        </div>

        {/* Toolbar */}
        <div className={styles.toolbar}>
          <input
            className={styles.search}
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search employees..."
          />
          <div className={styles.toolbarRight}>
            {editingCount > 0 && (
              <span className={styles.editBadge}>
                {editingCount} row{editingCount > 1 ? 's' : ''} editing
              </span>
            )}
            <span className={styles.recordCount}>
              {table.getFilteredRowModel().rows.length} records
            </span>
          </div>
        </div>

        {/* Table */}
        <div className={styles.tableWrapper}>
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id}>
                    {hg.headers.map((header) => {
                      const canSort = header.column.getCanSort()
                      const sorted = header.column.getIsSorted()
                      return (
                        <th
                          key={header.id}
                          onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                          className={canSort ? styles.sortable : undefined}
                          style={{ width: header.column.getSize() }}
                        >
                          <span className={styles.thContent}>
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {canSort && (
                              <span className={sorted ? styles.sortActive : styles.sortIdle}>
                                {sorted === 'asc' ? '↑' : sorted === 'desc' ? '↓' : '↕'}
                              </span>
                            )}
                          </span>
                        </th>
                      )
                    })}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map((row) => {
                  const isEd = !!editingRows[row.original.id]
                  return (
                    <tr key={row.id} className={isEd ? styles.editingRow : styles.row}>
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  )
                })}
                {table.getRowModel().rows.length === 0 && (
                  <tr>
                    <td colSpan={columns.length} className={styles.empty}>
                      No matching records.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className={styles.pagination}>
            <div className={styles.pagBtns}>
              <button onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}>«</button>
              <button onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>‹</button>
              <span className={styles.pageInfo}>
                Page <strong>{table.getState().pagination.pageIndex + 1}</strong> of {table.getPageCount()}
              </span>
              <button onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>›</button>
              <button onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()}>»</button>
            </div>
            <select
              className={styles.pagSize}
              value={table.getState().pagination.pageSize}
              onChange={(e) => table.setPageSize(Number(e.target.value))}
            >
              {[10, 20, 30, 50].map((s) => (
                <option key={s} value={s}>Show {s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Change log */}
        <ChangeLog logs={changeLogs} />

        {/* Architecture notes */}
        <div className={styles.notes}>
          <h3>Architecture Notes</h3>
          <p>
            <strong>Stable row identity</strong> —{' '}
            <code>getRowId: row =&gt; row.id</code> ensures edits persist through
            sort, filter, and pagination changes.
          </p>
          <p>
            <strong>Per-row edit mode</strong> — Each row has independent Edit / Save
            / Cancel. Multiple rows can be edited simultaneously without interference.
          </p>
          <p>
            <strong>Draft snapshots</strong> — When Edit is clicked, the original row
            is cloned into a snapshot map. Cancel reverts to the snapshot. Save commits
            and computes a diff.
          </p>
          <p>
            <strong>Partial updates</strong> — On save, <code>getChangedFields()</code>{' '}
            diffs original vs edited. Only changed fields would go to the API. Check
            the yellow Change Log panel.
          </p>
          <p>
            <strong>TanStack Form integration path</strong> — Replace{' '}
            <code>useEditableTable</code> with <code>useForm</code> per-row (in a
            TableRow component) or a single form with{' '}
            <code>useFieldArray</code> for the whole table. The key: call{' '}
            <code>useForm</code> in row-level components to avoid hook-rule violations.
          </p>
        </div>
      </div>
    </div>
  )
}
