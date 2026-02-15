import { useState } from 'react'
import { PerRowEditPage } from './per-row-edit/PerRowEditPage'
import { WholeTableFormPage } from './whole-table-form/WholeTableFormPage'
import styles from './App.module.css'

type Tab = 'per-row' | 'whole-table'

export default function App() {
  const [tab, setTab] = useState<Tab>('whole-table')

  return (
    <div>
      <div className={styles.tabBar}>
        <div className={styles.tabBarInner}>
          <button
            className={tab === 'per-row' ? styles.tabActive : styles.tab}
            onClick={() => setTab('per-row')}
          >
            Per-Row Edit
            <span className={styles.tabDesc}>Independent Edit / Save / Cancel</span>
          </button>
          <button
            className={tab === 'whole-table' ? styles.tabActive : styles.tab}
            onClick={() => setTab('whole-table')}
          >
            Whole-Table Form
            <span className={styles.tabDesc}>Cross-row side effects</span>
          </button>
        </div>
      </div>

      {tab === 'per-row' && <PerRowEditPage />}
      {tab === 'whole-table' && <WholeTableFormPage />}
    </div>
  )
}
