import React, { useState } from 'react';
import { PlanOption } from '../types';
import { colors } from '../styleTokens';
import Sheet from './Sheet';
import { useConfirm } from './ConfirmDialog';
import { AddButton, Chip, EditorCard, EditorHeader, RemoveButton, fieldStyle } from './EditorBits';

interface PlanEditorSheetProps {
  open: boolean;
  plans: PlanOption[];
  onChange: (plans: PlanOption[]) => void;
  onClose: () => void;
}

export const PlanEditorSheet: React.FC<PlanEditorSheetProps> = ({ open, plans, onChange, onClose }) => {
  const confirm = useConfirm();
  const [newPlan, setNewPlan] = useState('');
  const [subDrafts, setSubDrafts] = useState<Record<string, string>>({});

  function addPlan() {
    const name = newPlan.trim();
    if (!name || plans.some((p) => p.name.toLowerCase() === name.toLowerCase())) return;
    onChange([...plans, { name, subs: [] }]);
    setNewPlan('');
  }

  async function removePlan(name: string) {
    const ok = await confirm({
      title: `Hapus plan ${name}?`,
      message: 'Sub kategori di dalamnya ikut terhapus. Order lama tetap menyimpan nama plan-nya.',
      confirmLabel: 'Hapus',
      destructive: true,
    });
    if (ok) onChange(plans.filter((p) => p.name !== name));
  }

  function addSub(planName: string) {
    const sub = (subDrafts[planName] || '').trim();
    if (!sub) return;
    onChange(
      plans.map((p) => (p.name === planName && !p.subs.includes(sub) ? { ...p, subs: [...p.subs, sub] } : p)),
    );
    setSubDrafts({ ...subDrafts, [planName]: '' });
  }

  async function removeSub(planName: string, sub: string) {
    const ok = await confirm({ title: `Hapus sub "${sub}"?`, message: `Dari plan ${planName}.`, confirmLabel: 'Hapus', destructive: true });
    if (ok) onChange(plans.map((p) => (p.name === planName ? { ...p, subs: p.subs.filter((s) => s !== sub) } : p)));
  }

  return (
    <Sheet open={open} onClose={onClose}>
      <EditorHeader title="Plan" hint="Setiap plan bisa punya sub kategori, misalnya Premium → Sharing / Private." />
      {plans.map((p) => (
        <EditorCard key={p.name}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: colors.label }}>{p.name}</div>
              <div style={{ fontSize: 12, color: colors.subLabel, marginTop: 1 }}>
                {p.subs.length ? `${p.subs.length} sub kategori` : 'Tanpa sub kategori'}
              </div>
            </div>
            <RemoveButton label={`Hapus plan ${p.name}`} onClick={() => removePlan(p.name)} />
          </div>
          {p.subs.length > 0 && (
            <div>
              {p.subs.map((s) => (
                <Chip key={s} label={s} onRemove={() => removeSub(p.name, s)} />
              ))}
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <input
              aria-label={`Sub kategori baru untuk ${p.name}`}
              value={subDrafts[p.name] || ''}
              onChange={(e) => setSubDrafts({ ...subDrafts, [p.name]: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && addSub(p.name)}
              placeholder="Sub kategori baru"
              style={fieldStyle}
            />
            <AddButton onClick={() => addSub(p.name)} disabled={!(subDrafts[p.name] || '').trim()} />
          </div>
        </EditorCard>
      ))}
      <div style={{ fontSize: 13, fontWeight: 600, color: colors.subLabel, margin: '16px 2px 8px 2px' }}>Plan baru</div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          aria-label="Nama plan baru"
          value={newPlan}
          onChange={(e) => setNewPlan(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addPlan()}
          placeholder="Nama plan"
          style={fieldStyle}
        />
        <AddButton onClick={addPlan} disabled={!newPlan.trim()} />
      </div>
    </Sheet>
  );
};

export default PlanEditorSheet;
