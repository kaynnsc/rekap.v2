import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { colors, fontStack } from '../styleTokens';

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

type ConfirmFn = (opts: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn>(async () => true);

/** Returns confirm(options) which resolves true when the user taps the confirm button. */
export const useConfirm = () => useContext(ConfirmContext);

export const ConfirmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [opts, setOpts] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback<ConfirmFn>(
    (o) =>
      new Promise<boolean>((resolve) => {
        resolver.current?.(false);
        resolver.current = resolve;
        setOpts(o);
      }),
    [],
  );

  function close(value: boolean) {
    resolver.current?.(value);
    resolver.current = null;
    setOpts(null);
  }

  useEffect(() => {
    if (!opts) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close(false);
      }
      if (e.key === 'Enter') close(true);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [opts]);

  const btn: React.CSSProperties = {
    flex: 1,
    height: 46,
    border: 'none',
    background: 'transparent',
    fontSize: 17,
    fontFamily: fontStack,
    cursor: 'pointer',
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {opts && (
        <div
          role="presentation"
          className="rk-fade"
          onClick={(e) => {
            if (e.target === e.currentTarget) close(false);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.4)',
            zIndex: 90,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            fontFamily: fontStack,
          }}
        >
          <div
            role="alertdialog"
            className="rk-alert rk-glass-sheet"
            aria-modal="true"
            aria-labelledby="confirm-title"
            style={{
              width: 280,
              maxWidth: '100%',
              background: colors.elevated,
              borderRadius: 14,
              overflow: 'hidden',
              textAlign: 'center',
              boxShadow: '0 12px 40px rgba(0,0,0,0.25)',
            }}
          >
            <div style={{ padding: '20px 18px 16px 18px' }}>
              <div id="confirm-title" style={{ fontSize: 17, fontWeight: 600, color: colors.label }}>
                {opts.title}
              </div>
              {opts.message && (
                <div style={{ fontSize: 13.5, color: colors.label, marginTop: 6, lineHeight: 1.4 }}>{opts.message}</div>
              )}
            </div>
            <div style={{ display: 'flex', borderTop: `1px solid ${colors.sep}` }}>
              <button style={{ ...btn, color: colors.blue }} onClick={() => close(false)}>
                {opts.cancelLabel || 'Batal'}
              </button>
              <div style={{ width: 1, background: colors.sep }} />
              <button
                autoFocus
                style={{ ...btn, color: opts.destructive ? colors.red : colors.blue, fontWeight: 600 }}
                onClick={() => close(true)}
              >
                {opts.confirmLabel || 'OK'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
};

export default ConfirmProvider;
