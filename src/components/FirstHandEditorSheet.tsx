import React, { useState } from 'react';
import { FirstHand } from '../types';
import { colors } from '../styleTokens';
import Sheet from './Sheet';
import { useConfirm } from './ConfirmDialog';
import { AddButton, EditorCard, EditorHeader, RemoveButton, fieldStyle } from './EditorBits';

interface FirstHandEditorSheetProps {
  open: boolean;
  items: FirstHand[];
  onChange: (items: FirstHand[]) => void;
  onClose: () => void;
}

type AdminDraft = { name: string; contact: string };

export const FirstHandEditorSheet: React.FC<FirstHandEditorSheetProps> = ({ open, items, onChange, onClose }) => {
  const confirm = useConfirm();
  const [newFh, setNewFh] = useState('');
  const [drafts, setDrafts] = useState<Record<string, AdminDraft>>({});

  const draftFor = (fh: string): AdminDraft => drafts[fh] || { name: '', contact: '' };

  function addFh() {
    const name = newFh.trim();
    if (!name || items.some((f) => f.name.toLowerCase() === name.toLowerCase())) return;
    onChange([...items, { name, admins: [] }]);
    setNewFh('');
  }

  async function removeFh(name: string) {
    const ok = await confirm({
      title: `Hapus ${name}?`,
      message: 'Semua admin di First Hand ini ikut terhapus.',
      confirmLabel: 'Hapus',
      destructive: true,
    });
    if (ok) onChange(items.filter((f) => f.name !== name));
  }

  function addAdmin(fhName: string) {
    const d = draftFor(fhName);
    const name = d.name.trim();
    if (!name) return;
    onChange(
      items.map((f) =>
        f.name === fhName && !f.admins.some((a) => a.name === name)
          ? { ...f, admins: [...f.admins, { name, contact: d.contact.trim() }] }
          : f,
      ),
    );
    setDrafts({ ...drafts, [fhName]: { name: '', contact: '' } });
  }

  async function removeAdmin(fhName: string, adminName: string) {
    const ok = await confirm({ title: `Hapus ${adminName}?`, message: `Dari ${fhName}.`, confirmLabel: 'Hapus', destructive: true });
    if (ok) onChange(items.map((f) => (f.name === fhName ? { ...f, admins: f.admins.filter((a) => a.name !== adminName) } : f)));
  }

  return (
    <Sheet open={open} onClose={onClose}>
      <EditorHeader title="First Hand" hint="Setiap First Hand bisa punya beberapa admin, masing-masing dengan nomornya sendiri." />
      {items.map((fh) => {
        const d = draftFor(fh.name);
        return (
          <EditorCard key={fh.name}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: colors.label }}>{fh.name}</div>
              <RemoveButton label={`Hapus ${fh.name}`} onClick={() => removeFh(fh.name)} />
            </div>
            <div style={{ background: colors.field, borderRadius: 10, marginTop: 10, overflow: 'hidden' }}>
              {fh.admins.length === 0 && (
                <div style={{ padding: '10px 12px', fontSize: 13.5, color: colors.subLabel }}>Belum ada admin.</div>
              )}
              {fh.admins.map((a, i) => (
                <div
                  key={a.name}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 10px 9px 12px',
                    borderBottom: i < fh.admins.length - 1 ? `1px solid ${colors.sep}` : 'none',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14.5, fontWeight: 500, color: colors.label }}>{a.name}</div>
                    <div style={{ fontSize: 12.5, color: colors.subLabel, marginTop: 1 }}>{a.contact || 'Tanpa nomor'}</div>
                  </div>
                  <RemoveButton label={`Hapus ${a.name}`} onClick={() => removeAdmin(fh.name, a.name)} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <input
                aria-label={`Nama admin baru untuk ${fh.name}`}
                value={d.name}
                onChange={(e) => setDrafts({ ...drafts, [fh.name]: { ...d, name: e.target.value } })}
                placeholder="Nama admin"
                style={fieldStyle}
              />
              <input
                aria-label={`Nomor admin baru untuk ${fh.name}`}
                value={d.contact}
                inputMode="tel"
                onChange={(e) => setDrafts({ ...drafts, [fh.name]: { ...d, contact: e.target.value } })}
                onKeyDown={(e) => e.key === 'Enter' && addAdmin(fh.name)}
                placeholder="Nomor WA"
                style={fieldStyle}
              />
              <AddButton onClick={() => addAdmin(fh.name)} disabled={!d.name.trim()} />
            </div>
          </EditorCard>
        );
      })}
      <div style={{ fontSize: 13, fontWeight: 600, color: colors.subLabel, margin: '16px 2px 8px 2px' }}>First Hand baru</div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          aria-label="Nama First Hand baru"
          value={newFh}
          onChange={(e) => setNewFh(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addFh()}
          placeholder="Nama First Hand"
          style={fieldStyle}
        />
        <AddButton onClick={addFh} disabled={!newFh.trim()} />
      </div>
    </Sheet>
  );
};

export default FirstHandEditorSheet;
