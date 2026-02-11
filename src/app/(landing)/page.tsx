import Link from "next/link";
import ContactForm from "./contact-form";

function Logo() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
      <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 selection:bg-zinc-900 selection:text-white font-sans overflow-x-hidden">

      {/* Background Pattern */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '16px 16px' }}></div>

      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-zinc-100 bg-white/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-zinc-900 text-white p-1 rounded-md"><Logo /></div>
            <span className="text-sm font-bold tracking-tight">Contextory</span>
          </Link>
          <div className="hidden md:flex items-center gap-6 text-[13px] font-medium text-zinc-500">
            <a href="#features" className="hover:text-zinc-900 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-zinc-900 transition-colors">Pricing</a>
            <a href="#contact" className="hover:text-zinc-900 transition-colors">Contact</a>
            <Link href="/docs" className="hover:text-zinc-900 transition-colors">Docs</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-[13px] font-medium text-zinc-500 hover:text-zinc-900 transition-colors">Sign in</Link>
            <Link href="/login" className="text-[13px] font-medium text-white bg-zinc-900 hover:bg-zinc-800 px-3 py-1.5 rounded-md transition-all">Get Started</Link>
          </div>
        </div>
      </nav>

      <main className="relative z-10 pt-32 pb-24">

        {/* Hero */}
        <section className="px-6 text-center max-w-4xl mx-auto mb-24">
          <div className="inline-flex items-center gap-2 px-2 py-1 rounded-full bg-zinc-50 border border-zinc-100 text-zinc-500 text-[11px] font-medium uppercase tracking-wider mb-8 animate-[fadeIn_0.5s_ease-out]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            v2.0 Public Beta
          </div>
          <h1 className="text-5xl sm:text-7xl font-semibold tracking-tight mb-8 text-zinc-900 animate-[slideUp_0.8s_ease-out]">
            Context is the<br />
            <span className="text-zinc-400">Killer Feature.</span>
          </h1>
          <p className="text-lg text-zinc-500 max-w-lg mx-auto leading-relaxed mb-10 animate-[slideUp_0.8s_ease-out_0.2s_both]">
            Your AI is smart but forgetful. Contextory gives it a persistent, structured memory of existing projects, docs, and decisions.
          </p>
          <div className="flex items-center justify-center gap-4 animate-[slideUp_0.8s_ease-out_0.4s_both]">
            <Link href="/login" className="px-6 py-3 bg-zinc-900 text-white rounded-lg text-sm font-medium hover:bg-zinc-800 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-zinc-900/10">Start Building Context</Link>
            <Link href="/login" className="px-6 py-3 border border-zinc-200 text-zinc-600 rounded-lg text-sm font-medium hover:bg-zinc-50 transition-all">View Demo</Link>
          </div>

          {/* Hero Visual: Command Menu */}
          <div className="mt-20 relative mx-auto max-w-2xl animate-[slideUp_1s_ease-out_0.6s_both]">
            <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-20"></div>
            <div className="bg-white rounded-xl shadow-2xl border border-zinc-200 overflow-hidden relative z-10">
              {/* Search Bar */}
              <div className="border-b border-zinc-100 p-4 flex items-center gap-3">
                <svg className="text-zinc-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
                <span className="text-sm text-zinc-400">Search context...</span>
                <div className="ml-auto text-[10px] font-bold text-zinc-400 border border-zinc-200 rounded px-1.5 py-0.5">⌘ K</div>
              </div>
              {/* Results */}
              <div className="p-2 space-y-1">
                <div className="p-2 rounded-md bg-zinc-50 flex items-center justify-between group cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded bg-white border border-zinc-200 flex items-center justify-center text-[10px]">📄</div>
                    <div className="text-sm font-medium text-zinc-900">Project Specs <span className="text-zinc-400 font-normal ml-2">in Engineering</span></div>
                  </div>
                  <span className="text-[10px] text-zinc-400">Just now</span>
                </div>
                <div className="p-2 rounded-md hover:bg-zinc-50 flex items-center justify-between group cursor-pointer transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded bg-white border border-zinc-200 flex items-center justify-center text-[10px]">💬</div>
                    <div className="text-sm font-medium text-zinc-600">Decision Log <span className="text-zinc-400 font-normal ml-2">in Product</span></div>
                  </div>
                  <span className="text-[10px] text-zinc-400">2h ago</span>
                </div>
                <div className="p-2 rounded-md hover:bg-zinc-50 flex items-center justify-between group cursor-pointer transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded bg-white border border-zinc-200 flex items-center justify-center text-[10px]">👤</div>
                    <div className="text-sm font-medium text-zinc-600">User Personas <span className="text-zinc-400 font-normal ml-2">in Design</span></div>
                  </div>
                  <span className="text-[10px] text-zinc-400">1d ago</span>
                </div>
              </div>
              {/* Footer */}
              <div className="bg-zinc-50 border-t border-zinc-100 p-2 px-4 flex items-center justify-between text-[10px] text-zinc-400">
                <span>3,402 items indexed</span>
                <div className="flex items-center gap-2">
                  <span>Pro Workspace</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                </div>
              </div>
            </div>
            {/* Glow behind */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-r from-blue-500/20 to-purple-500/20 blur-[80px] -z-10 rounded-full"></div>
          </div>
        </section>

        {/* Marquee */}
        <section className="border-y border-zinc-100 bg-zinc-50/50 py-10 overflow-hidden">
          <div className="max-w-6xl mx-auto relative">
            <div className="absolute left-0 top-0 w-32 h-full bg-gradient-to-r from-white to-transparent z-10"></div>
            <div className="absolute right-0 top-0 w-32 h-full bg-gradient-to-l from-white to-transparent z-10"></div>
            <div className="flex items-center gap-12 animate-[marquee_25s_linear_infinite] whitespace-nowrap w-max">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="flex items-center gap-16 opacity-40 grayscale">
                  <span className="text-xl font-bold font-mono">ACME Corp</span>
                  <span className="text-xl font-bold font-serif">Globex</span>
                  <span className="text-xl font-bold italic">Soylent</span>
                  <span className="text-xl font-bold tracking-widest">UMBRELLA</span>
                  <span className="text-xl font-bold font-mono">Initech</span>
                  <span className="text-xl font-bold">Massive Dynamic</span>
                  <span className="text-xl font-bold font-serif">Stark</span>
                  <span className="text-xl font-bold italic">Cyberdyne</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bento Grid Features */}
        <section id="features" className="py-32 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="mb-20">
              <h2 className="text-3xl font-semibold tracking-tight mb-4">Everything in its place.</h2>
              <p className="text-zinc-500 max-w-xl text-lg">Your knowledge isn&apos;t a list of files. It&apos;s a network of connected ideas. Contextory mirrors your mental model.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 auto-rows-[300px]">

              {/* Feature 1 - Large */}
              <div className="md:col-span-2 bg-zinc-50 border border-zinc-200 rounded-3xl p-8 relative overflow-hidden group">
                <div className="absolute top-8 right-8 z-10">
                  <div className="w-10 h-10 rounded-full bg-white border border-zinc-200 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7L12 12L22 7L12 2Z" /></svg>
                  </div>
                </div>
                <div className="relative z-10 max-w-sm">
                  <h3 className="text-xl font-semibold mb-2">Knowledge Graph</h3>
                  <p className="text-sm text-zinc-500">Visualise connections between documents, decisions, and people automatically.</p>
                </div>
                {/* Visual */}
                <div className="absolute inset-0 pt-32 px-8">
                  <div className="w-full h-full bg-white rounded-t-xl border border-zinc-200 shadow-xl p-4 relative overflow-hidden">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-8 h-8 rounded-full bg-zinc-100"></div>
                      <div className="h-2 w-24 bg-zinc-100 rounded"></div>
                    </div>
                    <div className="h-full border-l border-zinc-100 ml-4 pl-4 space-y-4">
                      <div className="h-12 w-full bg-zinc-50 rounded border border-zinc-100 p-2 flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-blue-100"></div>
                        <div className="h-1.5 w-16 bg-zinc-200 rounded"></div>
                      </div>
                      <div className="h-12 w-3/4 bg-zinc-50 rounded border border-zinc-100 p-2 flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-purple-100"></div>
                        <div className="h-1.5 w-12 bg-zinc-200 rounded"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Feature 2 - Tall/Vertical */}
              <div className="md:row-span-2 bg-black text-white rounded-3xl p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-zinc-800 blur-[80px] rounded-full opacity-50"></div>
                <div className="relative z-10 h-full flex flex-col">
                  <div className="mb-auto">
                    <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center mb-6">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><path d="M3 9h18" /></svg>
                    </div>
                    <h3 className="text-xl font-semibold mb-2">MCP Native</h3>
                    <p className="text-sm text-zinc-400 mb-8">Built for the Model Context Protocol. Connect Contextory to Claude, ChatGPT, or your own agents instantly.</p>
                  </div>
                  <div className="font-mono text-xs text-zinc-500 bg-zinc-900 rounded-xl p-4 border border-zinc-800 overflow-hidden">
                    <div className="flex gap-2 mb-2"><span className="text-blue-400">GET</span> <span className="text-zinc-300">/v1/context/search</span></div>
                    <div className="text-green-400 mb-1">{`{`}</div>
                    <div className="pl-4 text-zinc-300">&quot;query&quot;: &quot;project launch&quot;,</div>
                    <div className="pl-4 text-zinc-300">&quot;limit&quot;: 5</div>
                    <div className="text-green-400">{`}`}</div>
                  </div>
                </div>
              </div>

              {/* Feature 3 - Small */}
              <div className="bg-white border border-zinc-200 rounded-3xl p-8 flex flex-col justify-between group hover:border-zinc-300 transition-colors">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Smart Ingestion</h3>
                  <p className="text-sm text-zinc-500">Drag & drop PDFs, paste URLs, or sync Notion.</p>
                </div>
                <div className="mt-6 flex gap-2">
                  {['PDF', 'DOC', 'URL', 'MD'].map(t => (
                    <div key={t} className="px-2 py-1 bg-zinc-50 border border-zinc-100 rounded text-[10px] font-bold text-zinc-400">{t}</div>
                  ))}
                </div>
              </div>

              {/* Feature 4 - Small */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-3xl p-8 flex flex-col justify-between relative overflow-hidden">
                <div className="relative z-10">
                  <h3 className="text-lg font-semibold mb-2 text-blue-900">AI Agents</h3>
                  <p className="text-sm text-blue-700/70">Deploy autonomous agents to keep your context fresh.</p>
                </div>
                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-blue-500/10 rounded-full blur-xl"></div>
              </div>

            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-32 px-6 border-t border-zinc-100 bg-zinc-50">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-semibold tracking-tight mb-16">Simple Pricing</h2>
            <div className="grid md:grid-cols-2 gap-8 items-stretch">
              <div className="p-8 rounded-3xl bg-white border border-zinc-100 shadow-sm flex flex-col">
                <div className="mb-4 text-left">
                  <span className="text-sm font-bold text-zinc-500 uppercase tracking-wider">Hobby</span>
                  <div className="text-4xl font-bold mt-2">$0</div>
                </div>
                <ul className="space-y-3 mb-8 text-left text-sm text-zinc-600 flex-1">
                  <li className="flex gap-2"><Check /> 3 Projects</li>
                  <li className="flex gap-2"><Check /> basic MCP Access</li>
                  <li className="flex gap-2"><Check /> 100MB Storage</li>
                </ul>
                <Link href="/login" className="block w-full py-3 rounded-xl border border-zinc-200 font-medium hover:bg-zinc-50 transition-colors text-center">Get Started</Link>
              </div>
              <div className="p-8 rounded-3xl bg-black text-white shadow-xl flex flex-col relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-blue-600 text-[10px] font-bold px-3 py-1 rounded-bl-xl">POPULAR</div>
                <div className="mb-4 text-left">
                  <span className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Pro</span>
                  <div className="text-4xl font-bold mt-2">$12<span className="text-lg text-zinc-500 font-normal">/mo</span></div>
                </div>
                <ul className="space-y-3 mb-8 text-left text-sm text-zinc-300 flex-1">
                  <li className="flex gap-2"><Check /> Unlimited Projects</li>
                  <li className="flex gap-2"><Check /> Priority AI Agents</li>
                  <li className="flex gap-2"><Check /> API Access</li>
                  <li className="flex gap-2"><Check /> Team Sharing</li>
                </ul>
                <Link href="/login" className="block w-full py-3 rounded-xl bg-white text-black font-medium hover:bg-zinc-200 transition-colors text-center">Start Trial</Link>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Form */}
        <ContactForm />

        <footer className="py-12 px-6 border-t border-zinc-200">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-zinc-500">
            <div>&copy; {new Date().getFullYear()} Contextory Inc.</div>
            <div className="flex items-center gap-6">
              <Link href="/dashboard" className="hover:text-zinc-900 font-medium">Open App</Link>
              <a href="#" className="hover:text-zinc-900">Privacy</a>
              <a href="#" className="hover:text-zinc-900">Terms</a>
              <a href="https://www.linkedin.com/company/contextory" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-900" aria-label="LinkedIn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
              </a>
            </div>
          </div>
        </footer>

      </main>
    </div>
  );
}

const Check = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><polyline points="20 6 9 17 4 12" /></svg>
);
