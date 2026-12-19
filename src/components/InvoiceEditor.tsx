'use client';

import React, { useState } from 'react';
import { Archive, Building2, FileText, Palette } from 'lucide-react';
import {
  BuyerProfile,
  InvoiceData,
  InvoiceItem,
  SavedItemPreset,
  SellerProfile,
} from '@/lib/invoice-types';
import { AppearanceTab } from './editor/AppearanceTab';
import { ArchiveTab } from './editor/ArchiveTab';
import { ItemsTab } from './editor/ItemsTab';
import { PartiesTab } from './editor/PartiesTab';

export type EditorTabId = 'items' | 'parties' | 'appearance' | 'archive';

interface InvoiceEditorProps {
  data: InvoiceData;
  savedInvoices: InvoiceData[];
  sellerProfiles: SellerProfile[];
  buyerProfiles: BuyerProfile[];
  itemBank: SavedItemPreset[];
  onChange: (updater: (prev: InvoiceData) => InvoiceData) => void;
  onSaveInvoice: () => void;
  onSaveAsPreset: (name: string) => void;
  onSaveItemPreset: (item: InvoiceItem) => void;
  onLoadInvoice: (invoice: InvoiceData) => void;
  onDeleteInvoice: (id: string) => void;
  onCreateNew: () => void;
  onResetSample: () => void;
  onSaveSellerProfile: (label: string) => void;
  onLoadSellerProfile: (profile: SellerProfile) => void;
  onDeleteSellerProfile: (id: string) => void;
  onSaveBuyerProfile: (label: string) => void;
  onLoadBuyerProfile: (profile: BuyerProfile) => void;
  onDeleteBuyerProfile: (id: string) => void;
}

const TABS: { id: EditorTabId; label: string; icon: React.ReactNode }[] = [
  { id: 'items', label: 'اقلام و سند', icon: <FileText className="w-3.5 h-3.5 shrink-0" /> },
  {
    id: 'parties',
    label: 'طرفین و مهر',
    icon: <Building2 className="w-3.5 h-3.5 shrink-0" />,
  },
  { id: 'appearance', label: 'ظاهر و فونت', icon: <Palette className="w-3.5 h-3.5 shrink-0" /> },
  { id: 'archive', label: 'بایگانی', icon: <Archive className="w-3.5 h-3.5 shrink-0" /> },
];

export function InvoiceEditor({
  data,
  savedInvoices,
  sellerProfiles,
  buyerProfiles,
  itemBank,
  onChange,
  onSaveInvoice,
  onSaveAsPreset,
  onSaveItemPreset,
  onLoadInvoice,
  onDeleteInvoice,
  onCreateNew,
  onResetSample,
  onSaveSellerProfile,
  onLoadSellerProfile,
  onDeleteSellerProfile,
  onSaveBuyerProfile,
  onLoadBuyerProfile,
  onDeleteBuyerProfile,
}: InvoiceEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTabId>('items');

  return (
    <div className="flex h-full flex-col bg-slate-50">
      {/* Tab Navigation */}
      <div className="border-b border-slate-200 bg-white px-2.5 pt-2 pb-2">
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex whitespace-nowrap items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-[11px] font-medium transition ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.icon}
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-3.5">
        {activeTab === 'items' && (
          <ItemsTab
            data={data}
            itemBank={itemBank}
            onChange={onChange}
            onSaveItemPreset={onSaveItemPreset}
          />
        )}
        {activeTab === 'parties' && (
          <PartiesTab
            data={data}
            sellerProfiles={sellerProfiles}
            buyerProfiles={buyerProfiles}
            onChange={onChange}
            onSaveSellerProfile={onSaveSellerProfile}
            onLoadSellerProfile={onLoadSellerProfile}
            onDeleteSellerProfile={onDeleteSellerProfile}
            onSaveBuyerProfile={onSaveBuyerProfile}
            onLoadBuyerProfile={onLoadBuyerProfile}
            onDeleteBuyerProfile={onDeleteBuyerProfile}
          />
        )}
        {activeTab === 'appearance' && (
          <AppearanceTab data={data} onChange={onChange} />
        )}
        {activeTab === 'archive' && (
          <ArchiveTab
            currentData={data}
            savedInvoices={savedInvoices}
            onSaveCurrent={onSaveInvoice}
            onSaveAsPreset={onSaveAsPreset}
            onLoadInvoice={onLoadInvoice}
            onDeleteInvoice={onDeleteInvoice}
            onCreateNew={onCreateNew}
            onResetSample={onResetSample}
            onImportJson={onLoadInvoice}
          />
        )}
      </div>
    </div>
  );
}
