# Editable Data Table — TanStack Table + Form Patterns

A production-ready editable table implementation using **TanStack Table v8** with:

- ✅ **Edit-in-place** with per-row Edit → Save / Cancel
- ✅ **Multiple rows** editable simultaneously
- ✅ **Stable across sorting, filtering, pagination** (via `getRowId`)
- ✅ **Partial updates** — only changed fields are sent on save
- ✅ **TypeScript** throughout
- ✅ **Clean separation** of concerns (hooks, components, columns, types)

## Quick Start

```bash
npm install
npm run dev
```

## Architecture

### File Structure

```
src/
├── types.ts                     # All TypeScript types + TanStack module augmentation
├── lib/
│   ├── data.ts                  # Mock data generation + diff helper
│   └── columns.tsx              # Column definitions with meta config
├── hooks/
│   └── useEditableTable.ts      # Core edit state management hook
├── components/
│   ├── EditableCell.tsx          # Cell that switches between read/edit mode
│   ├── ActionsCell.tsx           # Edit / Save / Cancel buttons
│   ├── StatusBadge.tsx           # Status display component
│   └── ChangeLog.tsx             # Shows partial update payloads
├── App.tsx                       # Main component, assembles everything
└── App.module.css                # Styles
```

### Key Design Decisions

#### 1. Stable Row Identity

```tsx
getRowId: (row) => row.id  // NOT array index!
```

Without this, sorting/filtering changes the row order and breaks the connection
between `editingRows[id]` and the actual rows. This is the **#1 most common bug**
in editable TanStack Table implementations.

#### 2. Edit State via `table.options.meta`

TanStack Table's `meta` option is the official way to pass custom data/functions
to cells. We pass:

```tsx
meta: {
  editingRows,   // Record<string, boolean> — which rows are in edit mode
  editRow,       // (id) => void — enter edit mode
  cancelRow,     // (id) => void — revert changes
  saveRow,       // (id) => void — commit + diff
  updateDraft,   // (id, col, val) => void — update a single field
}
```

Every cell receives `table.options.meta` and can check if its row is being edited.

#### 3. Draft Snapshot Pattern

When a user clicks **Edit**:

1. The current row data is cloned into `snapshots[id]` (the "original")
2. A copy goes into `drafts[id]` (the "working copy")
3. `editingRows[id] = true`

On **Cancel**: restore `data` from `snapshots[id]`, clean up state.

On **Save**: diff `snapshots[id]` vs `drafts[id]` → only changed fields → log/API call.

#### 4. Partial Updates

```ts
function getChangedFields(original, updated) {
  const changes = {}
  for (const key of Object.keys(updated)) {
    if (original[key] !== updated[key]) {
      changes[key] = updated[key]
    }
  }
  return Object.keys(changes).length > 0 ? changes : null
}
```

On save, this produces a minimal payload like `{ salary: 85000, department: "Design" }`
instead of sending the entire row. This is visible in the yellow Change Log panel.

#### 5. Local Cell State

Each `EditableCell` maintains its own `useState` for the input value. This prevents
re-rendering the entire table on every keystroke. The value syncs back to the parent
draft on `onBlur` (text inputs) or `onChange` (selects/dates).

### Integrating TanStack Form

The `useEditableTable` hook is a lightweight replacement that covers the same patterns.
To integrate **TanStack Form** properly:

#### Option A: Per-Row Form (Recommended)

Create a `<TableRow>` component that wraps each `<tr>`. Inside it, call `useForm()`
when the row enters edit mode. This avoids the "hooks in a loop" problem.

```tsx
function TableRow({ row, table }) {
  const isEditing = table.options.meta.editingRows[row.original.id]

  // Only create form instance when editing
  const form = isEditing
    ? useForm({ defaultValues: row.original })
    : null

  return (
    <tr>
      {row.getVisibleCells().map(cell => (
        <td key={cell.id}>
          {isEditing && form ? (
            <form.Field name={cell.column.id}>
              {(field) => <input {...field} />}
            </form.Field>
          ) : (
            flexRender(cell.column.columnDef.cell, cell.getContext())
          )}
        </td>
      ))}
    </tr>
  )
}
```

#### Option B: Single Form with Array Field

Use one `useForm` for the entire table with an array field:

```tsx
const form = useForm({
  defaultValues: { employees: data }
})

// Create dummy rows for TanStack Table (from community discussion #707):
const count = useStore(form.store, s => s.values.employees.length)
const dummyRows = useMemo(() =>
  Array.from({ length: count }, (_, i) => i),
  [count]
)

// In column defs, use form.Field:
cell: ({ row }) => (
  <form.Field
    name={`employees[${row.index}].firstName`}
    children={(field) => <input value={field.state.value} onChange={...} />}
  />
)
```

#### Option C: Bridge via `form.setFieldValue`

Keep TanStack Table's `meta.updateData` pattern but call
`form.setFieldValue(\`rows[\${index}].\${columnId}\`, value)` to keep form state in sync.

### Performance Considerations

- **50 rows**: Current approach works fine as-is
- **500+ rows**: Add `react-virtual` for row virtualization
- **1000+ rows**: Consider server-side pagination + only loading visible page
- **Cell-level memoization**: Wrap `EditableCell` in `React.memo` if needed

## Dependencies

- `@tanstack/react-table` v8 — headless table utilities
- `react` 19 — UI framework
- `vite` — build tool
- `typescript` — type safety

No other runtime dependencies. No CSS framework — just CSS modules + CSS variables.
