'use client';

import { useState, FormEvent } from 'react';

export function WaitlistForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus('idle');

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          purpose: 'waitlist',
          name: '',
          email,
          company: '',
          message: '',
        }),
      });

      if (!response.ok) throw new Error('Failed');
      setStatus('success');
      e.currentTarget.reset();
    } catch {
      setStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === 'success') {
    return (
      <div className="flex items-center justify-center gap-2 px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-600">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="text-zinc-900">
          <polyline points="20 6 9 17 4 12" />
        </svg>
        You&apos;re on the list. We&apos;ll be in touch.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-md mx-auto">
      <input
        type="email"
        name="email"
        required
        placeholder="you@email.com"
        className="w-full sm:flex-1 px-4 py-3 border border-zinc-200 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-zinc-400 focus:ring-1 focus:ring-zinc-200 transition-all"
      />
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full sm:w-auto px-6 py-3 bg-zinc-900 text-white rounded-lg text-sm font-medium hover:bg-zinc-800 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-zinc-900/10 disabled:opacity-50 disabled:hover:scale-100 whitespace-nowrap"
      >
        {isSubmitting ? 'Joining...' : 'Join Waitlist'}
      </button>
      {status === 'error' && (
        <p className="text-[11px] text-red-500 sm:absolute sm:mt-14">Something went wrong. Try again.</p>
      )}
    </form>
  );
}
