import type { Employee, EmployeeStatus } from '../types'

// ── Constants ───────────────────────────────────────────────────────────

export const DEPARTMENTS = [
  'Engineering', 'Design', 'Marketing', 'Sales',
  'Finance', 'Operations', 'HR', 'Legal',
]

export const STATUSES: EmployeeStatus[] = [
  'Active', 'On Leave', 'Probation', 'Remote',
]

const FIRST_NAMES = [
  'Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Quinn',
  'Avery', 'Blake', 'Cameron', 'Dana', 'Emery', 'Finley', 'Harper',
  'Kai', 'Logan', 'Nico', 'Parker', 'Reese', 'Sage',
]

const LAST_NAMES = [
  'Chen', 'Patel', 'Kim', 'Mueller', 'Santos', 'Johansson', 'Okafor',
  'Dubois', 'Tanaka', 'Nowak', 'Rivera', 'Schmidt', 'Nakamura',
  'Volkov', 'Larsen', 'Ibrahim', 'Costa', 'Nguyen', 'Park', 'Silva',
]

const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]

// ── Generate mock data ──────────────────────────────────────────────────

export function makeData(count: number): Employee[] {
  return Array.from({ length: count }, (_, i) => {
    const f = pick(FIRST_NAMES)
    const l = pick(LAST_NAMES)
    return {
      id: `emp-${String(i + 1).padStart(4, '0')}`,
      firstName: f,
      lastName: l,
      email: `${f.toLowerCase()}.${l.toLowerCase()}@acme.io`,
      department: pick(DEPARTMENTS),
      salary: Math.round((45_000 + Math.random() * 120_000) / 1_000) * 1_000,
      status: pick(STATUSES),
      startDate: new Date(
        2018 + Math.floor(Math.random() * 7),
        Math.floor(Math.random() * 12),
        1 + Math.floor(Math.random() * 28),
      ).toISOString().split('T')[0],
    }
  })
}

// ── Diff: returns only changed fields (for partial API updates) ─────────

export function getChangedFields(
  original: Employee,
  updated: Employee,
): Record<string, unknown> | null {
  const changes: Record<string, unknown> = {}
  for (const key of Object.keys(updated) as (keyof Employee)[]) {
    if (original[key] !== updated[key]) {
      changes[key] = updated[key]
    }
  }
  return Object.keys(changes).length > 0 ? changes : null
}
