import Link from "next/link";
import ContactForm from "./contact-form";
import { MobileNav } from "./mobile-nav";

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
      <div className="fixed inset-0 z-0 pointer-events-none opacity-[0.02]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-zinc-100 bg-white/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-zinc-900 text-white p-1 rounded-md"><Logo /></div>
            <span className="text-sm font-bold tracking-tight">Contextory</span>
          </Link>
          <div className="hidden md:flex items-center gap-6 text-[13px] font-medium text-zinc-500">
            <a href="#features" className="hover:text-zinc-900 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-zinc-900 transition-colors">How it works</a>
            <a href="#pricing" className="hover:text-zinc-900 transition-colors">Pricing</a>
            <a href="#contact" className="hover:text-zinc-900 transition-colors">Contact</a>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/login" className="text-[13px] font-medium text-zinc-500 hover:text-zinc-900 transition-colors hidden sm:block">Sign in</Link>
            <Link href="/login" className="text-[13px] font-medium text-white bg-zinc-900 hover:bg-zinc-800 px-3 py-1.5 rounded-md transition-all hidden sm:block">Get Started</Link>
            <MobileNav />
          </div>
        </div>
      </nav>

      <main className="relative z-10 pt-24 sm:pt-32 pb-16 sm:pb-24">

        {/* Hero */}
        <section className="px-4 sm:px-6 text-center max-w-4xl mx-auto mb-20 sm:mb-32">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-50 border border-zinc-100 text-zinc-500 text-[11px] font-medium uppercase tracking-wider mb-6 sm:mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-900 animate-pulse" />
            Public Beta
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-semibold tracking-tight mb-6 sm:mb-8 text-zinc-900">
            One workspace for<br />
            <span className="text-zinc-300">everything you know.</span>
          </h1>
          <p className="text-base sm:text-lg text-zinc-500 max-w-lg mx-auto leading-relaxed mb-8 sm:mb-10">
            Contextory is a context-aware workspace where your ideas, knowledge, tasks, and AI workflows live together. Capture anything, connect everything, automate the rest.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link href="/login" className="w-full sm:w-auto px-6 py-3 bg-zinc-900 text-white rounded-lg text-sm font-medium hover:bg-zinc-800 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-zinc-900/10 text-center">Start Free</Link>
            <a href="https://youtu.be/yityb3XfTGU" target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto px-6 py-3 border border-zinc-200 text-zinc-600 rounded-lg text-sm font-medium hover:bg-zinc-50 transition-all inline-flex items-center justify-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-zinc-400"><polygon points="5 3 19 12 5 21 5 3" /></svg>
              Watch Demo
            </a>
          </div>

          {/* Hero Visual — App Mock */}
          <div className="mt-12 sm:mt-20 relative mx-auto max-w-2xl">
            <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-20 pointer-events-none" />
            <div className="bg-white rounded-xl shadow-2xl border border-zinc-200 overflow-hidden relative z-10">
              {/* Browser chrome */}
              <div className="border-b border-zinc-100 px-3 sm:px-4 py-2 flex items-center gap-3">
                <div className="hidden sm:flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-zinc-200" />
                  <div className="w-2.5 h-2.5 rounded-full bg-zinc-200" />
                  <div className="w-2.5 h-2.5 rounded-full bg-zinc-200" />
                </div>
                <div className="flex-1 flex items-center justify-center">
                  <div className="px-3 py-1 bg-zinc-50 border border-zinc-100 rounded-md text-[10px] text-zinc-400 font-mono">contextory.app/hub</div>
                </div>
              </div>
              {/* App content */}
              <div className="flex">
                {/* Sidebar — hidden on tiny screens */}
                <div className="hidden sm:block w-40 border-r border-zinc-100 p-3 space-y-1">
                  <div className="px-2 py-1.5 rounded-md bg-zinc-900 text-white text-[10px] font-medium">Ideas</div>
                  <div className="px-2 py-1.5 rounded-md text-[10px] text-zinc-400">Knowledge</div>
                  <div className="px-2 py-1.5 rounded-md text-[10px] text-zinc-400">Tasks</div>
                  <div className="px-2 py-1.5 rounded-md text-[10px] text-zinc-400">Routing</div>
                </div>
                {/* Main area */}
                <div className="flex-1 p-3 sm:p-4 space-y-2">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-2 w-16 bg-zinc-200 rounded" />
                    <div className="h-2 w-10 bg-zinc-100 rounded" />
                  </div>
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-14 w-full bg-zinc-50 rounded-lg border border-zinc-100 p-3 flex items-center gap-3">
                      <div className="w-7 h-7 rounded bg-zinc-100 shrink-0" />
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="h-1.5 w-20 bg-zinc-200 rounded" />
                        <div className="h-1.5 w-32 bg-zinc-100 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Hub Tabs — what's inside */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 border-t border-zinc-100">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-3">Four tools, one home.</h2>
              <p className="text-zinc-500 text-sm sm:text-base max-w-md mx-auto">Everything you need to think, plan, and ship &mdash; without switching tabs.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: 'Ideas', desc: 'Paste raw content, AI summarizes, analyzes, and extracts insights. Your inbox for unstructured thought.', tag: 'Capture' },
                { title: 'Knowledge', desc: 'Structured document base with context trees, mind maps, and rich markdown. Your persistent memory.', tag: 'Organize' },
                { title: 'Tasks', desc: 'Grid and table views with priority, status, and origin tracking. Pull tasks from any source.', tag: 'Execute' },
                { title: 'Routing', desc: 'Build n8n-style AI pipelines. Set triggers, chain steps (summarize, classify, extract), push to integrations.', tag: 'Automate' },
              ].map(item => (
                <div key={item.title} className="p-6 sm:p-8 rounded-2xl border border-zinc-200 bg-white hover:shadow-[0_2px_12px_rgba(0,0,0,0.04)] transition-all">
                  <div className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mb-3">{item.tag}</div>
                  <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="py-16 sm:py-32 px-4 sm:px-6 bg-zinc-50 border-y border-zinc-100">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12 sm:mb-20">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-3">How it works</h2>
              <p className="text-zinc-500 text-sm sm:text-base max-w-md mx-auto">Three layers that mirror how you actually think.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12">
              {[
                { num: '01', title: 'Capture', desc: 'Drop in notes, URLs, PDFs, or paste raw text. AI extracts structure — objects, fields, and relationships — automatically.' },
                { num: '02', title: 'Connect', desc: 'Build context trees, mind maps, kanban boards, and Gantt charts. Everything links together in one graph.' },
                { num: '03', title: 'Route', desc: 'Set up AI pipelines that trigger on events. Summarize, classify, extract tasks, and push to Slack — all hands-free.' },
              ].map(step => (
                <div key={step.num} className="text-center">
                  <div className="w-12 h-12 rounded-xl bg-zinc-900 text-white flex items-center justify-center mx-auto mb-5 text-sm font-bold">{step.num}</div>
                  <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Bento */}
        <section id="features" className="py-16 sm:py-32 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="mb-12 sm:mb-20">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-3">Built for the AI era.</h2>
              <p className="text-zinc-500 max-w-xl text-sm sm:text-lg">Not just another note app. Contextory is infrastructure for AI-powered knowledge work.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">

              {/* MCP — large card */}
              <div className="sm:col-span-2 md:col-span-2 bg-zinc-900 text-white rounded-2xl p-6 sm:p-8 relative overflow-hidden min-h-[240px] sm:min-h-[280px]">
                <div className="absolute top-0 right-0 w-48 h-48 bg-zinc-800 blur-[60px] rounded-full opacity-50" />
                <div className="relative z-10">
                  <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Protocol</div>
                  <h3 className="text-xl font-semibold mb-2">MCP Native</h3>
                  <p className="text-sm text-zinc-400 mb-6 max-w-md">Built for Model Context Protocol. Give Claude, ChatGPT, or your own agents direct access to your context.</p>
                  <div className="font-mono text-xs text-zinc-500 bg-zinc-800/50 rounded-xl p-4 border border-zinc-800 max-w-sm">
                    <div className="flex gap-2 mb-1"><span className="text-zinc-400">GET</span> <span className="text-zinc-300">/v1/context/search</span></div>
                    <div className="text-zinc-600 leading-relaxed">{`{ "query": "project launch", "limit": 5 }`}</div>
                  </div>
                </div>
              </div>

              {/* AI Routing */}
              <div className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between min-h-[240px]">
                <div>
                  <div className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mb-3">Automation</div>
                  <h3 className="text-lg font-semibold mb-2">AI Pipelines</h3>
                  <p className="text-sm text-zinc-500">Trigger &rarr; Chain AI steps &rarr; Push to Slack, email, or your knowledge base.</p>
                </div>
                <div className="mt-6 flex items-center gap-2">
                  {['01', '02', '03'].map((n, i) => (
                    <div key={n} className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded bg-zinc-100 border border-zinc-200 flex items-center justify-center text-[8px] font-bold text-zinc-500">{n}</div>
                      {i < 2 && <div className="h-px w-4 sm:w-6 bg-zinc-200" />}
                    </div>
                  ))}
                </div>
              </div>

              {/* Smart Extract */}
              <div className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between min-h-[200px]">
                <div>
                  <div className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mb-3">AI</div>
                  <h3 className="text-lg font-semibold mb-2">Smart Extraction</h3>
                  <p className="text-sm text-zinc-500">Drop any content. AI creates objects, items, and context trees automatically.</p>
                </div>
                <div className="mt-4 flex gap-2 flex-wrap">
                  {['PDF', 'URL', 'Markdown', 'Plain text'].map(t => (
                    <div key={t} className="px-2 py-1 bg-zinc-50 border border-zinc-100 rounded text-[10px] font-medium text-zinc-400">{t}</div>
                  ))}
                </div>
              </div>

              {/* Views */}
              <div className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between min-h-[200px]">
                <div>
                  <div className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mb-3">Visualize</div>
                  <h3 className="text-lg font-semibold mb-2">10+ View Modes</h3>
                  <p className="text-sm text-zinc-500">Mind map, kanban, grid, table, Gantt, flow, notes, freeform — same data, different lens.</p>
                </div>
              </div>

              {/* Connections */}
              <div className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between min-h-[200px]">
                <div>
                  <div className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mb-3">Integrate</div>
                  <h3 className="text-lg font-semibold mb-2">Connections</h3>
                  <p className="text-sm text-zinc-500">Link GitHub, Slack, Notion, Jira, Google Docs, and custom webhooks to your workspace.</p>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Demo Video */}
        <section className="py-16 sm:py-32 px-4 sm:px-6 bg-zinc-50 border-y border-zinc-100">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-3">See it in action</h2>
            <p className="text-zinc-500 text-sm sm:text-base mb-8 sm:mb-12">Watch how Contextory connects your knowledge and automates workflows.</p>
            <div className="relative aspect-video rounded-2xl overflow-hidden border border-zinc-200 shadow-2xl bg-zinc-900">
              <iframe
                src="https://www.youtube.com/embed/yityb3XfTGU"
                title="Contextory Demo"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              />
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-16 sm:py-32 px-4 sm:px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-12 sm:mb-16">Simple Pricing</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 items-stretch">
              <div className="p-6 sm:p-8 rounded-2xl bg-white border border-zinc-200 flex flex-col">
                <div className="mb-6 text-left">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Free</span>
                  <div className="text-4xl font-bold mt-2">$0</div>
                </div>
                <ul className="space-y-3 mb-8 text-left text-sm text-zinc-600 flex-1">
                  <li className="flex gap-2"><Check /> 3 Workspaces</li>
                  <li className="flex gap-2"><Check /> MCP Access</li>
                  <li className="flex gap-2"><Check /> 100MB Storage</li>
                </ul>
                <Link href="/login" className="block w-full py-3 rounded-xl border border-zinc-200 font-medium hover:bg-zinc-50 transition-colors text-center text-sm">Get Started</Link>
              </div>
              <div className="p-6 sm:p-8 rounded-2xl bg-zinc-900 text-white flex flex-col relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-white text-zinc-900 text-[9px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">Popular</div>
                <div className="mb-6 text-left">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Pro</span>
                  <div className="text-4xl font-bold mt-2">$12<span className="text-lg text-zinc-500 font-normal">/mo</span></div>
                </div>
                <ul className="space-y-3 mb-8 text-left text-sm text-zinc-300 flex-1">
                  <li className="flex gap-2"><Check /> Unlimited Workspaces</li>
                  <li className="flex gap-2"><Check /> AI Routing Pipelines</li>
                  <li className="flex gap-2"><Check /> Full API &amp; MCP Access</li>
                  <li className="flex gap-2"><Check /> Team Collaboration</li>
                </ul>
                <Link href="/login" className="block w-full py-3 rounded-xl bg-white text-zinc-900 font-medium hover:bg-zinc-100 transition-colors text-center text-sm">Start Trial</Link>
              </div>
            </div>
          </div>
        </section>

        {/* Contact */}
        <ContactForm />

        {/* Footer */}
        <footer className="py-8 sm:py-12 px-4 sm:px-6 border-t border-zinc-200">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-zinc-500">
            <div className="flex items-center gap-2">
              <div className="bg-zinc-900 text-white p-0.5 rounded"><Logo /></div>
              <span className="font-medium text-zinc-700">Contextory</span>
              <span className="text-zinc-300 ml-1">&copy; {new Date().getFullYear()}</span>
            </div>
            <div className="flex items-center gap-4 sm:gap-6 flex-wrap justify-center">
              <Link href="/dashboard" className="hover:text-zinc-900 font-medium">Open App</Link>
              <a href="https://youtu.be/yityb3XfTGU" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-900">Demo</a>
              <a href="#" className="hover:text-zinc-900">Privacy</a>
              <a href="#" className="hover:text-zinc-900">Terms</a>
              <a href="https://www.linkedin.com/company/contextory" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-900" aria-label="LinkedIn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
              </a>
            </div>
          </div>
        </footer>

      </main>
    </div>
  );
}

const Check = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400 shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12" /></svg>
);
