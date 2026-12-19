import {
  BuyerProfile,
  InvoiceData,
  InvoicePreset,
  SavedItemPreset,
  SellerProfile,
} from './invoice-types';

export const STORAGE_KEYS = {
  draft: 'factorer:draft:v1',
  archive: 'factorer:archive:v1',
  sellers: 'factorer:sellers:v1',
  buyers: 'factorer:buyers:v1',
  presets: 'factorer:presets:v1',
  itemBank: 'factorer:items:v1',
} as const;

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export interface LibrarySnapshot {
  invoices: InvoiceData[];
  sellers: SellerProfile[];
  buyers: BuyerProfile[];
  presets: InvoicePreset[];
  itemBank: SavedItemPreset[];
}

export function createUniqueId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function loadLibrarySnapshot(): LibrarySnapshot {
  return {
    invoices: readStorage<InvoiceData[]>(STORAGE_KEYS.archive, []),
    sellers: readStorage<SellerProfile[]>(STORAGE_KEYS.sellers, []),
    buyers: readStorage<BuyerProfile[]>(STORAGE_KEYS.buyers, []),
    presets: readStorage<InvoicePreset[]>(STORAGE_KEYS.presets, []),
    itemBank: readStorage<SavedItemPreset[]>(STORAGE_KEYS.itemBank, []),
  };
}
