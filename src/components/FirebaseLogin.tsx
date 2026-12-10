import React, { useState } from 'react';
import { colors, fontStack, titleFont } from '../styleTokens';
import { authErrorText, sendResetLink, signIn } from '../auth';
import { useTheme } from '../theme';

const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '13px 14px',
  fontSize: 16,
  border: `1px solid ${colors.sep}`,
  borderRadius: 12,
  outline: 'none',
  fontFamily: fontStack,
  background: colors.field,
  color: colors.label,
};
const labelStyle: React.CSSProperties = { display: 'block', fontSize: 13, fontWeight: 600, color: colors.subLabel, margin: '14px 2px 6px 2px' };

export const FirebaseLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const theme = useTheme();

  async function submit() {
    setError('');
    setInfo('');
    if (!email.trim() || !pw) {
      setError('Isi email dan password.');
      return;
    }
    setBusy(true);
    try {
      await signIn(email, pw);
    } catch (e) {
      setError(authErrorText(e));
    } finally {
      setBusy(false);
    }
  }

  async function forgot() {
    setError('');
    setInfo('');
    if (!email.trim()) {
      setError('Isi email dulu, lalu ketuk Lupa password.');
      return;
    }
    try {
      await sendResetLink(email);
      setInfo(`Link reset dikirim ke ${email.trim()} kalau akunnya terdaftar.`);
    } catch (e) {
      setError(authErrorText(e));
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
        boxSizing: 'border-box',
      }}
    >
      <div className="rk-rise" style={{ width: '100%', maxWidth: 360 }}>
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
            <rect x="5" y="11" width="14" height="9" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" strokeLinecap="round" />
          </svg>
        </div>
        <h1 style={{ textAlign: 'center', fontFamily: titleFont, fontSize: 24, fontWeight: 600, margin: '0 0 4px 0', color: colors.label }}>Rekap</h1>
        <p style={{ textAlign: 'center', fontSize: 13.5, color: colors.subLabel, margin: 0 }}>Masuk dengan akun admin kamu.</p>

        <label htmlFor="login-email" style={labelStyle}>Email</label>
        <input
          id="login-email"
          type="email"
          autoComplete="username"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
        />
        <label htmlFor="login-pw" style={labelStyle}>Password</label>
        <input
          id="login-pw"
          type="password"
          autoComplete="current-password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          style={inputStyle}
        />

        {error && <p style={{ color: colors.red, fontSize: 13, margin: '10px 2px 0 2px' }}>{error}</p>}
        {info && <p style={{ color: colors.green, fontSize: 13, margin: '10px 2px 0 2px' }}>{info}</p>}

        <button
          onClick={submit}
          disabled={busy}
          style={{
            width: '100%',
            background: colors.blue,
            color: '#fff',
            padding: 14,
            borderRadius: 14,
            fontSize: 16,
            fontWeight: 600,
            marginTop: 18,
            border: 'none',
            cursor: 'pointer',
            opacity: busy ? 0.7 : 1,
          }}
        >
          {busy ? 'Masuk...' : 'Masuk'}
        </button>
        <button
          onClick={forgot}
          style={{ display: 'block', margin: '14px auto 0 auto', background: 'none', border: 'none', color: colors.blue, fontSize: 14, cursor: 'pointer' }}
        >
          Lupa password?
        </button>
        <button
          onClick={theme.toggle}
          style={{ display: 'block', margin: '6px auto 0 auto', background: 'none', border: 'none', color: colors.subLabel, fontSize: 13, cursor: 'pointer' }}
        >
          {theme.resolved === 'dark' ? 'Mode terang' : 'Mode gelap'}
        </button>
      </div>
    </div>
  );
};

export default FirebaseLogin;
