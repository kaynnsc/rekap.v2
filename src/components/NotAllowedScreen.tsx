import React, { useState } from 'react';
import { colors, fontStack } from '../styleTokens';
import { logOut } from '../auth';
import { copyText } from './DetailParts';

/** Signed in, but this account's UID is not in the Firestore rules yet. */
export const NotAllowedScreen: React.FC<{ email: string; uid: string }> = ({ email, uid }) => {
  const [copied, setCopied] = useState(false);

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
      <div style={{ width: '100%', maxWidth: 380 }}>
        <h1 style={{ fontSize: 21, fontWeight: 700, color: colors.label, margin: '0 0 6px 0' }}>Akun ini belum diizinkan</h1>
        <p style={{ fontSize: 14, color: colors.subLabel, lineHeight: 1.5, margin: 0 }}>
          {email} sudah masuk, tapi belum ada di daftar admin di Firestore rules. Tambahkan UID di bawah ke rules, lalu buka ulang app ini.
        </p>
        <div style={{ background: colors.card, borderRadius: 14, padding: 14, marginTop: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: colors.subLabel }}>UID</div>
          <div style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 14, color: colors.label, marginTop: 4, wordBreak: 'break-all' }}>{uid}</div>
          <button
            onClick={async () => setCopied(await copyText(uid))}
            style={{ marginTop: 10, background: colors.blueBg, color: colors.blue, border: 'none', borderRadius: 10, padding: '8px 14px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}
          >
            {copied ? 'Tersalin' : 'Salin UID'}
          </button>
        </div>
        <button
          onClick={() => logOut()}
          style={{ width: '100%', marginTop: 16, background: colors.card, color: colors.red, border: 'none', borderRadius: 14, padding: 14, fontSize: 16, fontWeight: 600, cursor: 'pointer' }}
        >
          Keluar
        </button>
      </div>
    </div>
  );
};

export default NotAllowedScreen;
