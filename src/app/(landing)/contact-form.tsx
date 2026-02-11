'use client';

import { useState, FormEvent } from 'react';

export default function ContactForm() {
  const [purpose, setPurpose] = useState<'waitlist' | 'contact'>('waitlist');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setErrorMessage('');

    const formData = new FormData(form);
    const data = {
      purpose,
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      company: formData.get('company') as string,
      message: formData.get('message') as string,
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to send message');
      }

      setSubmitStatus('success');
      form.reset();
    } catch (error) {
      setSubmitStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Failed to send message');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-32 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-semibold tracking-tight mb-4">Get in touch</h2>
          <p className="text-zinc-500 text-lg">Join the waitlist or send us a message.</p>
        </div>

        <form onSubmit={handleSubmit} className="max-w-xl mx-auto bg-white border border-zinc-200 rounded-2xl p-8 shadow-sm">
          {/* Purpose Toggle */}
          <div className="mb-8">
            <div className="flex rounded-xl bg-zinc-100 p-1">
              <button
                type="button"
                onClick={() => setPurpose('waitlist')}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                  purpose === 'waitlist'
                    ? 'bg-zinc-900 text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-700'
                }`}
              >
                Join Waitlist
              </button>
              <button
                type="button"
                onClick={() => setPurpose('contact')}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                  purpose === 'contact'
                    ? 'bg-zinc-900 text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-700'
                }`}
              >
                Send Message
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="contact-name" className="block text-sm font-medium text-zinc-700 mb-1.5">
                {purpose === 'contact' ? 'Name' : 'Name (optional)'}
              </label>
              <input
                type="text"
                id="contact-name"
                name="name"
                required={purpose === 'contact'}
                className="w-full px-3 py-2.5 border border-zinc-200 rounded-lg text-sm focus:border-zinc-400 focus:outline-none transition"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-sm font-medium text-zinc-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                id="contact-email"
                name="email"
                required
                className="w-full px-3 py-2.5 border border-zinc-200 rounded-lg text-sm focus:border-zinc-400 focus:outline-none transition"
              />
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="contact-company" className="block text-sm font-medium text-zinc-700 mb-1.5">
              Company (optional)
            </label>
            <input
              type="text"
              id="contact-company"
              name="company"
              className="w-full px-3 py-2.5 border border-zinc-200 rounded-lg text-sm focus:border-zinc-400 focus:outline-none transition"
            />
          </div>

          {purpose === 'contact' && (
            <div className="mb-6">
              <label htmlFor="contact-message" className="block text-sm font-medium text-zinc-700 mb-1.5">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                rows={4}
                className="w-full px-3 py-2.5 border border-zinc-200 rounded-lg text-sm focus:border-zinc-400 focus:outline-none transition resize-none"
                placeholder="How can we help?"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-zinc-900 text-white rounded-xl text-sm font-medium hover:bg-zinc-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Sending...
              </>
            ) : (
              purpose === 'waitlist' ? 'Join the Waitlist' : 'Send Message'
            )}
          </button>

          {submitStatus === 'success' && (
            <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-center">
              <p className="text-emerald-800 text-sm font-medium">
                {purpose === 'waitlist'
                  ? "You're on the list! We'll be in touch soon."
                  : 'Message sent! We\'ll get back to you shortly.'}
              </p>
            </div>
          )}

          {submitStatus === 'error' && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-center">
              <p className="text-red-800 text-sm font-medium">
                {errorMessage || 'Something went wrong. Please try again.'}
              </p>
            </div>
          )}

          {purpose === 'waitlist' && submitStatus === 'idle' && (
            <p className="text-zinc-400 text-xs text-center mt-3">
              We&apos;ll notify you when Contextory is ready. No spam.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
