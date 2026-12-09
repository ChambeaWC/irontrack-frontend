import { createPortal } from 'react-dom';

export const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
      }}
      onClick={onCancel}
    >
      <div
        style={{
          background: '#1e293b',
          color: '#f8fafc',
          padding: '24px',
          borderRadius: '12px',
          maxWidth: '380px',
          width: '90%',
          boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={{ marginTop: 0, marginBottom: '8px' }}>{title}</h3>
        <p style={{ margin: '0 0 20px', color: '#cbd5e1', fontSize: '0.95rem' }}>{message}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
          <button type="button" className="btn-del" onClick={onConfirm} style={{ padding: '8px 14px' }}>
            Confirmar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};