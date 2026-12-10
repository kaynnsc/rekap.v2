/* Build prompt:
 * Rekap — a private, iOS-styled admin tool for tracking subscription-resale
 * orders (Netflix, Spotify, ChatGPT, etc). Recreates the user's own "Nota —
 * Admin Rekap" project (kaynnsc/rekap on GitHub) as a real app.
 *
 * Art direction: light, native-iOS flavor — system font stack, a single
 * blue accent (#0A72E8), soft gray page background (#F2F2F7) with white
 * grouped-list cards, bottom tab bar (Dashboard / Orders / Add / Settings),
 * and bottom sheets for detail views, pickers, filters and notifications.
 * No gradients or decorative chrome; status conveyed via small colored
 * dots/pills (green=active, orange=soon, red=expired) with readable
 * contrast.
 *
 * First screen: Dashboard, top to bottom: Reminders (orders expiring
 * within 2 days or past expiry), the 3 most recent orders, then a
 * Ringkasan block with stat cards (order count, profit, expiring, expired —
 * tappable into a filtered Orders view) and a 6-month profit bar chart.
 *
 * Data model (matches the original export schema): each order has
 * Tanggal Order, Nama Customer, Kode (platform), Aplikasi (category),
 * Plan + Sub Plan (plans carry their own sub categories), Durasi (from the
 * user's own list in Settings, or a custom day count; the day count is
 * stored on the order; no day count = never expires), Data Akun, Password,
 * First Hand + Admin (each First Hand has admins with their own numbers;
 * the chosen admin's number is Contact FH), Harga Jual, Harga Beli,
 * Keuntungan (always computed), Catatan.
 *
 * Confirmations: an iOS-style alert asks before deleting an order, removing
 * any Settings item, importing a file, or discarding unsaved form changes.
 * After an order is deleted, an Undo bar stays for 5 seconds; Undo
 * restores the order (and re-saves it once the server delete finishes).
 *
 * Orders screen: segmented Active / Soon / Expired (Active selected by
 * default — no "All"), search by customer, an additional Filters sheet
 * (Kode / Plan / First Hand / Delivered-Pending, shown as removable chips
 * with a badge count), swipe-left-to-delete rows, tap a row to open a
 * detail sheet. The detail sheet uses iOS grouped style on gray: header
 * bar (Tutup / Edit), avatar + name + status pill, a warranty card with
 * days-left and a progress bar, a three-column price summary (Jual / Beli /
 * Untung + margin), grouped sections for Akun (copy buttons, masked
 * password with reveal), Order (with Delivered switch), First Hand
 * (tappable WhatsApp contact) and Catatan, then Edit Order / Hapus.
 *
 * Add / Edit Order: one form for both — prefilled when editing — with
 * Tanggal Order (date), Kode/Aplikasi/Plan/Durasi/First Hand pickers,
 * Data Akun, Password, prices with live Keuntungan, Catatan. Saving an
 * edit returns to that order's detail sheet.
 *
 * Settings: editable lists — Kode, Aplikasi, Plan (with sub categories),
 * Durasi (name + day count, user-defined), First Hand (with admins and
 * their numbers) — admin password change, and real Export to Excel (.xlsx,
 * original column order; sub plan / admin written as "A - B") / Import
 * (.xlsx/.csv, auto-grows the lists from new values) using xlsx.
 *
 * Notifications: a bell icon on the Dashboard opens a sheet listing
 * warranty-expiring/expired orders as alerts (unread = bold + dot),
 * tapping one opens that order's detail; a badge shows the unread count.
 *
 * Access: a simple shared admin password gate (convenience-level, not real
 * auth, consistent with the original project) — first run sets the
 * password, later runs require it. Data persists via shared Page Storage
 * so every admin sees the same orders and settings.
 */
import React, { useRef, useState } from 'react';
import UndoBar from './components/UndoBar';
import { AppSettings, Order, OrderStatus, TabKey } from './types';
import { saveOrder, deleteOrderById, saveSettings } from './storage';
import { colors, fontStack } from './styleTokens';
import { DENIED, useRekapData } from './hooks/useRekapData';
import type { User } from 'firebase/auth';
import { firebaseEnabled } from './firebase';
import { changeOwnPw, logOut } from './auth';
import AuthGate from './components/AuthGate';
import ThemeProvider from './theme';
import NotAllowedScreen from './components/NotAllowedScreen';
import ConfirmProvider, { useConfirm } from './components/ConfirmDialog';
import LoginGate from './components/LoginGate';
import BottomNav from './components/BottomNav';
import Dashboard from './components/Dashboard';
import OrdersScreen from './components/OrdersScreen';
import AddOrderScreen from './components/AddOrderScreen';
import SettingsScreen from './components/SettingsScreen';
import OrderDetailSheet from './components/OrderDetailSheet';
import NotificationsSheet, { buildNotifications } from './components/NotificationsSheet';
import StatusScreen from './components/StatusScreen';
import { Toast } from './components/shared';

const RekapApp: React.FC<{ user?: User | null }> = ({ user = null }) => {
  const { loading, loadError, settings, setSettings, orders, setOrders } = useRekapData();
  const confirm = useConfirm();
  // With Firebase, AuthGate has already signed the admin in. Without it, the local password screen is used.
  const [authed, setAuthed] = useState(firebaseEnabled);

  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const [statusFilter, setStatusFilter] = useState<OrderStatus>('active');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [readNotifIds, setReadNotifIds] = useState<Set<string>>(new Set());
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [undoOrder, setUndoOrder] = useState<Order | null>(null);
  const [undoKey, setUndoKey] = useState(0);
  const pendingDeletes = useRef<Record<string, Promise<void>>>({});

  function showToast(msg: string) {
    setToastMsg(msg);
  }

  async function handleSetAdminPassword(pw: string) {
    if (!settings) return;
    const next = { ...settings, adminPassword: pw };
    await saveSettings(next);
    setSettings(next);
    setAuthed(true);
  }

  function handleLogin(pw: string): boolean {
    if (settings && pw === settings.adminPassword) {
      setAuthed(true);
      return true;
    }
    return false;
  }

  async function handleSignOut() {
    const ok = await confirm({ title: 'Keluar dari Rekap?', message: user?.email || undefined, confirmLabel: 'Keluar' });
    if (ok) await logOut();
  }

  async function handleChangeOwnPw(current: string, next: string) {
    await changeOwnPw(current, next);
    showToast('Password diperbarui');
  }

  async function handleUpdateSettings(next: AppSettings) {
    setSettings(next);
    try {
      await saveSettings(next);
    } catch {
      showToast('Gagal menyimpan settings.');
    }
  }

  async function handleSaveOrder(order: Order) {
    setOrders((prev) => [order, ...prev]);
    setActiveTab('orders');
    setStatusFilter('active');
    showToast('Order disimpan');
    try {
      await saveOrder(order);
    } catch {
      showToast('Gagal menyimpan order ke server.');
    }
  }

  async function handleUpdateOrder(updated: Order) {
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
    setEditingOrderId(null);
    setSelectedOrderId(updated.id);
    showToast('Perubahan disimpan');
    try {
      await saveOrder(updated);
    } catch {
      showToast('Gagal menyimpan perubahan ke server.');
    }
  }

  function startEdit(id: string) {
    setSelectedOrderId(null);
    setEditingOrderId(id);
  }

  async function handleDeleteOrder(id: string) {
    const target = orders.find((o) => o.id === id);
    const ok = await confirm({
      title: 'Hapus order ini?',
      message: target ? `${target.customer} — ${target.kode} akan dihapus permanen.` : 'Order akan dihapus permanen.',
      confirmLabel: 'Hapus',
      destructive: true,
    });
    if (!ok) return;
    setOrders((prev) => prev.filter((o) => o.id !== id));
    setSelectedOrderId(null);
    if (target) {
      setUndoOrder(target);
      setUndoKey((k) => k + 1);
    }
    const p = deleteOrderById(id);
    pendingDeletes.current[id] = p.catch(() => undefined);
    try {
      await p;
    } catch {
      showToast('Gagal menghapus order di server.');
    }
  }

  async function handleUndoDelete() {
    const o = undoOrder;
    if (!o) return;
    setUndoOrder(null);
    setOrders((prev) => (prev.some((x) => x.id === o.id) ? prev : [o, ...prev]));
    showToast('Order dikembalikan');
    try {
      // Wait for the server delete to finish so it can't remove the restored copy.
      await pendingDeletes.current[o.id];
      await saveOrder(o);
    } catch {
      showToast('Gagal mengembalikan order ke server.');
    } finally {
      delete pendingDeletes.current[o.id];
    }
  }

  async function handleToggleWarranty(id: string, warranty: boolean) {
    const target = orders.find((o) => o.id === id);
    if (!target) return;
    const updated = { ...target, warranty };
    setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
    try {
      await saveOrder(updated);
    } catch {
      showToast('Gagal menyimpan status.');
    }
  }

  async function handleImportOrders(newOrders: Order[], newSettings: AppSettings) {
    setOrders((prev) => [...newOrders, ...prev]);
    setSettings(newSettings);
    try {
      await Promise.all([saveSettings(newSettings), ...newOrders.map((o) => saveOrder(o))]);
    } catch {
      showToast('Sebagian data gagal tersimpan ke server.');
    }
  }

  function openOrderDetail(id: string) {
    setSelectedOrderId(id);
  }

  function openNotifications() {
    const notifs = buildNotifications(orders);
    setReadNotifIds(new Set(notifs.map((n) => n.id)));
    setNotificationsOpen(true);
  }

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || null;
  const editingOrder = orders.find((o) => o.id === editingOrderId) || null;
  const unreadNotifCount = buildNotifications(orders).filter((n) => !readNotifIds.has(n.id)).length;

  if (loading) {
    return <StatusScreen message="Memuat Rekap..." />;
  }

  if (loadError === DENIED && user) {
    return <NotAllowedScreen email={user.email || ''} uid={user.uid} />;
  }

  if (loadError || !settings) {
    return <StatusScreen tone="error" message={loadError || 'Terjadi kesalahan.'} />;
  }

  if (!authed) {
    return (
      <LoginGate hasPassword={!!settings.adminPassword} onSetPassword={handleSetAdminPassword} onLogin={handleLogin} />
    );
  }

  if (editingOrder) {
    return (
      <div className="rk-push" style={{ minHeight: '100vh', background: colors.bg, fontFamily: fontStack, maxWidth: 480, margin: '0 auto' }}>
        <AddOrderScreen
          key={editingOrder.id}
          settings={settings}
          initialOrder={editingOrder}
          onCancel={() => {
            setEditingOrderId(null);
            setSelectedOrderId(editingOrder.id);
          }}
          onSave={handleUpdateOrder}
        />
        <Toast message={toastMsg} onDone={() => setToastMsg(null)} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: colors.bg, fontFamily: fontStack, maxWidth: 480, margin: '0 auto' }}>
      <div key={activeTab} className="rk-screen">
        {activeTab === 'dashboard' && (
          <Dashboard
            orders={orders}
            onOpenOrder={openOrderDetail}
            onGoToOrders={(filter) => {
              setStatusFilter(filter);
              setActiveTab('orders');
            }}
            unreadNotifications={unreadNotifCount}
            onOpenNotifications={openNotifications}
            onOpenSettings={() => setActiveTab('settings')}
          />
        )}
        {activeTab === 'orders' && (
          <OrdersScreen
            orders={orders}
            settings={settings}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            onOpenOrder={openOrderDetail}
            onDeleteOrder={handleDeleteOrder}
            onAddOrder={() => setActiveTab('add')}
          />
        )}
        {activeTab === 'add' && (
          <AddOrderScreen settings={settings} onCancel={() => setActiveTab('dashboard')} onSave={handleSaveOrder} />
        )}
        {activeTab === 'settings' && (
          <SettingsScreen
            orders={orders}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onSetAdminPassword={handleSetAdminPassword}
            account={user ? { email: user.email || '' } : null}
            onSignOut={handleSignOut}
            onChangeOwnPw={handleChangeOwnPw}
            onImportOrders={handleImportOrders}
            onToast={showToast}
          />
        )}
      </div>

      <BottomNav active={activeTab} onChange={setActiveTab} showDashboardAlert={unreadNotifCount > 0} />

      <OrderDetailSheet
        order={selectedOrder}
        onClose={() => setSelectedOrderId(null)}
        onEdit={startEdit}
        onToggleWarranty={handleToggleWarranty}
        onDelete={handleDeleteOrder}
        onToast={showToast}
      />
      <NotificationsSheet
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        orders={orders}
        readIds={readNotifIds}
        onOpenOrder={(id) => {
          setNotificationsOpen(false);
          openOrderDetail(id);
        }}
      />
      {undoOrder && (
        <UndoBar
          key={undoKey}
          message={`Order ${undoOrder.customer} dihapus`}
          onUndo={handleUndoDelete}
          onDone={() => setUndoOrder(null)}
        />
      )}
      <Toast message={toastMsg} onDone={() => setToastMsg(null)} />
    </div>
  );
};

export const App = () => (
  <ThemeProvider>
  <ConfirmProvider>
    {firebaseEnabled ? <AuthGate>{(u) => <RekapApp key={u.uid} user={u} />}</AuthGate> : <RekapApp />}
  </ConfirmProvider>
  </ThemeProvider>
);

export default App;
