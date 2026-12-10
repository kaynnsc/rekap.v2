import React, { useRef, useState } from 'react';
import { AppSettings, Order } from '../types';
import { colors } from '../styleTokens';
import { exportOrdersToXlsx, parseImportFile } from '../importExport';
import { Group, SectionLabel } from './shared';
import TopBar from './TopBar';
import ListEditorSheet from './ListEditorSheet';
import FirstHandEditorSheet from './FirstHandEditorSheet';
import DurationEditorSheet from './DurationEditorSheet';
import PlanEditorSheet from './PlanEditorSheet';
import { useConfirm } from './ConfirmDialog';
import { ThemeMode, useTheme } from '../theme';

const THEME_OPTIONS: { key: ThemeMode; label: string }[] = [
  { key: 'system', label: 'Otomatis' },
  { key: 'light', label: 'Terang' },
  { key: 'dark', label: 'Gelap' },
];
import PasswordSheet from './PasswordSheet';

type SheetKey = 'kode' | 'aplikasi' | 'plan' | 'durasi' | 'firsthand' | 'password' | null;

interface SettingsScreenProps {
  orders: Order[];
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onSetAdminPassword: (pw: string) => Promise<void>;
  onImportOrders: (newOrders: Order[], newSettings: AppSettings) => void;
  onToast: (msg: string) => void;
  account?: { email: string } | null;
  onSignOut?: () => void;
  onChangeOwnPw?: (current: string, next: string) => Promise<void>;
}

const SettingsRow: React.FC<{ icon: React.ReactNode; iconBg: string; label: string; onClick: () => void; last?: boolean }> = ({
  icon,
  iconBg,
  label,
  onClick,
  last,
}) => (
  <div
    onClick={onClick}
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '12px 14px',
      borderBottom: last ? 'none' : `1px solid ${colors.sep}`,
      cursor: 'pointer',
    }}
  >
    <div
      style={{
        width: 28,
        height: 28,
        borderRadius: 7,
        background: iconBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        flexShrink: 0,
      }}
    >
      {icon}
    </div>
    <span style={{ flex: 1, fontSize: 15, fontWeight: 500, color: colors.label }}>{label}</span>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C7C7CC" strokeWidth="2">
      <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  orders,
  settings,
  onUpdateSettings,
  onSetAdminPassword,
  onImportOrders,
  onToast,
  account,
  onSignOut,
  onChangeOwnPw,
}) => {
  const [openSheet, setOpenSheet] = useState<SheetKey>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [exporting, setExporting] = useState(false);
  const confirm = useConfirm();
  const theme = useTheme();

  async function handleExport() {
    setExporting(true);
    try {
      await exportOrdersToXlsx(orders);
      onToast(`Exported ${orders.length} order(s)`);
    } catch {
      onToast('Export gagal. Coba lagi.');
    } finally {
      setExporting(false);
    }
  }

  async function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const result = await parseImportFile(file, settings);
      if (result.addedCount === 0) {
        onToast('Tidak ada baris valid ditemukan.');
        return;
      }
      const ok = await confirm({
        title: `Impor ${result.addedCount} order?`,
        message: `Dari ${file.name}. Order akan ditambahkan ke daftar yang sudah ada.`,
        confirmLabel: 'Impor',
      });
      if (!ok) return;
      onImportOrders(result.orders, result.settings);
      onToast(`${result.addedCount} order diimpor`);
    } catch {
      onToast('Gagal membaca file. Pastikan format .xlsx atau .csv.');
    }
  }

  return (
    <div>
      <TopBar title="Settings" />
      <div style={{ padding: '0 18px 100px 18px' }}>
        <SectionLabel>Dropdown lists</SectionLabel>
        <Group>
          <SettingsRow
            icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M20 10V7a2 2 0 0 0-2-2h-5l-9 9 7 7 9-9z" strokeLinecap="round" strokeLinejoin="round" /><circle cx="9.5" cy="9.5" r="1" fill="#fff" stroke="none" /></svg>}
            iconBg={colors.blue}
            label="Kode"
            onClick={() => setOpenSheet('kode')}
          />
          <SettingsRow
            icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>}
            iconBg={colors.purple}
            label="Aplikasi"
            onClick={() => setOpenSheet('aplikasi')}
          />
          <SettingsRow
            icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M9 11l3 3L22 4" strokeLinecap="round" strokeLinejoin="round" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" strokeLinecap="round" strokeLinejoin="round" /></svg>}
            iconBg={colors.blue}
            label="Plan"
            onClick={() => setOpenSheet('plan')}
          />
          <SettingsRow
            icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" strokeLinecap="round" /></svg>}
            iconBg={colors.orange}
            label="Durasi"
            onClick={() => setOpenSheet('durasi')}
          />
          <SettingsRow
            icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M3 7h12l3 4h3v6h-3M3 7v10h12" strokeLinecap="round" strokeLinejoin="round" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></svg>}
            iconBg={colors.green}
            label="First Hand"
            onClick={() => setOpenSheet('firsthand')}
            last
          />
        </Group>

        <SectionLabel>Tampilan</SectionLabel>
        <Group>
          <div style={{ padding: 10 }}>
            <div role="radiogroup" aria-label="Tampilan" style={{ display: 'flex', background: colors.fill, borderRadius: 11, padding: 3, gap: 3 }}>
              {THEME_OPTIONS.map((o) => {
                const sel = theme.mode === o.key;
                return (
                  <button
                    key={o.key}
                    role="radio"
                    aria-checked={sel}
                    onClick={() => theme.setMode(o.key)}
                    style={{
                      flex: 1,
                      border: 'none',
                      borderRadius: 9,
                      padding: '8px 4px',
                      fontSize: 13.5,
                      fontWeight: sel ? 600 : 500,
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                      color: colors.label,
                      background: sel ? colors.segActive : 'transparent',
                      boxShadow: sel ? '0 1px 4px rgba(0,0,0,0.14)' : 'none',
                    }}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
            <div style={{ fontSize: 12.5, color: colors.subLabel, margin: '8px 4px 2px 4px' }}>
              Otomatis mengikuti pengaturan HP.
            </div>
          </div>
        </Group>

        <SectionLabel>Account</SectionLabel>
        <Group>
          <SettingsRow
            icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" strokeLinecap="round" /></svg>}
            iconBg="#8E8E93"
            label={account ? 'Ganti password akun' : 'Change admin password'}
            onClick={() => setOpenSheet('password')}
          />
          <SettingsRow
            icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M12 3v12m0 0l-4-4m4 4l4-4" strokeLinecap="round" strokeLinejoin="round" /><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" /></svg>}
            iconBg="#8E8E93"
            label={exporting ? 'Exporting…' : 'Export to Excel'}
            onClick={handleExport}
          />
          <SettingsRow
            icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M12 21V9m0 0l-4 4m4-4l4 4" strokeLinecap="round" strokeLinejoin="round" /><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" /></svg>}
            iconBg="#8E8E93"
            label="Import orders"
            onClick={() => fileInputRef.current?.click()}
            last={!account}
          />
          {account && (
            <SettingsRow
              icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              iconBg={colors.red}
              label="Keluar"
              onClick={() => onSignOut?.()}
              last
            />
          )}
        </Group>
        {account && (
          <div style={{ fontSize: 12.5, color: colors.subLabel, margin: '8px 4px 0 4px' }}>Masuk sebagai {account.email}</div>
        )}
        <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" style={{ display: 'none' }} onChange={handleFileSelected} />
      </div>

      <ListEditorSheet
        open={openSheet === 'kode'}
        title="Kode"
        items={settings.kode}
        onChange={(items) => onUpdateSettings({ ...settings, kode: items })}
        onClose={() => setOpenSheet(null)}
      />
      <ListEditorSheet
        open={openSheet === 'aplikasi'}
        title="Aplikasi"
        items={settings.aplikasi}
        onChange={(items) => onUpdateSettings({ ...settings, aplikasi: items })}
        onClose={() => setOpenSheet(null)}
      />
      <PlanEditorSheet
        open={openSheet === 'plan'}
        plans={settings.plan}
        apps={settings.aplikasi}
        onChange={(plans) => onUpdateSettings({ ...settings, plan: plans })}
        onClose={() => setOpenSheet(null)}
      />
      <DurationEditorSheet
        open={openSheet === 'durasi'}
        durations={settings.durasi}
        onChange={(list) => onUpdateSettings({ ...settings, durasi: list })}
        onClose={() => setOpenSheet(null)}
      />
      <FirstHandEditorSheet
        open={openSheet === 'firsthand'}
        items={settings.firsthand}
        onChange={(items) => onUpdateSettings({ ...settings, firsthand: items })}
        onClose={() => setOpenSheet(null)}
      />
      <PasswordSheet
        open={openSheet === 'password'}
        onClose={() => setOpenSheet(null)}
        requireCurrent={!!account}
        onSave={(next, current) => (account && onChangeOwnPw ? onChangeOwnPw(current, next) : onSetAdminPassword(next))}
      />
    </div>
  );
};

export default SettingsScreen;
