import React, { useRef, useState } from 'react';
import { AppSettings, Order } from '../types';
import { durationDaysFor, formatRupiah, genId, plansForApp } from '../utils';
import { colors } from '../styleTokens';
import { Group, SectionLabel, Switch } from './shared';
import TopBar from './TopBar';
import PickerSheet from './PickerSheet';
import DurationPickerSheet from './DurationPickerSheet';
import { useConfirm } from './ConfirmDialog';
import { fieldRowStyle, fromDateInput, inputStyle, saveButtonStyle, toDateInput } from './orderFormStyles';

interface AddOrderScreenProps {
  settings: AppSettings;
  initialOrder?: Order | null;
  onCancel: () => void;
  onSave: (order: Order) => void;
}

type PickerField = 'kode' | 'aplikasi' | 'plan' | 'planSub' | 'durasi' | 'firsthand' | 'fhAdmin' | null;

export const AddOrderScreen: React.FC<AddOrderScreenProps> = ({ settings, initialOrder, onCancel, onSave }) => {
  const init = initialOrder || null;
  const isEdit = !!init;
  const [customer, setCustomer] = useState(init?.customer ?? '');
  const [keterangan, setKeterangan] = useState(init?.keterangan ?? '');
  const [kode, setKode] = useState(init?.kode ?? (settings.kode[0] || 'Netflix'));
  const [aplikasi, setAplikasi] = useState(init?.aplikasi ?? (settings.aplikasi[0] || ''));
  const startPlans = plansForApp(settings.plan, init?.aplikasi ?? (settings.aplikasi[0] || ''));
  const [plan, setPlan] = useState(init?.plan ?? (startPlans[0]?.name || ''));
  const [planSub, setPlanSub] = useState(init?.planSub ?? (startPlans[0]?.subs[0] || ''));
  const [warranty, setWarranty] = useState(init ? init.warranty !== false : true);
  const firstDur = settings.durasi[0];
  const [durasi, setDurasi] = useState(init?.durasi ?? (firstDur?.name || '1 Bulan'));
  const [durasiDays, setDurasiDays] = useState<number | null>(
    init ? durationDaysFor(init) ?? null : firstDur ? firstDur.days : 30,
  );
  const [tanggal, setTanggal] = useState(toDateInput(init?.tanggal ?? new Date().toISOString()));
  const [akun, setAkun] = useState(init?.akun ?? '');
  const [secret, setSecret] = useState(init?.akunPassword ?? '');
  const [firsthand, setFirsthand] = useState(init?.firsthand ?? (settings.firsthand[0]?.name || ''));
  const [fhAdmin, setFhAdmin] = useState(init?.fhAdmin ?? (settings.firsthand[0]?.admins[0]?.name || ''));
  const [hargaJual, setHargaJual] = useState(init ? String(init.hargaJual) : '');
  const [hargaBeli, setHargaBeli] = useState(init ? String(init.hargaBeli) : '');
  const [catatan, setCatatan] = useState(init?.catatan ?? '');
  const [picker, setPicker] = useState<PickerField>(null);
  const [error, setError] = useState('');

  const gain = (Number(hargaJual) || 0) - (Number(hargaBeli) || 0);
  const confirm = useConfirm();
  const appPlans = plansForApp(settings.plan, aplikasi);
  const currentPlan = appPlans.find((p) => p.name === plan);
  const currentFh = settings.firsthand.find((f) => f.name === firsthand);
  const currentAdmin = currentFh?.admins.find((a) => a.name === fhAdmin);

  // Snapshot of every field, to tell whether Cancel would throw away changes.
  const snap = JSON.stringify([customer, keterangan, kode, aplikasi, plan, planSub, durasi, durasiDays, tanggal, akun, secret, firsthand, fhAdmin, hargaJual, hargaBeli, catatan, warranty]);
  const initialSnap = useRef<string | null>(null);
  if (initialSnap.current === null) initialSnap.current = snap;

  async function handleCancel() {
    if (snap !== initialSnap.current) {
      const ok = await confirm({
        title: 'Buang perubahan?',
        message: 'Isian yang belum disimpan akan hilang.',
        confirmLabel: 'Buang',
        cancelLabel: 'Lanjut isi',
        destructive: true,
      });
      if (!ok) return;
    }
    onCancel();
  }

  function selectPlan(name: string) {
    setPlan(name);
    setPlanSub(appPlans.find((p) => p.name === name)?.subs[0] || '');
  }

  // Each Aplikasi has its own plans; switching keeps the plan only if the new Aplikasi offers it.
  function selectAplikasi(name: string) {
    setAplikasi(name);
    const list = plansForApp(settings.plan, name);
    const same = list.find((p) => p.name === plan);
    if (!same) {
      setPlan(list[0]?.name || '');
      setPlanSub(list[0]?.subs[0] || '');
    } else if (!same.subs.includes(planSub)) {
      setPlanSub(same.subs[0] || '');
    }
  }

  function selectFh(name: string) {
    setFirsthand(name);
    setFhAdmin(settings.firsthand.find((f) => f.name === name)?.admins[0]?.name || '');
  }

  function handleSave() {
    if (!customer.trim()) {
      setError('Isi nama customer.');
      return;
    }
    const order: Order = {
      id: init?.id ?? genId(),
      customer: customer.trim(),
      kode,
      keterangan,
      aplikasi,
      plan,
      planSub,
      durasi,
      durasiDays,
      tanggal: fromDateInput(tanggal),
      hargaJual: Number(hargaJual) || 0,
      hargaBeli: Number(hargaBeli) || 0,
      warranty,
      akun: akun.trim(),
      akunPassword: secret,
      firsthand,
      fhAdmin,
      contactFh:
        currentAdmin?.contact ??
        (firsthand === init?.firsthand && fhAdmin === (init?.fhAdmin ?? '') ? init?.contactFh ?? '' : ''),
      catatan,
    };
    onSave(order);
  }

  return (
    <div>
      <TopBar
        title={isEdit ? 'Edit Order' : 'New Order'}
        leftSlot={
          <span onClick={handleCancel} style={{ color: colors.blue, fontSize: 17, cursor: 'pointer' }}>
            Cancel
          </span>
        }
        rightSlot={
          <span onClick={handleSave} style={{ color: colors.blue, fontSize: 17, fontWeight: 600, cursor: 'pointer' }}>
            Save
          </span>
        }
      />
      <div style={{ padding: '0 18px 100px 18px' }}>
        <SectionLabel>Order</SectionLabel>
        <Group>
          <div style={fieldRowStyle}>
            <span style={{ fontSize: 15, fontWeight: 500, color: colors.label }}>Nama Customer</span>
            <input value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Nama" style={inputStyle} />
          </div>
          <div style={fieldRowStyle}>
            <span style={{ fontSize: 15, fontWeight: 500, color: colors.label }}>Tanggal Order</span>
            <input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} style={inputStyle} />
          </div>
          <div style={{ ...fieldRowStyle, cursor: 'pointer' }} onClick={() => setPicker('kode')}>
            <span style={{ fontSize: 15, fontWeight: 500, color: colors.label }}>Kode</span>
            <span style={{ fontSize: 15, color: colors.subLabel }}>{kode} ›</span>
          </div>
          <div style={{ ...fieldRowStyle, cursor: 'pointer' }} onClick={() => setPicker('aplikasi')}>
            <span style={{ fontSize: 15, fontWeight: 500, color: colors.label }}>Aplikasi</span>
            <span style={{ fontSize: 15, color: colors.subLabel }}>{aplikasi || 'Pilih'} ›</span>
          </div>
          <div style={{ ...fieldRowStyle, cursor: 'pointer' }} onClick={() => setPicker('plan')}>
            <span style={{ fontSize: 15, fontWeight: 500, color: colors.label }}>Plan</span>
            <span style={{ fontSize: 15, color: colors.subLabel }}>{plan || 'Pilih'} ›</span>
          </div>
          {currentPlan && currentPlan.subs.length > 0 && (
            <div style={{ ...fieldRowStyle, cursor: 'pointer' }} onClick={() => setPicker('planSub')}>
              <span style={{ fontSize: 15, fontWeight: 500, color: colors.label, paddingLeft: 14 }}>Sub Plan</span>
              <span style={{ fontSize: 15, color: colors.subLabel }}>{planSub || 'Pilih'} ›</span>
            </div>
          )}
          <div style={{ ...fieldRowStyle, cursor: 'pointer' }} onClick={() => setPicker('durasi')}>
            <span style={{ fontSize: 15, fontWeight: 500, color: colors.label }}>Durasi</span>
            <span style={{ fontSize: 15, color: colors.subLabel }}>
              {durasi} {durasiDays === null ? '· tanpa batas' : `· ${durasiDays} hari`} ›
            </span>
          </div>
          <div style={fieldRowStyle}>
            <span style={{ fontSize: 15, fontWeight: 500, color: colors.label }}>Garansi</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 14, color: colors.subLabel }}>{warranty ? 'Aktif' : 'Tidak aktif'}</span>
              <Switch on={warranty} label="Garansi aktif" onClick={() => setWarranty((v) => !v)} />
            </div>
          </div>
          <div style={{ ...fieldRowStyle, borderBottom: 'none' }}>
            <span style={{ fontSize: 15, fontWeight: 500, color: colors.label }}>Keterangan</span>
            <input value={keterangan} onChange={(e) => setKeterangan(e.target.value)} placeholder="Opsional" style={inputStyle} />
          </div>
        </Group>

        <SectionLabel>Akun</SectionLabel>
        <Group>
          <div style={fieldRowStyle}>
            <span style={{ fontSize: 15, fontWeight: 500, color: colors.label }}>Data Akun</span>
            <input value={akun} onChange={(e) => setAkun(e.target.value)} placeholder="email@mail.com" style={inputStyle} />
          </div>
          <div style={fieldRowStyle}>
            <span style={{ fontSize: 15, fontWeight: 500, color: colors.label }}>Password</span>
            <input value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="Password akun" style={inputStyle} />
          </div>
          <div
            style={{ ...fieldRowStyle, borderBottom: currentFh && currentFh.admins.length > 0 ? fieldRowStyle.borderBottom : 'none', cursor: 'pointer' }}
            onClick={() => setPicker('firsthand')}
          >
            <span style={{ fontSize: 15, fontWeight: 500, color: colors.label }}>First Hand</span>
            <span style={{ fontSize: 15, color: colors.subLabel }}>{firsthand || 'Pilih'} ›</span>
          </div>
          {currentFh && currentFh.admins.length > 0 && (
            <div style={{ ...fieldRowStyle, borderBottom: 'none', cursor: 'pointer' }} onClick={() => setPicker('fhAdmin')}>
              <span style={{ fontSize: 15, fontWeight: 500, color: colors.label, paddingLeft: 14 }}>Admin</span>
              <span style={{ fontSize: 15, color: colors.subLabel, textAlign: 'right' }}>
                {fhAdmin || 'Pilih'}
                {currentAdmin?.contact ? ` · ${currentAdmin.contact}` : ''} ›
              </span>
            </div>
          )}
        </Group>

        <SectionLabel>Pricing</SectionLabel>
        <Group>
          <div style={fieldRowStyle}>
            <span style={{ fontSize: 15, fontWeight: 500, color: colors.label }}>Harga Jual</span>
            <input
              type="number"
              value={hargaJual}
              onChange={(e) => setHargaJual(e.target.value)}
              placeholder="0"
              style={inputStyle}
            />
          </div>
          <div style={fieldRowStyle}>
            <span style={{ fontSize: 15, fontWeight: 500, color: colors.label }}>Harga Beli</span>
            <input
              type="number"
              value={hargaBeli}
              onChange={(e) => setHargaBeli(e.target.value)}
              placeholder="0"
              style={inputStyle}
            />
          </div>
          <div style={{ ...fieldRowStyle, borderBottom: 'none' }}>
            <span style={{ fontSize: 15, fontWeight: 500, color: colors.label }}>Keuntungan</span>
            <span style={{ fontSize: 15, fontWeight: 600, color: colors.green }}>{formatRupiah(gain)}</span>
          </div>
        </Group>

        <SectionLabel>Catatan</SectionLabel>
        <Group>
          <div style={{ ...fieldRowStyle, borderBottom: 'none' }}>
            <span style={{ fontSize: 15, fontWeight: 500, color: colors.label }}>Catatan</span>
            <input value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Opsional" style={inputStyle} />
          </div>
        </Group>

        {error && <p style={{ color: colors.red, fontSize: 13, marginTop: 10 }}>{error}</p>}

        <button onClick={handleSave} style={saveButtonStyle}>
          {isEdit ? 'Save Changes' : 'Save Order'}
        </button>
      </div>

      <PickerSheet
        open={picker === 'kode'}
        title="Select Kode"
        options={settings.kode.map((v) => ({ value: v }))}
        selected={kode}
        onSelect={setKode}
        onClose={() => setPicker(null)}
      />
      <PickerSheet
        open={picker === 'aplikasi'}
        title="Select Aplikasi"
        options={settings.aplikasi.map((v) => ({ value: v }))}
        selected={aplikasi}
        onSelect={selectAplikasi}
        onClose={() => setPicker(null)}
      />
      <PickerSheet
        open={picker === 'plan'}
        title="Select Plan"
        options={appPlans.map((p) => ({ value: p.name, sub: p.subs.length ? p.subs.join(', ') : undefined }))}
        selected={plan}
        onSelect={selectPlan}
        onClose={() => setPicker(null)}
      />
      <PickerSheet
        open={picker === 'planSub'}
        title={`Sub Plan · ${plan}`}
        options={(currentPlan?.subs || []).map((s) => ({ value: s }))}
        selected={planSub}
        onSelect={setPlanSub}
        onClose={() => setPicker(null)}
      />
      <DurationPickerSheet
        open={picker === 'durasi'}
        options={settings.durasi}
        selected={durasi}
        onSelect={(name, days) => {
          setDurasi(name);
          setDurasiDays(days);
        }}
        onClose={() => setPicker(null)}
      />
      <PickerSheet
        open={picker === 'firsthand'}
        title="Select First Hand"
        options={settings.firsthand.map((f) => ({ value: f.name, sub: `${f.admins.length} admin` }))}
        selected={firsthand}
        onSelect={selectFh}
        onClose={() => setPicker(null)}
      />
      <PickerSheet
        open={picker === 'fhAdmin'}
        title={`Admin · ${firsthand}`}
        options={(currentFh?.admins || []).map((a) => ({ value: a.name, sub: a.contact || undefined }))}
        selected={fhAdmin}
        onSelect={setFhAdmin}
        onClose={() => setPicker(null)}
      />
    </div>
  );
};

export default AddOrderScreen;
