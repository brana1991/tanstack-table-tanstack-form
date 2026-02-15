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

import { makeData } from './data'
import { columns } from './columns'
import { useEditableTable } from './useEditableTable'
import styles from './PerRowEdit.module.css'

const INITIAL_DATA = makeData(50)

export function PerRowEditPage() {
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
    getRowId: (row) => row.id,
    initialState: { pagination: { pageSize: 10 } },
    meta: { editingRows, editRow, cancelRow, saveRow, updateDraft },
  })

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>Per-Row Editable Table</h1>
          <p>Each row has independent Edit / Save / Cancel. Multiple rows editable at once. Sorting &amp; filtering stay stable.</p>
        </div>

        <div className={styles.toolbar}>
          <input
            className={styles.search}
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search employees..."
          />
          <div className={styles.toolbarRight}>
            {editingCount > 0 && (
              <span className={styles.editBadge}>{editingCount} row{editingCount > 1 ? 's' : ''} editing</span>
            )}
            <span className={styles.recordCount}>{table.getFilteredRowModel().rows.length} records</span>
          </div>
        </div>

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
                  <tr><td colSpan={columns.length} className={styles.empty}>No matching records.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div className={styles.pagination}>
            <div className={styles.pagBtns}>
              <button onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}>«</button>
              <button onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>‹</button>
              <span className={styles.pageInfo}>Page <strong>{table.getState().pagination.pageIndex + 1}</strong> of {table.getPageCount()}</span>
              <button onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>›</button>
              <button onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()}>»</button>
            </div>
            <select className={styles.pagSize} value={table.getState().pagination.pageSize} onChange={(e) => table.setPageSize(Number(e.target.value))}>
              {[10, 20, 30, 50].map((s) => <option key={s} value={s}>Show {s}</option>)}
            </select>
          </div>
        </div>

        {changeLogs.length > 0 && (
          <div className={styles.logPanel}>
            <div className={styles.logTitle}>Change Log (Partial Updates)</div>
            {changeLogs.map((log, i) => (
              <div key={i} className={styles.logEntry}>
                <span className={styles.logTime}>[{log.timestamp}]</span>{' '}
                Row <strong>{log.id}</strong> → <code>{JSON.stringify(log.changes)}</code>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
