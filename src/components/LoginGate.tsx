import React, { useState } from 'react';
import { colors, fontStack } from '../styleTokens';

interface LoginGateProps {
  hasPassword: boolean;
  onSetPassword: (pw: string) => Promise<void>;
  onLogin: (pw: string) => boolean;
}

export const LoginGate: React.FC<LoginGateProps> = ({ hasPassword, onSetPassword, onLogin }) => {
  const [pw, setPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const inputStyle: React.CSSProperties = {
    width: '100%',
    boxSizing: 'border-box',
    padding: '13px 14px',
    fontSize: 16,
    border: `1px solid ${colors.sep}`,
    borderRadius: 12,
    outline: 'none',
    fontFamily: fontStack,
    marginTop: 10,
  };

  const buttonStyle: React.CSSProperties = {
    width: '100%',
    background: colors.blue,
    color: '#fff',
    textAlign: 'center',
    padding: 14,
    borderRadius: 14,
    fontSize: 16,
    fontWeight: 600,
    marginTop: 18,
    border: 'none',
    cursor: 'pointer',
  };

  async function handleSubmit() {
    setError('');
    if (!hasPassword) {
      if (!pw.trim()) {
        setError('Masukkan password admin.');
        return;
      }
      if (pw !== confirmPw) {
        setError('Password tidak cocok.');
        return;
      }
      setBusy(true);
      try {
        await onSetPassword(pw);
      } catch {
        setError('Gagal menyimpan password. Coba lagi.');
      } finally {
        setBusy(false);
      }
    } else {
      if (!onLogin(pw)) {
        setError('Password salah.');
      }
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: colors.bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: fontStack,
        padding: 20,
      }}
    >
      <div style={{ width: '100%', maxWidth: 360 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: colors.blue,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 18px auto',
          }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14 2v6h6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M9 13h6M9 17h6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h1 style={{ textAlign: 'center', fontSize: 22, fontWeight: 700, margin: '0 0 4px 0', color: colors.label }}>
          Rekap
        </h1>
        <p style={{ textAlign: 'center', fontSize: 13.5, color: colors.subLabel, margin: '0 0 6px 0' }}>
          {hasPassword ? 'Masukkan password admin untuk masuk.' : 'Buat password admin untuk mengamankan akses.'}
        </p>
        <input
          type="password"
          placeholder="Password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && hasPassword) handleSubmit();
          }}
          style={inputStyle}
        />
        {!hasPassword && (
          <input
            type="password"
            placeholder="Konfirmasi password"
            value={confirmPw}
            onChange={(e) => setConfirmPw(e.target.value)}
            style={inputStyle}
          />
        )}
        {error && (
          <p style={{ color: colors.red, fontSize: 13, marginTop: 10, marginBottom: 0 }}>{error}</p>
        )}
        <button style={buttonStyle} onClick={handleSubmit} disabled={busy}>
          {busy ? 'Menyimpan...' : hasPassword ? 'Masuk' : 'Simpan & Masuk'}
        </button>
        <p style={{ textAlign: 'center', fontSize: 11.5, color: colors.subLabel, marginTop: 16 }}>
          Kunci ini hanya untuk kenyamanan di dalam app — bukan autentikasi penuh.
        </p>
      </div>
    </div>
  );
};

export default LoginGate;
