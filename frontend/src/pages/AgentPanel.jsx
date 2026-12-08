export default function AgentPanel() {
  return (
    <main className="page-shell narrow-shell">
      <div className="page-heading">
        <span className="eyebrow">OPERATIONS</span>
        <h1>Agent panel</h1>
        <p>Manage parcel handoffs and keep deliveries moving.</p>
      </div>
      <section className="panel agent-placeholder">
        <span className="agent-icon">✓</span>
        <div>
          <h2>Status updates</h2>
          <p>Parcel status tools will appear here. You’re signed in with agent access.</p>
        </div>
        <span className="status-pill status-blue">READY</span>
        <button className="button button-outline button-small" type="button" onClick={() => window.location.reload()}>
          Refresh
        </button>
      </section>
    </main>
  );
}
