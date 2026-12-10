import React, { useEffect, useState } from 'react';
import { DurationOption } from '../types';
import { colors } from '../styleTokens';
import Sheet from './Sheet';
import { AddButton, fieldStyle } from './EditorBits';
import { daysLabel } from './DurationEditorSheet';

interface DurationPickerSheetProps {
  open: boolean;
  options: DurationOption[];
  selected: string;
  onSelect: (name: string, days: number | null) => void;
  onClose: () => void;
}

export const DurationPickerSheet: React.FC<DurationPickerSheetProps> = ({ open, options, selected, onSelect, onClose }) => {
  const [custom, setCustom] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setCustom('');
      setError('');
    }
  }, [open]);

  function useCustom() {
    const n = Math.round(Number(custom));
    if (!Number.isFinite(n) || n <= 0) {
      setError('Masukkan jumlah hari lebih dari 0.');
      return;
    }
    onSelect(`${n} Hari`, n);
    onClose();
  }

  return (
    <Sheet open={open} onClose={onClose}>
      <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 12px 0', color: colors.label }}>Pilih Durasi</h2>
      {options.map((opt) => {
        const isSel = selected === opt.name;
        return (
          <div
            key={opt.name}
            onClick={() => {
              onSelect(opt.name, opt.days);
              onClose();
            }}
            style={{
              padding: '13px 4px',
              borderBottom: `1px solid ${colors.sep}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
              fontSize: 16,
              color: isSel ? colors.blue : colors.label,
              fontWeight: isSel ? 600 : 400,
            }}
          >
            <span>{opt.name}</span>
            <span style={{ fontSize: 13.5, color: colors.subLabel, fontWeight: 400 }}>{daysLabel(opt.days)}</span>
          </div>
        );
      })}
      <div style={{ fontSize: 13, fontWeight: 600, color: colors.subLabel, margin: '18px 2px 8px 2px' }}>Durasi custom</div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          aria-label="Jumlah hari custom"
          type="number"
          min={1}
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && useCustom()}
          placeholder="Jumlah hari, mis. 45"
          style={fieldStyle}
        />
        <AddButton onClick={useCustom} disabled={!custom.trim()} label="Pakai" />
      </div>
      {error && <p style={{ color: colors.red, fontSize: 13, margin: '8px 2px 0 2px' }}>{error}</p>}
      <div style={{ fontSize: 12.5, color: colors.subLabel, margin: '8px 2px 0 2px' }}>
        Pilihan tetap bisa diatur di Settings → Durasi.
      </div>
    </Sheet>
  );
};

export default DurationPickerSheet;
