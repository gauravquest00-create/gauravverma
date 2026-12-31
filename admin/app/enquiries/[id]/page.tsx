'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Check, Mail, MailOpen, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/sidebar/AdminShell';
import { apiRequest } from '@/lib/api';

export default function EnquiryDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [enquiry, setEnquiry] = useState<any>(null);

  async function load() {
    if (!params?.id) return;
    const data = await apiRequest(`/enquiries/admin/${params.id}`);
    setEnquiry(data.enquiry);
  }

  useEffect(() => {
    load().catch(() => {});
  }, [params?.id]);

  async function toggleRead() {
    if (!enquiry) return;
    await apiRequest(`/enquiries/admin/${enquiry._id}/read`, {
      method: 'PATCH',
      body: JSON.stringify({ isRead: !enquiry.isRead })
    });
    await load();
  }

  async function handleDelete() {
    if (!enquiry || !confirm('Delete this enquiry?')) return;
    await apiRequest(`/enquiries/admin/${enquiry._id}`, { method: 'DELETE' });
    router.push('/enquiries');
  }

  if (!enquiry) {
    return (
      <AdminShell>
        <p style={{ color: 'var(--text-secondary)' }}>Loading enquiry details...</p>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
        <Link href="/enquiries" className="btn">
          <ArrowLeft size={15} /> Back to Enquiries
        </Link>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <a
            href={`mailto:${enquiry.email}?subject=${encodeURIComponent(`Re: ${enquiry.subject}`)}`}
            className="btn btn-primary"
          >
            <Mail size={14} /> Reply via Email
          </a>
          <button type="button" className="btn" onClick={toggleRead}>
            {enquiry.isRead ? <MailOpen size={14} /> : <Check size={14} />}
            {enquiry.isRead ? 'Mark Unread' : 'Mark Read'}
          </button>
          <button type="button" className="btn btn-danger" onClick={handleDelete}>
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      <div className="card" style={{ display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>{enquiry.subject}</h1>
          <span className={`badge ${enquiry.isRead ? 'draft' : 'featured'}`}>
            {enquiry.isRead ? 'Read' : 'Unread'}
          </span>
        </div>

        <div className="two-col" style={{ padding: 14, borderRadius: 12, border: '1px solid var(--border)', background: '#09090B' }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>SENDER</div>
            <div style={{ fontWeight: 600, marginTop: 2 }}>{enquiry.name}</div>
            <div style={{ fontSize: 13.5, color: '#60A5FA' }}>{enquiry.email}</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>RECEIVED AT</div>
            <div className="mono" style={{ fontSize: 13, marginTop: 2 }}>
              {new Date(enquiry.createdAt).toLocaleString()}
            </div>
            {enquiry.ipAddress && (
              <div className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                IP: {enquiry.ipAddress}
              </div>
            )}
          </div>
        </div>

        <div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>MESSAGE</div>
          <p style={{ fontSize: 15, lineHeight: 1.75, color: '#E4E4E7', whiteSpace: 'pre-wrap' }}>
            {enquiry.message}
          </p>
        </div>
      </div>
    </AdminShell>
  );
}
