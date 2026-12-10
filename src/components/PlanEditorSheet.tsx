import React, { useEffect, useState } from 'react';
import { PlanOption } from '../types';
import { colors } from '../styleTokens';
import Sheet from './Sheet';
import { useConfirm } from './ConfirmDialog';
import { AddButton, Chip, EditorCard, EditorHeader, RemoveButton, fieldStyle } from './EditorBits';

interface PlanEditorSheetProps {
  open: boolean;
  plans: PlanOption[];
  apps: string[]; // the Aplikasi list from Settings
  onChange: (plans: PlanOption[]) => void;
  onClose: () => void;
}

const ALL = ''; // plans with no Aplikasi are shown for every Aplikasi
const keyOf = (p: PlanOption) => `${p.app || ''}::${p.name}`;

const appChip = (selected: boolean): React.CSSProperties => ({
  padding: '7px 13px',
  borderRadius: 20,
  border: `1.5px solid ${selected ? colors.blue : 'transparent'}`,
  background: selected ? 'rgba(10,114,232,0.12)' : 'rgba(118,118,128,0.12)',
  color: selected ? colors.blue : colors.label,
  fontSize: 13,
  fontWeight: 500,
  fontFamily: 'inherit',
  cursor: 'pointer',
});

export const PlanEditorSheet: React.FC<PlanEditorSheetProps> = ({ open, plans, apps, onChange, onClose }) => {
  const confirm = useConfirm();
  const [app, setApp] = useState<string>(ALL);
  const [newPlan, setNewPlan] = useState('');
  const [subDrafts, setSubDrafts] = useState<Record<string, string>>({});

  // Also list Aplikasi that only exist on plans (e.g. renamed or removed later), so nothing gets hidden.
  const appList = Array.from(new Set([...apps, ...plans.map((p) => p.app || '').filter(Boolean)]));
  const appKey = appList.join('|');
  useEffect(() => {
    if (app && !appList.includes(app)) setApp(ALL);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app, appKey]);

  const scoped = plans.filter((p) => (p.app || '') === app);
  const countFor = (a: string) => plans.filter((p) => (p.app || '') === a).length;

  function addPlan() {
    const name = newPlan.trim();
    if (!name || scoped.some((p) => p.name.toLowerCase() === name.toLowerCase())) return;
    onChange([...plans, app ? { name, subs: [], app } : { name, subs: [] }]);
    setNewPlan('');
  }

  async function removePlan(p: PlanOption) {
    const ok = await confirm({
      title: `Hapus plan ${p.name}?`,
      message: `${p.app ? `Dari ${p.app}. ` : ''}Sub kategori di dalamnya ikut terhapus. Order lama tetap menyimpan nama plan-nya.`,
      confirmLabel: 'Hapus',
      destructive: true,
    });
    if (ok) onChange(plans.filter((x) => keyOf(x) !== keyOf(p)));
  }

  function addSub(p: PlanOption) {
    const k = keyOf(p);
    const sub = (subDrafts[k] || '').trim();
    if (!sub) return;
    onChange(plans.map((x) => (keyOf(x) === k && !x.subs.includes(sub) ? { ...x, subs: [...x.subs, sub] } : x)));
    setSubDrafts({ ...subDrafts, [k]: '' });
  }

  async function removeSub(p: PlanOption, sub: string) {
    const ok = await confirm({ title: `Hapus sub "${sub}"?`, message: `Dari plan ${p.name}.`, confirmLabel: 'Hapus', destructive: true });
    if (ok) onChange(plans.map((x) => (keyOf(x) === keyOf(p) ? { ...x, subs: x.subs.filter((s) => s !== sub) } : x)));
  }

  return (
    <Sheet open={open} onClose={onClose}>
      <EditorHeader
        title="Plan"
        hint="Pilih aplikasi, lalu atur plan dan sub kategorinya. Plan di Semua aplikasi muncul untuk setiap aplikasi."
      />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
        <button style={appChip(app === ALL)} aria-pressed={app === ALL} onClick={() => setApp(ALL)}>
          Semua aplikasi · {countFor(ALL)}
        </button>
        {appList.map((a) => (
          <button key={a} style={appChip(app === a)} aria-pressed={app === a} onClick={() => setApp(a)}>
            {a} · {countFor(a)}
          </button>
        ))}
      </div>

      {scoped.length === 0 && (
        <div style={{ fontSize: 13.5, color: colors.subLabel, margin: '0 2px 12px 2px', lineHeight: 1.45 }}>
          {app
            ? `Belum ada plan khusus untuk ${app}. Plan di Semua aplikasi tetap muncul untuk ${app}.`
            : 'Belum ada plan untuk semua aplikasi.'}
        </div>
      )}

      {scoped.map((p) => {
        const k = keyOf(p);
        return (
          <EditorCard key={k}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: colors.label }}>{p.name}</div>
                <div style={{ fontSize: 12, color: colors.subLabel, marginTop: 1 }}>
                  {p.subs.length ? `${p.subs.length} sub kategori` : 'Tanpa sub kategori'}
                </div>
              </div>
              <RemoveButton label={`Hapus plan ${p.name}`} onClick={() => removePlan(p)} />
            </div>
            {p.subs.length > 0 && (
              <div>
                {p.subs.map((s) => (
                  <Chip key={s} label={s} onRemove={() => removeSub(p, s)} />
                ))}
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <input
                aria-label={`Sub kategori baru untuk ${p.name}`}
                value={subDrafts[k] || ''}
                onChange={(e) => setSubDrafts({ ...subDrafts, [k]: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && addSub(p)}
                placeholder="Sub kategori baru"
                style={fieldStyle}
              />
              <AddButton onClick={() => addSub(p)} disabled={!(subDrafts[k] || '').trim()} />
            </div>
          </EditorCard>
        );
      })}

      <div style={{ fontSize: 13, fontWeight: 600, color: colors.subLabel, margin: '16px 2px 8px 2px' }}>
        Plan baru untuk {app || 'semua aplikasi'}
      </div>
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
