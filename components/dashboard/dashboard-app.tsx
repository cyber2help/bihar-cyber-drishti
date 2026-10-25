'use client'

import { useState } from 'react'
import Image from 'next/image'
import { FileText, LayoutDashboard, LogOut, Network, ShieldCheck } from 'lucide-react'
import { logout } from '@/app/actions/auth'
import { CASE_META } from '@/lib/data/case'
import { cn } from '@/lib/utils'
import { GovBar } from '@/components/brand/gov-bar'
import { AuditProvider } from './audit-context'
import { CaseWalkthrough } from './case-walkthrough'
import { GovernanceTab } from './governance-tab'
import { InvestigationTab } from './investigation/investigation-tab'
import { NetworkTab } from './network/network-tab'
import { OverviewTab } from './overview/overview-tab'

export type TabId = 'overview' | 'network' | 'investigation' | 'governance'

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'District Risk Map', icon: LayoutDashboard },
  { id: 'network', label: 'Fraud Network Explorer', icon: Network },
  { id: 'investigation', label: 'Investigation & Reports', icon: FileText },
  { id: 'governance', label: 'Security & Audit', icon: ShieldCheck },
]

export function DashboardApp({ officer }: { officer: { name: string; email: string; role: string } }) {
  const [tab, setTab] = useState<TabId>('overview')

  return (
    <AuditProvider actor={officer.email}>
      <div className="min-h-dvh bg-[radial-gradient(ellipse_at_top,oklch(0.2_0.05_250/0.6),transparent_55%)]">
        <GovBar
          right={
            <form action={logout} className="flex items-center gap-3">
              <div className="hidden text-right leading-tight md:block">
                <p className="text-sm font-medium text-foreground">{officer.name}</p>
                <p className="font-mono text-[10px] text-muted-foreground">
                  {officer.role} · {officer.email}
                </p>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs text-foreground hover:border-gold/40"
              >
                <LogOut className="size-3.5" aria-hidden="true" /> Sign out
              </button>
            </form>
          }
        />

        <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1600px] flex-col gap-3 px-4 py-3 md:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <Image src="/images/bihar-cyber-drishti-logo.jpg" alt="Bihar Cyber Drishti" width={40} height={40} className="size-10 rounded-full border border-cyan/30 object-cover" />
              <div className="leading-tight">
                <p className="text-sm font-bold tracking-wide text-foreground md:text-base">BIHAR CYBER SECURITY COMMAND CENTER</p>
                <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Bihar Cyber Drishti · Financial Fraud Intelligence · <span className="text-risk-high">Demo data</span>
                </p>
              </div>
            </div>
            <nav aria-label="Dashboard sections" className="-mx-1 overflow-x-auto">
              <ul className="flex gap-1 px-1">
                {TABS.map(({ id, label, icon: Icon }) => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => setTab(id)}
                      aria-current={tab === id ? 'page' : undefined}
                      className={cn(
                        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-xs font-medium transition md:text-sm',
                        tab === id ? 'bg-gold text-gold-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] space-y-4 px-4 py-4 md:space-y-5 md:px-6 md:py-6">
          <CaseWalkthrough current={tab} onNavigate={setTab} caseId={CASE_META.id} />
          {tab === 'overview' && <OverviewTab />}
          {tab === 'network' && <NetworkTab />}
          {tab === 'investigation' && <InvestigationTab officer={`${officer.name} (${officer.email})`} />}
          {tab === 'governance' && <GovernanceTab />}
        </main>

        <footer className="border-t border-border px-4 py-4 text-center text-[11px] leading-relaxed text-muted-foreground">
          Bihar Cyber Hackathon 2026 prototype. Not an official Government of Bihar or Bihar Police system. All data is synthetic, and risk scores are heuristic decision support.
        </footer>
      </div>
    </AuditProvider>
  )
}
