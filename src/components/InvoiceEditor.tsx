'use client';

import React, { useState } from 'react';
import { Archive, Building2, FileText, Palette } from 'lucide-react';
import { InvoiceData, SellerProfile } from '@/lib/invoice-types';
import { AppearanceTab } from './editor/AppearanceTab';
import { ArchiveTab } from './editor/ArchiveTab';
import { ItemsTab } from './editor/ItemsTab';
import { PartiesTab } from './editor/PartiesTab';

export type EditorTabId = 'items' | 'parties' | 'appearance' | 'archive';

interface InvoiceEditorProps {
  data: InvoiceData;
  savedInvoices: InvoiceData[];
  sellerProfiles: SellerProfile[];
  onChange: (updater: (prev: InvoiceData) => InvoiceData) => void;
  onSaveInvoice: () => void;
  onLoadInvoice: (invoice: InvoiceData) => void;
  onDeleteInvoice: (id: string) => void;
  onCreateNew: () => void;
  onResetSample: () => void;
  onSaveSellerProfile: (label: string) => void;
  onLoadSellerProfile: (profile: SellerProfile) => void;
  onDeleteSellerProfile: (id: string) => void;
}

const TABS: { id: EditorTabId; label: string; icon: React.ReactNode }[] = [
  { id: 'items', label: 'اقلام و سند', icon: <FileText className="w-3.5 h-3.5" /> },
  {
    id: 'parties',
    label: 'طرفین و مهر',
    icon: <Building2 className="w-3.5 h-3.5" />,
  },
  { id: 'appearance', label: 'ظاهر و فونت', icon: <Palette className="w-3.5 h-3.5" /> },
  { id: 'archive', label: 'بایگانی', icon: <Archive className="w-3.5 h-3.5" /> },
];

export function InvoiceEditor({
  data,
  savedInvoices,
  sellerProfiles,
  onChange,
  onSaveInvoice,
  onLoadInvoice,
  onDeleteInvoice,
  onCreateNew,
  onResetSample,
  onSaveSellerProfile,
  onLoadSellerProfile,
  onDeleteSellerProfile,
}: InvoiceEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTabId>('items');

  return (
    <div className="flex h-full flex-col bg-slate-50">
      {/* Tab Navigation */}
      <div className="border-b border-slate-200 bg-white px-3 pt-2.5 pb-2">
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[11px] font-medium transition ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm font-bold'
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
          <ItemsTab data={data} onChange={onChange} />
        )}
        {activeTab === 'parties' && (
          <PartiesTab
            data={data}
            sellerProfiles={sellerProfiles}
            onChange={onChange}
            onSaveSellerProfile={onSaveSellerProfile}
            onLoadSellerProfile={onLoadSellerProfile}
            onDeleteSellerProfile={onDeleteSellerProfile}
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
