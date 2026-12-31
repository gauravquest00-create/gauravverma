export default function OfflinePage() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
      <div className="card" style={{ maxWidth: 400 }}>
        <h1 style={{ fontSize: 20, marginBottom: 8 }}>You are offline</h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
          GAURAV Admin CMS does not cache private API data offline for security. Reconnect to the internet to manage your portfolio.
        </p>
      </div>
    </div>
  );
}
