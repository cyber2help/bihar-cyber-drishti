'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'

export type AuditEntry = { id: number; at: string; actor: string; action: string; target: string }

type AuditContextValue = {
  entries: AuditEntry[]
  log: (action: string, target: string) => void
}

const AuditContext = createContext<AuditContextValue | null>(null)

export function AuditProvider({ actor, children }: { actor: string; children: React.ReactNode }) {
  const [entries, setEntries] = useState<AuditEntry[]>(() => [
    { id: 1, at: new Date().toISOString(), actor, action: 'SIGN_IN', target: 'Command center session' },
  ])

  const log = useCallback(
    (action: string, target: string) => {
      setEntries((prev) => [{ id: (prev[0]?.id ?? 0) + 1, at: new Date().toISOString(), actor, action, target }, ...prev].slice(0, 200))
    },
    [actor],
  )

  const value = useMemo(() => ({ entries, log }), [entries, log])
  return <AuditContext.Provider value={value}>{children}</AuditContext.Provider>
}

export function useAudit() {
  const ctx = useContext(AuditContext)
  if (!ctx) throw new Error('useAudit must be used inside AuditProvider')
  return ctx
}
