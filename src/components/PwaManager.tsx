'use client';

import React, { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(ua);

    queueMicrotask(() => {
      setIsInstalled(standalone);
      setIsIos(iosDevice && !standalone);
    });

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const canInstall = !isInstalled && (deferredPrompt !== null || isIos);

  const triggerInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
      return;
    }
    if (isIos) {
      setShowIosGuide(true);
    }
  };

  return {
    canInstall,
    isInstalled,
    triggerInstall,
    showIosGuide,
    closeIosGuide: () => setShowIosGuide(false),
  };
}

export function IosInstallModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center">
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            نصب اپلیکیشن روی آیفون و آیپد
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <ol className="space-y-2 text-xs leading-relaxed text-slate-700 list-decimal pr-4">
          <li>
            در نوار پایین مرورگر Safari روی دکمه{' '}
            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-bold">
              <Share className="w-3 h-3" /> Share
            </span>{' '}
            بزنید.
          </li>
          <li>
            گزینه{' '}
            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-bold">
              Add to Home Screen
            </span>{' '}
            را انتخاب کنید.
          </li>
          <li>روی Add بزنید تا فاکتور ساز به صفحه اصلی اضافه شود.</li>
        </ol>
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white"
        >
          متوجه شدم
        </button>
      </div>
    </div>
  );
}

export function InstallAppButton({
  canInstall,
  onClick,
  compact = false,
}: {
  canInstall: boolean;
  onClick: () => void;
  compact?: boolean;
}) {
  if (!canInstall) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        compact
          ? 'inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-xs active:scale-95'
          : 'inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 transition active:scale-95'
      }
    >
      <Download className="w-3.5 h-3.5" />
      <span>نصب اپ</span>
    </button>
  );
}
