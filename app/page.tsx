import Image from 'next/image'
import { redirect } from 'next/navigation'
import { Activity, Network, ShieldCheck } from 'lucide-react'
import { getSession } from '@/lib/session'
import { GovBar } from '@/components/brand/gov-bar'
import { HeroEmblem } from '@/components/login/hero-emblem'
import { IntroOverlay } from '@/components/login/intro-overlay'
import { LoginForm } from '@/components/login/login-form'

const HIGHLIGHTS = [
  { icon: Activity, label: '38 district risk map' },
  { icon: Network, label: 'Money-trail graph' },
  { icon: ShieldCheck, label: 'Explainable risk scores' },
]

export default async function LoginPage() {
  if (await getSession()) redirect('/dashboard')

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-black">
      <IntroOverlay />
      <Image src="/images/cyber-background.jpg" alt="" fill priority sizes="100vw" className="object-cover opacity-40" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,oklch(0.25_0.06_80/0.35),transparent_60%),linear-gradient(to_bottom,oklch(0.08_0.02_260/0.7),oklch(0.06_0.02_260/0.95))]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-cyan/10 to-transparent animate-scanline" aria-hidden="true" />

      <GovBar
        right={
          <div className="hidden text-right leading-tight md:block">
            <p className="text-sm font-semibold text-foreground">Bihar Police · Cyber Cell</p>
            <p className="text-xs text-gold">बिहार पुलिस</p>
          </div>
        }
      />

      <main className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 py-10 md:px-6 lg:grid-cols-[1.15fr_1fr] lg:py-16">
        <section className="text-center lg:text-left">
          <HeroEmblem className="lg:mx-0" />
          <p className="mt-6 font-mono text-xs uppercase tracking-[0.4em] text-cyan">Bihar Cyber Drishti</p>
          <h1 className="mt-3 text-balance text-3xl font-bold tracking-wide text-foreground sm:text-4xl lg:text-5xl">
            BIHAR CYBER SECURITY <span className="bg-gradient-to-b from-[oklch(0.9_0.12_88)] to-[oklch(0.68_0.13_72)] bg-clip-text text-transparent">COMMAND CENTER</span>
          </h1>
          <p className="mt-2 text-lg text-gold/90">बिहार साइबर सुरक्षा कमांड सेंटर</p>
          <p className="mx-auto mt-4 max-w-xl text-pretty leading-relaxed text-muted-foreground lg:mx-0">
            District-level cybercrime risk intelligence, financial fraud network investigation and explainable risk scoring for all 38 districts of Bihar.
          </p>
          <ul className="mt-6 flex flex-wrap justify-center gap-2 lg:justify-start">
            {HIGHLIGHTS.map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-2 rounded-full border border-gold/20 bg-black/40 px-3 py-1.5 text-xs text-foreground">
                <Icon className="size-3.5 text-gold" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </section>

        <section className="flex justify-center lg:justify-end" aria-label="Sign in">
          <LoginForm />
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/5 bg-black/60 px-4 py-4 text-center text-xs leading-relaxed text-muted-foreground">
        <p>
          <span className="font-semibold text-risk-high">Prototype notice:</span> Bihar Cyber Hackathon 2026 demo. Not an official Government of Bihar or Bihar Police portal. All district scores, complaints and accounts are synthetic. Official emblems shown are placeholders pending authorization.
        </p>
      </footer>
    </div>
  )
}
