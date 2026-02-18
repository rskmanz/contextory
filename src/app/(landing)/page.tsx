import Link from "next/link";
import ContactForm from "./contact-form";
import { MobileNav } from "./mobile-nav";
import { WaitlistForm } from "./waitlist-form";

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
            <a href="#how-it-works" className="hover:text-zinc-900 transition-colors">How it works</a>
            <a href="#pricing" className="hover:text-zinc-900 transition-colors">Pricing</a>
            <a href="#contact" className="hover:text-zinc-900 transition-colors">Contact</a>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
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
            Your knowledge,<br />
            <span className="text-zinc-300">your personal AI.</span>
          </h1>
          <p className="text-base sm:text-lg text-zinc-500 max-w-lg mx-auto leading-relaxed mb-8 sm:mb-10">
            Every idea, meeting log, and new info becomes structured knowledge that powers your personal AI. Capture anything, connect everything, let AI do the rest.
          </p>
          <WaitlistForm />

          {/* Hero Visual — Demo Video */}
          <div className="mt-12 sm:mt-20 relative mx-auto max-w-3xl">
            <div className="rounded-xl shadow-2xl border border-zinc-200 overflow-hidden relative z-10 bg-zinc-900 aspect-video">
              <iframe
                src="https://www.youtube-nocookie.com/embed/yityb3XfTGU?autoplay=1&mute=1&loop=1&playlist=yityb3XfTGU&controls=0&showinfo=0&rel=0"
                allow="autoplay; encrypted-media"
                allowFullScreen
                className="w-full h-full border-0"
                title="Contextory Demo"
              />
            </div>
          </div>
        </section>

        {/* How it works — User Story Flow */}
        <section id="how-it-works" className="py-16 sm:py-32 px-4 sm:px-6 border-t border-zinc-100">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-12 sm:mb-20">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">How it works</h2>
            </div>

            <div className="relative">
              {/* Connecting line */}
              <div className="absolute left-[15px] sm:left-[19px] top-6 bottom-6 w-px bg-zinc-200" />

              <div className="space-y-10 sm:space-y-12">
                {[
                  { step: '01', title: 'Capture anything', desc: 'Stocks, meeting logs, X posts, YouTube videos, messages, ideas, new docs — everything becomes input.' },
                  { step: '02', title: 'AI processes it', desc: 'Break down, compress, web search, summarize, routing — AI transforms raw input into structured, connected knowledge.' },
                  { step: '03', title: 'Enrich your knowledge', desc: 'AI generates summaries, tasks, and insights. Route to Slack, email, GitHub — or let AI agents access it via MCP.' },
                ].map(item => (
                  <div key={item.step} className="relative flex gap-4 sm:gap-6">
                    <div className="relative z-10 w-[30px] h-[30px] sm:w-[38px] sm:h-[38px] rounded-full bg-zinc-900 text-white flex items-center justify-center shrink-0">
                      <span className="text-[10px] sm:text-[11px] font-bold tabular-nums">{item.step}</span>
                    </div>
                    <div className="pt-1 sm:pt-1.5">
                      <h3 className="text-sm sm:text-base font-semibold text-zinc-900 mb-1">{item.title}</h3>
                      <p className="text-[13px] sm:text-sm text-zinc-500 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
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
                <a href="#contact" className="block w-full py-3 rounded-xl border border-zinc-200 font-medium hover:bg-zinc-50 transition-colors text-center text-sm">Join Waitlist</a>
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
                <a href="#contact" className="block w-full py-3 rounded-xl bg-white text-zinc-900 font-medium hover:bg-zinc-100 transition-colors text-center text-sm">Join Waitlist</a>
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
              <Link href="/login" className="text-zinc-300 ml-1 hover:text-zinc-300">&copy; {new Date().getFullYear()}</Link>
            </div>
            <div className="flex items-center gap-4 sm:gap-6 flex-wrap justify-center">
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
