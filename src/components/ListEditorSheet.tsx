import React, { useState } from 'react';
import { colors, fontStack } from '../styleTokens';
import Sheet from './Sheet';
import { useConfirm } from './ConfirmDialog';

interface ListEditorSheetProps {
  open: boolean;
  title: string;
  items: string[];
  onChange: (items: string[]) => void;
  onClose: () => void;
}

export const ListEditorSheet: React.FC<ListEditorSheetProps> = ({ open, title, items, onChange, onClose }) => {
  const [newVal, setNewVal] = useState('');
  const confirm = useConfirm();

  async function remove(idx: number) {
    const ok = await confirm({ title: `Hapus "${items[idx]}"?`, message: `Dari daftar ${title}.`, confirmLabel: 'Hapus', destructive: true });
    if (!ok) return;
    const next = items.slice();
    next.splice(idx, 1);
    onChange(next);
  }
  function add() {
    const v = newVal.trim();
    if (!v) return;
    onChange([...items, v]);
    setNewVal('');
  }

  return (
    <Sheet open={open} onClose={onClose}>
      <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 4px 0', color: colors.label }}>{title}</h2>
      <div style={{ fontSize: 13, color: colors.subLabel, marginBottom: 14 }}>Tap x untuk hapus, atau tambah baru.</div>
      <div>
        {items.map((it, idx) => (
          <span
            key={it + idx}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: colors.bg,
              borderRadius: 20,
              padding: '6px 10px 6px 12px',
              fontSize: 13,
              fontWeight: 500,
              margin: '4px 4px 0 0',
            }}
          >
            {it}
            <span
              onClick={() => remove(idx)}
              style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                background: colors.fill,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
                fontSize: 11,
              }}
            >
              ×
            </span>
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
        <input
          value={newVal}
          onChange={(e) => setNewVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') add();
          }}
          placeholder={`Tambah ${title.toLowerCase()} baru`}
          style={{
            flex: 1,
            border: `1px solid ${colors.sep}`,
            borderRadius: 10,
            padding: '9px 12px',
            fontSize: 14,
            outline: 'none',
            fontFamily: fontStack,
          }}
        />
        <button
          onClick={add}
          style={{
            background: colors.blue,
            color: '#fff',
            border: 'none',
            borderRadius: 10,
            padding: '0 16px',
            fontWeight: 600,
            fontSize: 14,
            cursor: 'pointer',
          }}
        >
          Add
        </button>
      </div>
    </Sheet>
  );
};

export default ListEditorSheet;
