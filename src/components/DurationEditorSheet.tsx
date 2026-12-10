import React, { useState } from 'react';
import { DurationOption } from '../types';
import { colors } from '../styleTokens';
import Sheet from './Sheet';
import { useConfirm } from './ConfirmDialog';
import { AddButton, EditorHeader, RemoveButton, fieldStyle } from './EditorBits';

interface DurationEditorSheetProps {
  open: boolean;
  durations: DurationOption[];
  onChange: (durations: DurationOption[]) => void;
  onClose: () => void;
}

export function daysLabel(days: number | null): string {
  return days === null ? 'Tanpa batas' : `${days} hari`;
}

export const DurationEditorSheet: React.FC<DurationEditorSheetProps> = ({ open, durations, onChange, onClose }) => {
  const confirm = useConfirm();
  const [name, setName] = useState('');
  const [days, setDays] = useState('');
  const [error, setError] = useState('');

  function add() {
    const n = name.trim();
    if (!n) return;
    if (durations.some((d) => d.name.toLowerCase() === n.toLowerCase())) {
      setError('Nama durasi sudah ada.');
      return;
    }
    const raw = days.trim();
    const parsed = raw === '' ? null : Math.round(Number(raw));
    if (parsed !== null && (!Number.isFinite(parsed) || parsed <= 0)) {
      setError('Jumlah hari harus angka lebih dari 0, atau kosongkan untuk tanpa batas.');
      return;
    }
    setError('');
    onChange([...durations, { name: n, days: parsed }]);
    setName('');
    setDays('');
  }

  async function remove(d: DurationOption) {
    const ok = await confirm({
      title: `Hapus durasi ${d.name}?`,
      message: 'Order lama tetap memakai jumlah hari yang tersimpan.',
      confirmLabel: 'Hapus',
      destructive: true,
    });
    if (ok) onChange(durations.filter((x) => x.name !== d.name));
  }

  return (
    <Sheet open={open} onClose={onClose}>
      <EditorHeader
        title="Durasi"
        hint="Atur sendiri pilihan durasi dan jumlah harinya. Kosongkan jumlah hari untuk durasi tanpa batas."
      />
      <div style={{ background: colors.bg, borderRadius: 14, overflow: 'hidden' }}>
        {durations.length === 0 && (
          <div style={{ padding: 14, fontSize: 14, color: colors.subLabel }}>Belum ada durasi.</div>
        )}
        {durations.map((d, i) => (
          <div
            key={d.name}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 12px 10px 14px',
              borderBottom: i < durations.length - 1 ? `1px solid ${colors.sep}` : 'none',
            }}
          >
            <span style={{ flex: 1, fontSize: 15, fontWeight: 500, color: colors.label }}>{d.name}</span>
            <span style={{ fontSize: 14, color: colors.subLabel }}>{daysLabel(d.days)}</span>
            <RemoveButton label={`Hapus durasi ${d.name}`} onClick={() => remove(d)} />
          </div>
        ))}
      </div>
      <div style={{ fontSize: 13, fontWeight: 600, color: colors.subLabel, margin: '16px 2px 8px 2px' }}>Durasi baru</div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          aria-label="Nama durasi"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama, mis. 2 Minggu"
          style={fieldStyle}
        />
        <input
          aria-label="Jumlah hari"
          type="number"
          min={1}
          value={days}
          onChange={(e) => setDays(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Hari"
          style={{ ...fieldStyle, flex: '0 0 78px' }}
        />
        <AddButton onClick={add} disabled={!name.trim()} />
      </div>
      {error && <p style={{ color: colors.red, fontSize: 13, margin: '8px 2px 0 2px' }}>{error}</p>}
    </Sheet>
  );
};

export default DurationEditorSheet;
