import { useState } from 'react';

// Ikki bosqichli tasdiqlash: birinchi bosishda savol chiqadi, ikkinchisida amal bajariladi
export default function ConfirmButton({ children, question, confirmText, onConfirm, className = 'btn btn-quiet' }) {
  // asking — «Ishonchingiz komilmi?» holati; busy — amal bajarilayotgan payt (tugma qayta bosilmasin)
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!asking) {
    return (
      <button type="button" className={className} onClick={() => setAsking(true)}>
        {children}
      </button>
    );
  }

  return (
    <span className="confirm">
      <span className="confirm-q">{question}</span>
      <button
        type="button"
        className="btn btn-danger"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await onConfirm();
          setBusy(false);
          setAsking(false);
        }}
      >
        {confirmText}
      </button>
      <button type="button" className="btn btn-quiet" onClick={() => setAsking(false)}>
        Bekor qilish
      </button>
    </span>
  );
}
