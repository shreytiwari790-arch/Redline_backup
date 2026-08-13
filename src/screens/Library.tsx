import { useEffect, useRef, useState } from 'react'
import { Ic, RISK, type RiskKey } from '../components/Icons'
import { Btn } from '../components/Ui'
import { useAuth } from '../auth/AuthContext'
import {
  deleteContract,
  listContracts,
  renameContract,
  type StoredContractMeta,
} from '../lib/contracts'

function riskLevel(score: number | null): RiskKey {
  const s = score ?? 0
  return s >= 67 ? 'high' : s >= 40 ? 'medium' : 'low'
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return ''
  }
}

export function Library({
  onOpen,
  onNewContract,
}: {
  onOpen: (id: string) => void
  onNewContract: () => void
}) {
  const { user, signOut } = useAuth()
  const [query, setQuery] = useState('')
  const [rows, setRows] = useState<StoredContractMeta[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const reqId = useRef(0)

  useEffect(() => {
    const id = ++reqId.current
    setLoading(true)
    const t = setTimeout(async () => {
      const { rows, error } = await listContracts(query)
      if (id === reqId.current) {
        setRows(rows)
        setError(error)
        setLoading(false)
      }
    }, query ? 250 : 0)
    return () => clearTimeout(t)
  }, [query])

  const refresh = async () => {
    const { rows, error } = await listContracts(query)
    setRows(rows)
    setError(error)
  }

  const onDelete = async (row: StoredContractMeta) => {
    if (!window.confirm(`Delete "${row.title}"? This can't be undone.`)) return
    setRows((r) => r.filter((x) => x.id !== row.id))
    await deleteContract(row.id)
  }

  const onRename = async (row: StoredContractMeta) => {
    const next = window.prompt('Rename contract', row.title)
    if (next == null) return
    const title = next.trim()
    if (!title || title === row.title) return
    setRows((r) => r.map((x) => (x.id === row.id ? { ...x, title } : x)))
    await renameContract(row.id, title, row.file_name, row.parties_text)
    refresh()
  }

  return (
    <div className="lib">
      <header className="appbar">
        <div className="brand" onClick={onNewContract} style={{ cursor: 'pointer' }}>
          <span className="brand-mark">
            <Ic.logo s={24} />
          </span>
          <span className="brand-name">Redline</span>
        </div>
        <div className="lib-appbar-title">
          <Ic.file s={16} /> My Contracts
        </div>
        <div className="appbar-actions">
          <Btn size="sm" variant="primary" icon={<Ic.upload s={16} />} onClick={onNewContract}>
            New contract
          </Btn>
          <div className="lib-account">
            <span className="lib-email" title={user?.email ?? ''}>
              {user?.email}
            </span>
            <button className="lib-signout" onClick={signOut}>
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="lib-body">
        <div className="lib-head">
          <div>
            <h1 className="lib-h1">Your saved contracts</h1>
            <p className="lib-sub">Every contract you analyze is saved here and synced to your account.</p>
          </div>
        </div>

        <div className="lib-searchbar">
          <Ic.eye s={17} />
          <input
            className="lib-search"
            placeholder="Search by title, file name, party, or clause…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button className="lib-search-clear" onClick={() => setQuery('')} aria-label="Clear search">
              ✕
            </button>
          )}
        </div>

        {loading ? (
          <div className="lib-empty">
            <div className="proc-spin" style={{ margin: '0 auto 14px' }} />
            Loading your contracts…
          </div>
        ) : error ? (
          <div
            style={{
              padding: 20,
              margin: '20px 0',
              background: 'rgba(255,92,95,.08)',
              border: '1px solid rgba(255,92,95,.3)',
              borderRadius: 12,
              color: '#FF5C5F',
            }}
          >
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}>
              <Ic.alert s={18} />
              <b>Couldn't load contracts from Firestore</b>
            </div>
            <div style={{ color: 'rgba(255,255,255,.7)', fontSize: 13, marginBottom: 12 }}>
              {error}
            </div>
            <div style={{ color: 'rgba(255,255,255,.5)', fontSize: 12, lineHeight: 1.6 }}>
              Common causes:
              <br />
              • Firestore isn't enabled — go to Firebase Console → Build → Firestore Database → Create database
              <br />
              • Firestore Rules are missing or wrong — the rules must allow reads where <code>resource.data.userId == request.auth.uid</code>
              <br />
              • A composite index is required — click the link in the browser console (F12) to auto-create it
            </div>
            <button
              onClick={refresh}
              style={{
                marginTop: 12,
                background: '#FF5C5F',
                color: '#fff',
                border: 'none',
                padding: '6px 14px',
                borderRadius: 6,
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              Retry
            </button>
          </div>
        ) : rows.length === 0 ? (
          <div className="lib-empty">
            <div className="lib-empty-ic">
              <Ic.file s={30} />
            </div>
            {query ? (
              <>
                <p className="lib-empty-t">No contracts match "{query}".</p>
                <button className="btn btn-ghost btn-md" onClick={() => setQuery('')}>
                  Clear search
                </button>
              </>
            ) : (
              <>
                <p className="lib-empty-t">You haven't saved any contracts yet.</p>
                <Btn variant="primary" size="md" icon={<Ic.upload s={16} />} onClick={onNewContract}>
                  Analyze your first contract
                </Btn>
              </>
            )}
          </div>
        ) : (
          <div className="lib-grid">
            {rows.map((row) => {
              const lvl = riskLevel(row.risk_score)
              return (
                <div className="lib-card" key={row.id} onClick={() => onOpen(row.id)}>
                  <div className="lib-card-top">
                    <div className="lib-score" style={{ color: RISK[lvl].c, background: RISK[lvl].bg, borderColor: RISK[lvl].ring }}>
                      {row.risk_score ?? '—'}
                    </div>
                    <div className="lib-card-menu" onClick={(e) => e.stopPropagation()}>
                      <button className="lib-icon-btn" title="Rename" onClick={() => onRename(row)}>
                        <Ic.file s={15} />
                      </button>
                      <button className="lib-icon-btn danger" title="Delete" onClick={() => onDelete(row)}>
                        ✕
                      </button>
                    </div>
                  </div>
                  <h3 className="lib-card-title">{row.title}</h3>
                  {row.parties_text && <div className="lib-card-parties">{row.parties_text}</div>}
                  <div className="lib-card-foot">
                    {row.verdict && <span className="lib-verdict">{row.verdict}</span>}
                    <span className="lib-date">{formatDate(row.created_at)}</span>
                  </div>
                  <div className="lib-card-file">
                    <Ic.file s={12} /> {row.file_name}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
