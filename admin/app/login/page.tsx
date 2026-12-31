'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, ShieldCheck, User } from 'lucide-react';
import { apiRequest } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('gaurav');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password })
      });
      router.replace('/dashboard');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page-wrap">
      <form onSubmit={handleLogin} className="login-card">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: 24 }}>
          <div
            className="brand-badge"
            style={{
              width: 52,
              height: 52,
              fontSize: 20,
              borderRadius: 15,
              boxShadow: '0 0 28px rgba(59, 130, 246, 0.45)',
              marginBottom: 14
            }}
          >
            GV
          </div>
          <span className="badge featured mono" style={{ marginBottom: 10 }}>
            <ShieldCheck size={12} /> SECURE CMS PORTAL
          </span>
          <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em' }}>
            Welcome back, Gaurav
          </h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 4 }}>
            Sign in to manage projects, media, resumes, and founder enquiries.
          </p>
        </div>

        {error && (
          <div
            style={{
              marginBottom: 16,
              padding: '10px 12px',
              borderRadius: 10,
              background: 'rgba(239,68,68,0.14)',
              border: '1px solid rgba(239,68,68,0.35)',
              color: '#FCA5A5',
              fontSize: 13
            }}
          >
            {error}
          </div>
        )}

        <div className="field">
          <label htmlFor="id">Username or Email</label>
          <div className="input-icon-wrap">
            <span className="input-icon-left"><User size={16} /></span>
            <input
              id="id"
              className="input input-with-left"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              autoComplete="username"
              placeholder="gaurav"
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="pw">Password</label>
          <div className="input-icon-wrap">
            <span className="input-icon-left"><Lock size={16} /></span>
            <input
              id="pw"
              type={showPassword ? 'text' : 'password'}
              className="input input-with-left input-with-right"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              placeholder="Enter admin password"
            />
            <button
              type="button"
              className="pw-toggle-btn"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary"
          style={{ width: '100%', padding: '12px 16px', marginTop: 8, fontSize: 14.5 }}
        >
          <Lock size={15} />
          <span>{loading ? 'Authenticating...' : 'Sign In to Admin'}</span>
        </button>

        <p className="mono" style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', marginTop: 18 }}>
          HttpOnly Session · CSRF Protected · Rate Limited
        </p>
      </form>
    </div>
  );
}
