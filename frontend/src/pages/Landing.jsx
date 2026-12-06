import { Link } from "react-router-dom";
import { Sparkles, Calendar, Wallet, Shield, Languages, Zap } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold">Sahulat AI</span>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/login" className="btn-ghost">Sign in</Link>
          <Link to="/register" className="btn-primary">Get started</Link>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-4 py-20 text-center">
        <span className="badge-green mb-4 inline-flex">Multi-agent AI · 3 languages</span>
        <h1 className="mb-4 text-5xl font-bold tracking-tight text-slate-900">
          Your household
          <span className="text-emerald-600"> super app</span>
        </h1>
        <p className="mx-auto mb-8 max-w-2xl text-lg text-slate-600">
          Book plumbers, electricians, doctors, and household services in one place — with an AI
          concierge that speaks English, Urdu, and Roman Urdu.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/register" className="btn-primary px-6 py-3 text-base">Get started free</Link>
          <Link to="/login" className="btn-secondary px-6 py-3 text-base">Sign in</Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Sparkles, t: "AI Concierge", d: "Chat naturally in English, Urdu, or Roman Urdu." },
            { icon: Calendar, t: "Instant Booking", d: "Verified providers across home, health, and education." },
            { icon: Wallet, t: "Sahulat Wallet", d: "Simulated payments with a full transaction history." },
            { icon: Shield, t: "Guardrails", d: "Explicit confirmation before any booking or payment." },
            { icon: Languages, t: "Multilingual", d: "Understands mixed-language requests." },
            { icon: Zap, t: "Multi-agent", d: "Specialist agents for home, health, and policy." },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="card p-6">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mb-1 font-semibold text-slate-900">{t}</h3>
              <p className="text-sm text-slate-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500">
        Sahulat AI — Academic Project
      </footer>
    </div>
  );
}