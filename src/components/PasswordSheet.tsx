import React, { useState } from 'react';
import { colors, fontStack } from '../styleTokens';
import Sheet from './Sheet';

interface PasswordSheetProps {
  open: boolean;
  onClose: () => void;
  /** Ask for the current password too (Firebase accounts). */
  requireCurrent?: boolean;
  onSave: (next: string, current: string) => Promise<void>;
}

const inputStyle: React.CSSProperties = {
  border: `1px solid ${colors.sep}`,
  borderRadius: 10,
  padding: '10px 12px',
  fontSize: 15,
  outline: 'none',
  fontFamily: fontStack,
  width: '100%',
  boxSizing: 'border-box',
  marginTop: 10,
};

export const PasswordSheet: React.FC<PasswordSheetProps> = ({ open, onClose, requireCurrent, onSave }) => {
  const [current, setCurrent] = useState('');
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSave() {
    if (requireCurrent && !current) {
      setError('Isi password saat ini.');
      return;
    }
    if (pw.length < 6) {
      setError('Password baru minimal 6 karakter.');
      return;
    }
    if (pw !== confirm) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSave(pw, current);
      setCurrent('');
      setPw('');
      setConfirm('');
      onClose();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Gagal menyimpan password.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet open={open} onClose={onClose}>
      <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 4px 0', color: colors.label }}>
        {requireCurrent ? 'Ganti password akun' : 'Change Admin Password'}
      </h2>
      <div style={{ fontSize: 13, color: colors.subLabel, marginBottom: 6 }}>
        {requireCurrent ? 'Hanya untuk akun yang sedang masuk.' : 'Dipakai bersama untuk akses app ini.'}
      </div>
      {requireCurrent && (
        <input
          type="password"
          aria-label="Password saat ini"
          placeholder="Password saat ini"
          autoComplete="current-password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          style={inputStyle}
        />
      )}
      <input
        type="password"
        aria-label="Password baru"
        placeholder="Password baru"
        autoComplete="new-password"
        value={pw}
        onChange={(e) => setPw(e.target.value)}
        style={inputStyle}
      />
      <input
        type="password"
        aria-label="Konfirmasi password"
        placeholder="Konfirmasi password"
        autoComplete="new-password"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        style={inputStyle}
      />
      {error && <p style={{ color: colors.red, fontSize: 13, marginTop: 10 }}>{error}</p>}
      <button
        onClick={handleSave}
        disabled={busy}
        style={{
          width: '100%',
          background: colors.blue,
          color: '#fff',
          textAlign: 'center',
          padding: 14,
          borderRadius: 14,
          fontSize: 16,
          fontWeight: 600,
          marginTop: 16,
          border: 'none',
          cursor: 'pointer',
        }}
      >
        {busy ? 'Menyimpan...' : 'Simpan password'}
      </button>
    </Sheet>
  );
};

export default PasswordSheet;
