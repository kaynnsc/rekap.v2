import React, { useEffect, useMemo, useState } from 'react';
import { AppSettings, Order, OrderStatus } from '../types';
import { formatRupiah, getOrderStatus, hasWarranty } from '../utils';
import { colors } from '../styleTokens';
import { EMPTY_EXTRA_FILTER, ExtraFilter, countExtraFilters } from '../filterTypes';
import TopBar from './TopBar';
import OrderRow from './OrderRow';
import FilterSheet from './FilterSheet';
import PickerSheet from './PickerSheet';
import { SORT_OPTIONS, SortKey, sortLabel, sortOrders } from '../sortOrders';
import { getCachedSort, loadSortPref, saveSortPref } from '../prefs';

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={colors.subLabel} strokeWidth="2">
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4.3-4.3" strokeLinecap="round" />
  </svg>
);
const SlidersIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke={colors.label} strokeWidth="2">
    <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
    <circle cx="9" cy="6" r="2" fill={colors.bg} />
    <circle cx="15" cy="12" r="2" fill={colors.bg} />
    <circle cx="7" cy="18" r="2" fill={colors.bg} />
  </svg>
);
const PlusIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={colors.blue} strokeWidth="2">
    <path d="M12 5v14M5 12h14" strokeLinecap="round" />
  </svg>
);

interface OrdersScreenProps {
  orders: Order[];
  settings: AppSettings;
  statusFilter: OrderStatus;
  onStatusFilterChange: (s: OrderStatus) => void;
  onOpenOrder: (id: string) => void;
  onDeleteOrder: (id: string) => void;
  onAddOrder: () => void;
}

const SEGMENTS: { key: OrderStatus; label: string }[] = [
  { key: 'active', label: 'Active' },
  { key: 'soon', label: 'Soon' },
  { key: 'expired', label: 'Expired' },
];

export const OrdersScreen: React.FC<OrdersScreenProps> = ({
  orders,
  settings,
  statusFilter,
  onStatusFilterChange,
  onOpenOrder,
  onDeleteOrder,
  onAddOrder,
}) => {
  const [query, setQuery] = useState('');
  const [extraFilter, setExtraFilter] = useState<ExtraFilter>(EMPTY_EXTRA_FILTER);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>(getCachedSort());
  const [sortOpen, setSortOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadSortPref().then((k) => {
      if (!cancelled) setSortKey(k);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function chooseSort(k: SortKey) {
    setSortKey(k);
    saveSortPref(k);
  }

  const filtered = useMemo(() => {
    const today = new Date();
    const matched = orders
      .filter((o) => {
        const status = getOrderStatus(o, today);
        if (status !== statusFilter) return false;
        if (query) {
          const q = query.toLowerCase();
          const haystack = [o.customer, o.kode, o.akun, o.plan, o.planSub, o.firsthand, o.fhAdmin]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        if (extraFilter.kode && o.kode !== extraFilter.kode) return false;
        if (extraFilter.plan && o.plan !== extraFilter.plan) return false;
        if (extraFilter.planSub && o.planSub !== extraFilter.planSub) return false;
        if (extraFilter.firsthand && o.firsthand !== extraFilter.firsthand) return false;
        if (extraFilter.fhAdmin && o.fhAdmin !== extraFilter.fhAdmin) return false;
        if (extraFilter.warranty !== null && hasWarranty(o) !== extraFilter.warranty) return false;
        return true;
      });
    return sortOrders(matched, sortKey);
  }, [orders, statusFilter, query, extraFilter, sortKey]);

  const filterCount = countExtraFilters(extraFilter);

  function clearExtra(key: keyof ExtraFilter) {
    const next: ExtraFilter = { ...extraFilter, [key]: null };
    if (key === 'plan') next.planSub = null;
    if (key === 'firsthand') next.fhAdmin = null;
    setExtraFilter(next);
  }

  const chipEntries: { key: keyof ExtraFilter; text: string }[] = [];
  if (extraFilter.kode) chipEntries.push({ key: 'kode', text: `Kode: ${extraFilter.kode}` });
  if (extraFilter.plan) chipEntries.push({ key: 'plan', text: `Plan: ${extraFilter.plan}` });
  if (extraFilter.planSub) chipEntries.push({ key: 'planSub', text: `Sub: ${extraFilter.planSub}` });
  if (extraFilter.firsthand) chipEntries.push({ key: 'firsthand', text: `FH: ${extraFilter.firsthand}` });
  if (extraFilter.fhAdmin) chipEntries.push({ key: 'fhAdmin', text: `Admin: ${extraFilter.fhAdmin}` });
  if (extraFilter.warranty !== null) chipEntries.push({ key: 'warranty', text: extraFilter.warranty ? 'Garansi aktif' : 'Tanpa garansi' });

  return (
    <div>
      <TopBar
        title="Orders"
        rightSlot={
          <>
            <div onClick={() => setFilterOpen(true)} style={{ position: 'relative', cursor: 'pointer', display: 'flex' }}>
              <SlidersIcon />
              {filterCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: -6,
                    right: -8,
                    background: colors.red,
                    color: '#fff',
                    fontSize: 10,
                    fontWeight: 700,
                    borderRadius: 10,
                    minWidth: 15,
                    height: 15,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 3px',
                  }}
                >
                  {filterCount}
                </span>
              )}
            </div>
            <div onClick={onAddOrder} style={{ cursor: 'pointer', display: 'flex' }}>
              <PlusIcon />
            </div>
          </>
        }
      >
        <div
          className="rk-glass"
          style={{ position: 'relative', display: 'flex', background: 'rgba(118,118,128,0.12)', borderRadius: 12, padding: 3, marginTop: 10 }}
        >
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 3,
              bottom: 3,
              left: `calc(3px + ${Math.max(0, SEGMENTS.findIndex((s) => s.key === statusFilter))} * (100% - 6px) / ${SEGMENTS.length})`,
              width: `calc((100% - 6px) / ${SEGMENTS.length})`,
              background: 'rgba(255, 255, 255, 0.92)',
              borderRadius: 9,
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,1), 0 2px 8px rgba(30,45,90,0.14)',
              transition: 'left 0.32s cubic-bezier(0.32, 0.72, 0, 1)',
            }}
          />
          {SEGMENTS.map((seg) => (
            <button
              key={seg.key}
              aria-pressed={statusFilter === seg.key}
              onClick={() => onStatusFilterChange(seg.key)}
              style={{
                position: 'relative',
                zIndex: 1,
                flex: 1,
                border: 'none',
                background: 'transparent',
                padding: '7px 4px',
                fontSize: 13,
                fontWeight: statusFilter === seg.key ? 600 : 500,
                fontFamily: 'inherit',
                color: colors.label,
                borderRadius: 9,
                cursor: 'pointer',
              }}
            >
              {seg.label}
            </button>
          ))}
        </div>
      </TopBar>

      <div style={{ padding: '0 18px 100px 18px' }}>
        <div
          className="rk-glass"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'rgba(118,118,128,0.12)',
            borderRadius: 14,
            padding: '8px 10px',
            margin: '10px 0 14px 0',
          }}
        >
          <SearchIcon />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari customer, kode, akun, admin"
            style={{
              border: 'none',
              background: 'transparent',
              outline: 'none',
              fontSize: 15,
              width: '100%',
              color: colors.label,
            }}
          />
        </div>

        {chipEntries.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
            {chipEntries.map((c) => (
              <span
                key={c.key}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  background: 'rgba(10,114,232,0.1)',
                  color: colors.blue,
                  borderRadius: 20,
                  padding: '5px 10px 5px 12px',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {c.text}
                <span
                  onClick={() => clearExtra(c.key)}
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    background: colors.blue,
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 10,
                    cursor: 'pointer',
                  }}
                >
                  ×
                </span>
              </span>
            ))}
          </div>
        )}

        {filtered.length > 0 && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              fontSize: 13,
              color: colors.subLabel,
              margin: '0 4px 8px 4px',
            }}
          >
            <span style={{ minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {filtered.length} order · Untung{' '}
              <span style={{ color: colors.green, fontWeight: 600 }}>
                {formatRupiah(filtered.reduce((s, o) => s + (o.hargaJual - o.hargaBeli), 0))}
              </span>
            </span>
            <button
              onClick={() => setSortOpen(true)}
              aria-label={`Urutkan: ${sortLabel(sortKey)}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                background: 'none',
                border: 'none',
                padding: '4px 0',
                color: colors.blue,
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={colors.blue} strokeWidth="2.2">
                <path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {sortLabel(sortKey)}
            </button>
          </div>
        )}

        <div className="rk-glass" style={{ background: colors.card, borderRadius: 18, overflow: 'hidden' }}>
          {filtered.length === 0 ? (
            <div style={{ padding: '30px 10px', textAlign: 'center', color: colors.subLabel, fontSize: 14 }}>
              Tidak ada order
            </div>
          ) : (
            filtered.map((o) => (
              <OrderRow
                key={o.id}
                order={o}
                status={getOrderStatus(o)}
                onOpen={() => onOpenOrder(o.id)}
                onDelete={() => onDeleteOrder(o.id)}
              />
            ))
          )}
        </div>
      </div>

      <FilterSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        settings={settings}
        value={extraFilter}
        onChange={setExtraFilter}
      />
      <PickerSheet
        open={sortOpen}
        title="Urutkan"
        options={SORT_OPTIONS.map((o) => ({ value: o.label, sub: o.hint }))}
        selected={sortLabel(sortKey)}
        onSelect={(label) => {
          const found = SORT_OPTIONS.find((o) => o.label === label);
          if (found) chooseSort(found.key);
        }}
        onClose={() => setSortOpen(false)}
      />
    </div>
  );
};

export default OrdersScreen;
