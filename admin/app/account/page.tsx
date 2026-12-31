'use client';

import { useEffect, useState, FormEvent } from 'react';
import { Shield, Save } from 'lucide-react';
import { AdminShell } from '@/components/sidebar/AdminShell';
import { apiRequest } from '@/lib/api';

export default function AccountSecurityPage() {
  const [admin, setAdmin] = useState<any>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    apiRequest('/auth/me').then((d) => {
      setAdmin(d.admin);
      setName(d.admin?.name || '');
      setEmail(d.admin?.email || '');
    });
  }, []);

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      const res = await apiRequest('/auth/account', {
        method: 'PATCH',
        body: JSON.stringify({ name, email })
      });
      setAdmin(res.admin);
      setMsg('Account details updated.');
    } catch (error) {
      setErr((error as Error).message);
    }
  }

  async function savePassword(e: FormEvent) {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await apiRequest('/auth/password', {
        method: 'PATCH',
        body: JSON.stringify({ currentPassword, newPassword })
      });
      setCurrentPassword('');
      setNewPassword('');
      setMsg('Password updated successfully.');
    } catch (error) {
      setErr((error as Error).message);
    }
  }

  return (
    <AdminShell>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>Account &amp; Security</h1>
      {msg && <div style={{ marginBottom: 14, padding: 10, borderRadius: 10, background: 'rgba(16,185,129,0.14)', color: '#6EE7B7', fontSize: 13 }}>{msg}</div>}
      {err && <div style={{ marginBottom: 14, padding: 10, borderRadius: 10, background: 'rgba(239,68,68,0.14)', color: '#FCA5A5', fontSize: 13 }}>{err}</div>}

      <div className="two-col">
        <form onSubmit={saveProfile} className="card">
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14 }}>Admin Profile ({admin?.username})</h2>
          <div className="field">
            <label>Name</label>
            <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label>Email</label>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary"><Save size={15} /> Update Profile</button>
        </form>

        <form onSubmit={savePassword} className="card">
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14 }}>Change Password</h2>
          <div className="field">
            <label>Current Password</label>
            <input className="input" type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          </div>
          <div className="field">
            <label>New Password (min 10 chars)</label>
            <input className="input" type="password" required minLength={10} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary"><Shield size={15} /> Update Password</button>
        </form>
      </div>
    </AdminShell>
  );
}
