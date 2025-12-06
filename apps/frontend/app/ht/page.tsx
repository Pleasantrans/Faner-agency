import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      {/* Top nav */}
      <header className="border-b border-slate-800/80 backdrop-blur sticky top-0 z-50">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-400 to-cyan-500 text-xl font-black">
              F
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-wide">
                FANER AGENCY
              </span>
              <span className="text-xs text-slate-400">
                Marketing AI Platform
              </span>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            <a href="#features" className="hover:text-emerald-400 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-emerald-400 transition-colors">
              Kòman li travay
            </a>
            <a href="#pricing" className="hover:text-emerald-400 transition-colors">
              Pri
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/ht/auth/login"
              className="rounded-xl border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-100 hover:border-emerald-400 hover:text-emerald-300 transition-colors"
            >
              Konekte
            </Link>
            <Link
              href="/ht/auth/register"
              className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/30 hover:bg-emerald-400 transition-colors"
            >
              Kòmanse Gratis
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="border-b border-slate-800/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 pb-16 pt-12 md:flex-row md:items-center md:justify-between md:pt-20">
          <div className="max-w-xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-slate-900/60 px-3 py-1 text-xs text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              AI Marketing SaaS • Haiti & Diaspora
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl md:text-5xl">
              Kreye <span className="text-emerald-400">Kontni, Leads, ak Vant</span>{" "}
              avèk yon klik AI.
            </h1>

            <p className="text-sm text-slate-300 sm:text-base">
              FANER AGENCY itilize AI pou analize mache a, kreye kontni pwofesyonèl, 
              bati funnels, ak jenere leads pou biznis ou. Tout bagay otomatik. 
              Multi-lang (Kreyòl, English, Español).
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/ht/auth/register"
                className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/30 hover:bg-emerald-400 transition-colors"
              >
                Kòmanse Gratis – 14 Jou Trial
              </Link>
              <a
                href="#how-it-works"
                className="rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-200 hover:border-emerald-400 hover:text-emerald-300 transition-colors"
              >
                Wè kòman li travay
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span>✓ Pa bezwen kat kredi</span>
              <span className="h-1 w-1 rounded-full bg-slate-600" />
              <span>✓ Anile nenpòt lè</span>
              <span className="h-1 w-1 rounded-full bg-slate-600" />
              <span>✓ Sipò 24/7</span>
            </div>
          </div>

          {/* Hero preview */}
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-xl shadow-emerald-500/10">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="font-medium">Marketing Preview</span>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px]">
                AI-generated
              </span>
            </div>
            <div className="grid gap-3 rounded-xl bg-slate-950/60 p-3">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-widest text-emerald-400">
                  AGRI-BIZNIS AYITI
                </p>
                <p className="text-sm font-semibold text-slate-50">
                  Pwodwi Lokal Pou Eksportasyon
                </p>
                <p className="text-xs text-slate-400">
                  Kontni kreye pa FANER AI pou Facebook, Instagram & TikTok.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-[10px] text-slate-200">
                <div className="flex flex-col rounded-lg border border-slate-800 bg-slate-900 p-2">
                  <div className="mb-1 h-14 rounded-md bg-gradient-to-br from-emerald-600/20 to-cyan-600/20 flex items-center justify-center">
                    <span className="text-2xl">🌾</span>
                  </div>
                  <span className="line-clamp-2 font-medium text-[10px]">
                    Kafe Ayisyen Òganik
                  </span>
                  <span className="text-[10px] text-emerald-300">$25/lb</span>
                  <span className="mt-1 rounded-md bg-blue-600/20 px-1.5 py-0.5 text-[9px] text-blue-300">
                    Facebook Shop
                  </span>
                </div>
                <div className="flex flex-col rounded-lg border border-slate-800 bg-slate-900 p-2">
                  <div className="mb-1 h-14 rounded-md bg-gradient-to-br from-purple-600/20 to-pink-600/20 flex items-center justify-center">
                    <span className="text-2xl">🎨</span>
                  </div>
                  <span className="line-clamp-2 font-medium text-[10px]">
                    Atizana Ayisyen
                  </span>
                  <span className="text-[10px] text-emerald-300">$15-50</span>
                  <span className="mt-1 rounded-md bg-purple-500/20 px-1.5 py-0.5 text-[9px] text-purple-200">
                    Instagram
                  </span>
                </div>
                <div className="flex flex-col rounded-lg border border-slate-800 bg-slate-900 p-2">
                  <div className="mb-1 h-14 rounded-md bg-gradient-to-br from-orange-600/20 to-red-600/20 flex items-center justify-center">
                    <span className="text-2xl">🌶️</span>
                  </div>
                  <span className="line-clamp-2 font-medium text-[10px]">
                    Pikliz Premium
                  </span>
                  <span className="text-[10px] text-emerald-300">$12</span>
                  <span className="mt-1 rounded-md bg-pink-500/20 px-1.5 py-0.5 text-[9px] text-pink-200">
                    TikTok Shop
                  </span>
                </div>
              </div>

              <div className="mt-1 text-[10px] text-slate-400">
                *Kontni, imaj, ak strategy yo pral kreye otomatikman pa FANER AI
                selon biznis ou.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-b border-slate-800/60 py-12">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-xl font-semibold text-slate-50">
            Yon AI. Multi-platfòm. Rezilta san limit.
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            FANER AGENCY konbine entèlijans atifisyèl ak eksperyans marketing 
            pou kreye yon sistèm ki depase tout atant.
          </p>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Multi-platform publishing",
                desc: "Facebook, Instagram, TikTok, WhatsApp, Website – yon sèl sistèm ki jere tout.",
              },
              {
                title: "AI content creation",
                desc: "AI a kreye posts, videos, images optimize pou chak platfòm ak chak odyans.",
              },
              {
                title: "Funnel builder complet",
                desc: "Landing pages, lead capture, email sequences, tout bagay otomatik.",
              },
              {
                title: "Multi-lang (HT/EN/ES)",
                desc: "Kontni ou yo pale menm lang ak kliyan ou yo.",
              },
              {
                title: "SaaS ready",
                desc: "Super admin, admin, client dashboards pou w lwe platfòm nan bay lòt ajans.",
              },
              {
                title: "Analytics avanse",
                desc: "Swiv pèfòmans, ROI, ak kwasans ou an tan reyèl.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4 hover:bg-slate-900/70 transition-colors"
              >
                <h3 className="text-sm font-semibold text-slate-50">
                  {f.title}
                </h3>
                <p className="mt-2 text-xs text-slate-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-b border-slate-800/60 py-12">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-xl font-semibold text-slate-50">
            Kòman FANER AGENCY travay
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            {[
              "Kreye kont ou (client, admin oswa super admin).",
              "Konfigire biznis ou (niche, lang, platfòm).",
              "AI kreye kontni ak strategy pou ou.",
              "Pibliye, swiv rezilta, ak skalew.",
            ].map((step, i) => (
              <div
                key={i}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 hover:bg-slate-900/80 transition-colors"
              >
                <div className="mb-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-semibold text-emerald-300">
                  {i + 1}
                </div>
                <p className="text-xs text-slate-300">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-12">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-xl font-semibold text-slate-50 text-center">Pri</h2>
          <p className="mt-2 text-sm text-slate-400 text-center max-w-2xl mx-auto">
            Kòmanse ak yon plan senp pou teste, epi scale lè ou pare pou grandi.
          </p>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
              <h3 className="text-sm font-semibold text-slate-50">Starter</h3>
              <p className="mt-1 text-xs text-slate-400">
                Pou biznis ki ap kòmanse.
              </p>
              <p className="mt-4 text-2xl font-bold text-slate-50">$29</p>
              <p className="text-[11px] text-slate-500">/mwa</p>
              <ul className="mt-4 space-y-1 text-xs text-slate-300">
                <li>• 100 posts/mwa</li>
                <li>• 3 funnels</li>
                <li>• 1,000 leads</li>
                <li>• Email support</li>
              </ul>
              <Link
                href="/ht/auth/register"
                className="mt-6 rounded-xl border border-slate-700 px-4 py-2 text-center text-xs font-medium text-slate-200 hover:border-emerald-400 hover:text-emerald-300 transition-colors"
              >
                Chwazi Starter
              </Link>
            </div>

            <div className="flex flex-col rounded-2xl border border-emerald-500 bg-slate-900/90 p-5 shadow-lg shadow-emerald-500/20 transform scale-105">
              <div className="inline-flex w-fit rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                PI POPILÈ
              </div>
              <h3 className="mt-2 text-sm font-semibold text-emerald-300">
                Pro Marketing
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                Pou biznis ki vle fè kwasans rapid.
              </p>
              <p className="mt-4 text-2xl font-bold text-slate-50">$79</p>
              <p className="text-[11px] text-slate-500">/mwa</p>
              <ul className="mt-4 space-y-1 text-xs text-slate-200">
                <li>• Unlimited posts</li>
                <li>• Unlimited funnels</li>
                <li>• 10,000 leads</li>
                <li>• Priority support</li>
                <li>• Advanced analytics</li>
              </ul>
              <Link
                href="/ht/auth/register"
                className="mt-6 rounded-xl bg-emerald-500 px-4 py-2 text-center text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
              >
                Eseye Gratis 14 Jou
              </Link>
            </div>

            <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
              <h3 className="text-sm font-semibold text-slate-50">
                Agency / SaaS
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Pou ajans ki vle revann platfòm nan.
              </p>
              <p className="mt-4 text-2xl font-bold text-slate-50">$199</p>
              <p className="text-[11px] text-slate-500">/mwa</p>
              <ul className="mt-4 space-y-1 text-xs text-slate-300">
                <li>• Unlimited clients</li>
                <li>• Super admin + multi-admin</li>
                <li>• White-label branding</li>
                <li>• Custom integrations</li>
                <li>• Dedicated support</li>
              </ul>
              <Link
                href="/ht/auth/register"
                className="mt-6 rounded-xl border border-slate-700 px-4 py-2 text-center text-xs font-medium text-slate-200 hover:border-emerald-400 hover:text-emerald-300 transition-colors"
              >
                Kontakte Nou
              </Link>
            </div>
          </div>

          <div className="mt-8 flex justify-center">
            <Link
              href="/ht/auth/register"
              className="rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/30 transition-colors"
            >
              Lanse kont FANER AGENCY ou
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/60 py-12">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-emerald-400 to-cyan-500 text-base font-black">
                  F
                </div>
                <span className="text-sm font-semibold">FANER AGENCY</span>
              </div>
              <p className="text-xs text-slate-400">
                Marketing AI pou tout moun. Kreye pa Faner Link pou Ayiti ak diaspora a.
              </p>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-300">
                Pwodwi
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><a href="#features" className="hover:text-emerald-400 transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-emerald-400 transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-emerald-400 transition-colors">API</a></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-300">
                Konpanyi
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><a href="#" className="hover:text-emerald-400 transition-colors">About</a></li>
                <li><a href="#" className="hover:text-emerald-400 transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-emerald-400 transition-colors">Careers</a></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-300">
                Legal
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><a href="#" className="hover:text-emerald-400 transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-emerald-400 transition-colors">Terms</a></li>
                <li><a href="/ht/auth/login" className="hover:text-emerald-400 transition-colors">Login</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-800 pt-6 text-center">
            <p className="text-xs text-slate-400">
              © 2024 Faner Agency. All rights reserved. Made with ❤️ in Haiti
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
