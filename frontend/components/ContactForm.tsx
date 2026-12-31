'use client';

import { useState, FormEvent } from 'react';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { API_BASE } from '@/lib/api';
import { MagneticButton } from '@/components/animations/MagneticButton';

const INQUIRY_TYPES = [
  'Full-Time Role / Job Invitation',
  'Founding Engineer / Equity Role',
  'SaaS / AI Product Build',
  'Technical Advisory'
];

export function ContactForm() {
  const [inquiryType, setInquiryType] = useState(INQUIRY_TYPES[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const finalSubject = `[${inquiryType}] ${subject.trim()}${company.trim() ? ` — ${company.trim()}` : ''}`;

    try {
      const res = await fetch(`${API_BASE}/enquiries/public`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: finalSubject,
          message: message.trim(),
          website
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unable to submit enquiry');
      }
      setStatus({
        type: 'ok',
        text: 'Your invitation has been delivered straight to Gaurav’s Admin Inbox. Expect a prompt reply.'
      });
      setName('');
      setEmail('');
      setCompany('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setStatus({ type: 'err', text: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="surface-card" style={{ padding: 28 }}>
      <h2 style={{ fontSize: 21, fontWeight: 700, marginBottom: 6 }}>Send a Hiring / Project Enquiry</h2>
      <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginBottom: 18 }}>
        Synced directly to the secure Admin CMS for immediate review.
      </p>

      {/* Honeypot anti-spam trap */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        style={{ display: 'none' }}
        aria-hidden="true"
      />

      <div className="form-field">
        <label className="form-label">Purpose</label>
        <div className="filter-pills">
          {INQUIRY_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className={`filter-pill${inquiryType === type ? ' active' : ''}`}
              onClick={() => setInquiryType(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div className="form-field">
          <label className="form-label" htmlFor="c-name">Your Name *</label>
          <input
            id="c-name"
            className="form-input"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Founder / Hiring Manager"
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="c-email">Work Email *</label>
          <input
            id="c-email"
            type="email"
            className="form-input"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div className="form-field">
          <label className="form-label" htmlFor="c-company">Company / Startup (Optional)</label>
          <input
            id="c-company"
            className="form-input"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Acme AI Inc."
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="c-subject">Subject *</label>
          <input
            id="c-subject"
            className="form-input"
            required
            minLength={2}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Senior Full-Stack Engineer Role"
          />
        </div>
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="c-message">Message / Role Details *</label>
        <textarea
          id="c-message"
          className="form-textarea"
          rows={5}
          required
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share role scope, stack, remote timezone, or project goals..."
        />
      </div>

      {status && (
        <div
          style={{
            marginBottom: 14,
            padding: '11px 14px',
            borderRadius: 12,
            fontSize: 13.5,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: status.type === 'ok' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
            border: `1px solid ${status.type === 'ok' ? 'rgba(16,185,129,0.4)' : 'rgba(239,68,68,0.4)'}`,
            color: status.type === 'ok' ? '#6EE7B7' : '#FCA5A5'
          }}
        >
          {status.type === 'ok' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{status.text}</span>
        </div>
      )}

      <MagneticButton className="magnetic-full" strength={0.18}>
        <button
          type="submit"
          disabled={submitting}
          className="btn-primary btn-liquid btn-liquid-primary"
          style={{ width: '100%' }}
        >
          <Send size={15} />
          <span>{submitting ? 'Sending Invitation...' : 'Send Enquiry'}</span>
        </button>
      </MagneticButton>
    </form>
  );
}
