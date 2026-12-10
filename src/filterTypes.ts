export interface ExtraFilter {
  kode: string | null;
  plan: string | null;
  planSub: string | null; // only used together with plan
  firsthand: string | null;
  fhAdmin: string | null; // only used together with firsthand
  delivered: boolean | null;
}

export const EMPTY_EXTRA_FILTER: ExtraFilter = {
  kode: null,
  plan: null,
  planSub: null,
  firsthand: null,
  fhAdmin: null,
  delivered: null,
};

export function countExtraFilters(f: ExtraFilter): number {
  let n = 0;
  if (f.kode) n++;
  if (f.plan) n++;
  if (f.planSub) n++;
  if (f.firsthand) n++;
  if (f.fhAdmin) n++;
  if (f.delivered !== null) n++;
  return n;
}
