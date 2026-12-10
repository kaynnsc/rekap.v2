import * as XLSX from 'xlsx';
import { AppSettings, Order } from './types';
import { formatDate, hasWarranty } from './utils';

const COLUMNS = [
  'Tanggal Order',
  'Nama Customer',
  'Kode',
  'Keterangan',
  'Aplikasi',
  'Plan',
  'Durasi',
  'Data Akun',
  'Password',
  'First Hand',
  'Contact FH',
  'Harga Jual',
  'Harga Beli',
  'Keuntungan',
  'Catatan',
  'Garansi',
] as const;

export async function exportOrdersToXlsx(orders: Order[]): Promise<void> {
  const rows = orders.map((o) => ({
    'Tanggal Order': formatDate(new Date(o.tanggal)),
    'Nama Customer': o.customer,
    Kode: o.kode,
    Keterangan: o.keterangan,
    Aplikasi: o.aplikasi,
    Plan: o.planSub ? `${o.plan} - ${o.planSub}` : o.plan,
    Durasi: o.durasi,
    'Data Akun': o.akun,
    Password: o.akunPassword,
    'First Hand': o.fhAdmin ? `${o.firsthand} - ${o.fhAdmin}` : o.firsthand,
    'Contact FH': o.contactFh,
    'Harga Jual': o.hargaJual,
    'Harga Beli': o.hargaBeli,
    Keuntungan: o.hargaJual - o.hargaBeli,
    Catatan: o.catatan,
    Garansi: hasWarranty(o) ? 'Aktif' : 'Tidak',
  }));
  const worksheet = XLSX.utils.json_to_sheet(rows, { header: COLUMNS as unknown as string[] });
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Orders');
  const arrayBuffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
  const blob = new Blob([arrayBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const filename = `rekap-orders-${new Date().toISOString().slice(0, 10)}.xlsx`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface ImportResult {
  orders: Order[];
  settings: AppSettings;
  addedCount: number;
}

function genImportId(): string {
  return 'o_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function parseIndoDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'number') {
    // Excel serial date
    const date = XLSX.SSF.parse_date_code(value);
    if (date) return new Date(date.y, date.m - 1, date.d).toISOString();
  }
  if (typeof value === 'string' && value.trim()) {
    const parsed = new Date(value);
    if (!isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return new Date().toISOString();
}

function toNumber(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const cleaned = value.replace(/[^0-9.-]/g, '');
    const n = parseFloat(cleaned);
    return isNaN(n) ? 0 : n;
  }
  return 0;
}

export async function parseImportFile(file: File, currentSettings: AppSettings): Promise<ImportResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: false });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });

  const settings: AppSettings = {
    kode: [...currentSettings.kode],
    aplikasi: [...currentSettings.aplikasi],
    plan: currentSettings.plan.map((p) => ({ ...p, subs: [...p.subs] })),
    durasi: currentSettings.durasi.map((d) => ({ ...d })),
    firsthand: currentSettings.firsthand.map((f) => ({ name: f.name, admins: f.admins.map((a) => ({ ...a })) })),
    adminPassword: currentSettings.adminPassword,
  };

  function growList(list: string[], value: string) {
    if (value && !list.includes(value)) list.push(value);
  }

  const orders: Order[] = rows
    .map((row) => {
      const customer = String(row['Nama Customer'] ?? row['Customer'] ?? '').trim();
      if (!customer) return null;
      const kode = String(row['Kode'] ?? '').trim();
      const aplikasi = String(row['Aplikasi'] ?? '').trim();
      // "Premium - Sharing" -> plan Premium, sub Sharing; same for "FH A - Admin B".
      const [planPart, ...planRest] = String(row['Plan'] ?? '').split(' - ');
      const planName = (planPart || '').trim();
      const planSub = planRest.join(' - ').trim();
      const [fhPart, ...fhRest] = String(row['First Hand'] ?? '').split(' - ');
      const fhName = (fhPart || '').trim();
      const adminName = fhRest.join(' - ').trim();
      const contactFh = String(row['Contact FH'] ?? '').trim();
      const durasiLabel = String(row['Durasi'] ?? '').trim() || '1 Bulan';

      growList(settings.kode, kode);
      growList(settings.aplikasi, aplikasi);
      if (planName) {
        let p =
          settings.plan.find((x) => x.name === planName && (x.app || '') === aplikasi) ||
          settings.plan.find((x) => x.name === planName && !x.app);
        if (!p) {
          p = aplikasi ? { name: planName, subs: [], app: aplikasi } : { name: planName, subs: [] };
          settings.plan.push(p);
        }
        if (planSub && !p.subs.includes(planSub)) p.subs.push(planSub);
      }
      if (fhName) {
        let f = settings.firsthand.find((x) => x.name === fhName);
        if (!f) {
          f = { name: fhName, admins: [] };
          settings.firsthand.push(f);
        }
        const aName = adminName || (contactFh ? 'Admin' : '');
        if (aName && !f.admins.some((a) => a.name === aName)) f.admins.push({ name: aName, contact: contactFh });
      }
      const knownDur = settings.durasi.find((d) => d.name.toLowerCase() === durasiLabel.toLowerCase());
      const dayMatch = /^(\d+)\s*(hari|day)/i.exec(durasiLabel);
      const durasiDays: number | null | undefined = knownDur
        ? knownDur.days
        : dayMatch
          ? Number(dayMatch[1])
          : /lifetime/i.test(durasiLabel)
            ? null
            : undefined;

      const hargaJual = toNumber(row['Harga Jual']);
      const hargaBeli = toNumber(row['Harga Beli']);

      const order: Order = {
        id: genImportId(),
        customer,
        kode,
        keterangan: String(row['Keterangan'] ?? '').trim(),
        aplikasi,
        plan: planName,
        planSub,
        durasi: durasiLabel,
        durasiDays,
        tanggal: parseIndoDate(row['Tanggal Order']),
        hargaJual,
        hargaBeli,
        warranty: !/^(tidak|tidak aktif|no|false|0|-)$/i.test(String(row['Garansi'] ?? '').trim()),
        akun: String(row['Data Akun'] ?? '').trim(),
        akunPassword: String(row['Password'] ?? '').trim(),
        firsthand: fhName,
        fhAdmin: adminName || (contactFh ? 'Admin' : ''),
        contactFh,
        catatan: String(row['Catatan'] ?? '').trim(),
      };
      return order;
    })
    .filter((o): o is Order => o !== null);

  return { orders, settings, addedCount: orders.length };
}
