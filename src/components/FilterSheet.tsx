import React from 'react';
import { AppSettings } from '../types';
import { colors } from '../styleTokens';
import { EMPTY_EXTRA_FILTER, ExtraFilter } from '../filterTypes';
import Sheet from './Sheet';

interface FilterSheetProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  value: ExtraFilter;
  onChange: (next: ExtraFilter) => void;
}

const chipStyle = (selected: boolean): React.CSSProperties => ({
  padding: '7px 14px',
  borderRadius: 20,
  background: selected ? 'rgba(10,114,232,0.12)' : colors.bg,
  color: selected ? colors.blue : colors.label,
  fontSize: 13,
  fontWeight: 500,
  cursor: 'pointer',
  border: `1.5px solid ${selected ? colors.blue : 'transparent'}`,
});

export const FilterSheet: React.FC<FilterSheetProps> = ({ open, onClose, settings, value, onChange }) => {
  function toggle(key: keyof ExtraFilter, val: string | boolean) {
    const nextVal = value[key] === val ? null : val;
    const next: ExtraFilter = { ...value, [key]: nextVal };
    // Changing the parent clears its child, so a stale sub/admin never hides everything.
    if (key === 'plan') next.planSub = null;
    if (key === 'firsthand') next.fhAdmin = null;
    onChange(next);
  }

  function renderGroup(label: string, key: 'kode' | 'plan' | 'planSub' | 'firsthand' | 'fhAdmin', options: string[], nested?: boolean) {
    return (
      <div
        style={{
          marginBottom: 18,
          marginTop: nested ? -8 : 0,
          marginLeft: nested ? 12 : 0,
          paddingLeft: nested ? 12 : 0,
          borderLeft: nested ? `2px solid ${colors.sep}` : 'none',
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 600, color: colors.subLabel, marginBottom: 8 }}>{label}</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {options.map((opt) => (
            <div
              key={opt}
              role="button"
              aria-pressed={value[key] === opt}
              style={chipStyle(value[key] === opt)}
              onClick={() => toggle(key, opt)}
            >
              {opt}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const selectedPlan = settings.plan.find((p) => p.name === value.plan);
  const selectedFh = settings.firsthand.find((f) => f.name === value.firsthand);

  return (
    <Sheet open={open} onClose={onClose}>
      <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 4px 0', color: colors.label }}>Filters</h2>
      <div style={{ fontSize: 13, color: colors.subLabel, marginBottom: 14 }}>
        Pilih kriteria tambahan untuk daftar order.
      </div>
      {renderGroup('Kode', 'kode', settings.kode)}
      {renderGroup('Plan', 'plan', settings.plan.map((p) => p.name))}
      {selectedPlan && selectedPlan.subs.length > 0 && renderGroup(`Sub Plan · ${selectedPlan.name}`, 'planSub', selectedPlan.subs, true)}
      {renderGroup('First Hand', 'firsthand', settings.firsthand.map((f) => f.name))}
      {selectedFh && selectedFh.admins.length > 0 &&
        renderGroup(`Admin · ${selectedFh.name}`, 'fhAdmin', selectedFh.admins.map((a) => a.name), true)}
      <div style={{ marginBottom: 8 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: colors.subLabel, marginBottom: 8 }}>Status pengiriman</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div style={chipStyle(value.delivered === true)} onClick={() => toggle('delivered', true)}>
            Delivered
          </div>
          <div style={chipStyle(value.delivered === false)} onClick={() => toggle('delivered', false)}>
            Pending
          </div>
        </div>
      </div>
      <button
        onClick={onClose}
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
        Apply Filters
      </button>
      <button
        onClick={() => {
          onChange(EMPTY_EXTRA_FILTER);
          onClose();
        }}
        style={{
          width: '100%',
          background: 'rgba(118,118,128,0.12)',
          color: colors.label,
          textAlign: 'center',
          padding: 13,
          borderRadius: 14,
          fontSize: 15,
          fontWeight: 600,
          marginTop: 10,
          border: 'none',
          cursor: 'pointer',
        }}
      >
        Reset Filters
      </button>
    </Sheet>
  );
};

export default FilterSheet;
