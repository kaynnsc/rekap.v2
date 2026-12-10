import { SORT_OPTIONS, SortKey } from './sortOrders';

// The sort choice is a personal preference, so it stays in this browser.
const LS_SORT = 'rekap.ordersSort';

function isSortKey(v: unknown): v is SortKey {
  return typeof v === 'string' && SORT_OPTIONS.some((o) => o.key === v);
}

export function getCachedSort(): SortKey {
  try {
    const v = localStorage.getItem(LS_SORT);
    return isSortKey(v) ? v : 'newest';
  } catch {
    return 'newest';
  }
}

export async function loadSortPref(): Promise<SortKey> {
  return getCachedSort();
}

export async function saveSortPref(key: SortKey): Promise<void> {
  try {
    localStorage.setItem(LS_SORT, key);
  } catch {
    // Private mode or storage full: the choice still applies until reload.
  }
}
