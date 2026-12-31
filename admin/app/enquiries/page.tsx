'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Eye, Mail, MailOpen, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/sidebar/AdminShell';
import { apiRequest } from '@/lib/api';

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);

  async function load() {
    const qs = filter !== 'all' ? `?filter=${filter}` : '';
    const data = await apiRequest(`/enquiries/admin${qs}`);
    setEnquiries(data.enquiries || []);
  }

  useEffect(() => {
    load().catch(() => {});
  }, [filter]);

  const visible = useMemo(() => {
    if (!search.trim()) return enquiries;
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) =>
      `${item.name} ${item.email} ${item.subject} ${item.message}`.toLowerCase().includes(q)
    );
  }, [enquiries, search]);

  const unreadCount = useMemo(() => enquiries.filter((e) => !e.isRead).length, [enquiries]);

  async function toggleRead(id: string, isRead: boolean) {
    await apiRequest(`/enquiries/admin/${id}/read`, {
      method: 'PATCH',
      body: JSON.stringify({ isRead })
    });
    await load();
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    await apiRequest(`/enquiries/admin/${deleteTarget._id}`, { method: 'DELETE' });
    setDeleteTarget(null);
    await load();
  }

  return (
    <AdminShell>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700 }}>
            Contact &amp; Hiring Enquiries{' '}
            {unreadCount > 0 && <span className="badge featured" style={{ marginLeft: 8 }}>{unreadCount} Unread</span>}
          </h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Open any enquiry to inspect full details, reply, or manage status
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(['all', 'unread', 'read'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              className={`btn${filter === tab ? ' btn-primary' : ''}`}
              onClick={() => setFilter(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <input
          className="input"
          style={{ maxWidth: 360 }}
          placeholder="Search by founder, email, or subject..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {visible.length === 0 ? (
        <div className="card" style={{ color: 'var(--text-secondary)' }}>No matching enquiries found.</div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {visible.map((item) => (
            <div
              key={item._id}
              className="card"
              style={{
                display: 'grid',
                gap: 12,
                borderColor: !item.isRead ? 'rgba(59,130,246,0.45)' : undefined
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <Link href={`/enquiries/${item._id}`} style={{ fontSize: 15.5, fontWeight: 700 }}>
                      {item.subject}
                    </Link>
                    <span className={`badge ${item.isRead ? 'draft' : 'featured'}`}>
                      {item.isRead ? 'Read' : 'Unread'}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                    {item.name} · {item.email} · {new Date(item.createdAt).toLocaleString()}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Link href={`/enquiries/${item._id}`} className="btn btn-primary">
                    <Eye size={14} /> Details
                  </Link>
                  <a
                    href={`mailto:${item.email}?subject=${encodeURIComponent(`Re: ${item.subject}`)}`}
                    className="btn"
                  >
                    <Mail size={14} /> Reply
                  </a>
                  <button type="button" className="btn" onClick={() => toggleRead(item._id, !item.isRead)}>
                    {item.isRead ? <MailOpen size={14} /> : <Check size={14} />}
                    {item.isRead ? 'Unread' : 'Read'}
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => setDeleteTarget(item)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <p style={{ fontSize: 14, color: '#D4D4D8', whiteSpace: 'pre-wrap' }}>{item.message}</p>
            </div>
          ))}
        </div>
      )}

      {deleteTarget && (
        <div className="modal-backdrop" onClick={() => setDeleteTarget(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Delete Enquiry?</h2>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 18 }}>
              Permanently remove the enquiry from <strong>{deleteTarget.name}</strong>?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button type="button" className="btn btn-danger" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
