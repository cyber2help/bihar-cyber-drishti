import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import { DashboardApp } from '@/components/dashboard/dashboard-app'

export const metadata: Metadata = {
  title: 'Command Dashboard · Bihar Cyber Drishti (Prototype)',
}

export default async function DashboardPage() {
  const session = await getSession()
  if (!session) redirect('/')
  return <DashboardApp officer={{ name: session.name, email: session.email, role: session.role }} />
}
