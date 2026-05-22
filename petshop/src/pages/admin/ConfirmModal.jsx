function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999
    }}>
      <div style={{
        background: "#1e293b", border: "1px solid #2a3a4a", borderRadius: 14,
        padding: "32px 28px", minWidth: 320, maxWidth: 400, textAlign: "center",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4)"
      }}>
        <div style={{ fontSize: "2rem", marginBottom: 12 }}>🗑️</div>
        <p style={{ color: "#e2e8f0", fontSize: "1rem", marginBottom: 24 }}>{message}</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <button onClick={onCancel} style={{
            padding: "10px 24px", background: "#2a3a4a", color: "#94a3b8",
            border: "none", borderRadius: 8, cursor: "pointer", fontSize: "0.9rem"
          }}>
            Anulează
          </button>
          <button onClick={onConfirm} style={{
            padding: "10px 24px", background: "#f87171", color: "#fff",
            border: "none", borderRadius: 8, cursor: "pointer", fontSize: "0.9rem", fontWeight: 600
          }}>
            Șterge
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;