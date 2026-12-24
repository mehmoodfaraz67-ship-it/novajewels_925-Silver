import React, { useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, Upload, X } from 'lucide-react';
import { uploadAdminMedia } from '../../services/adminApi';
import type { MediaAsset } from '../../types/admin';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  text: string;
}

export function AdminToastBar({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`pointer-events-auto flex items-start gap-3 px-4 py-3 border shadow-xl text-sm ${
            t.type === 'success'
              ? 'bg-[#141418] border-[#3F3F46] text-white'
              : 'bg-[#1F1214] border-red-900/70 text-red-200'
          }`}
        >
          {t.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#E4E4E7] shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          )}
          <span className="flex-1 leading-snug">{t.text}</span>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
            className="text-[#A1A1AA] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-md bg-[#141418] border border-[#2E2E34] text-white p-6 space-y-5 shadow-2xl">
        <div className="space-y-2">
          <h3 className="font-display text-2xl font-medium text-white">{title}</h3>
          <p className="text-sm text-[#A1A1AA] leading-relaxed">{message}</p>
        </div>
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="px-4 py-2.5 border border-[#3F3F46] text-xs font-medium uppercase tracking-wider text-[#E4E4E7] hover:bg-[#1F1F24] transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
          >
            {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function MediaUploadButton({
  accept = 'image/jpeg,image/png,image/webp,image/gif',
  label = 'Upload Image',
  className = '',
  onUploaded,
  onError,
}: {
  accept?: string;
  label?: string;
  className?: string;
  onUploaded: (asset: MediaAsset) => void;
  onError: (msg: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadAdminMedia(file);
      onUploaded(res.asset);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className={
          className ||
          'inline-flex items-center gap-2 px-3.5 py-2 border border-[#3F3F46] bg-[#1C1C22] hover:bg-[#27272E] text-xs font-medium text-white transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap'
        }
      >
        {uploading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Upload className="w-3.5 h-3.5" />
        )}
        <span>{uploading ? 'Uploading...' : label}</span>
      </button>
    </>
  );
}

export function AdminInput({
  label,
  className = '',
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-[11px] font-medium uppercase tracking-[0.1em] text-[#A1A1AA]">
          {label}
        </label>
      )}
      <input
        {...props}
        className={`w-full px-3.5 py-2.5 bg-[#0F0F12] border border-[#2E2E34] text-sm text-white placeholder:text-[#71717A] focus:border-[#E4E4E7] focus:outline-none transition-colors ${className}`}
      />
    </div>
  );
}

export function AdminTextarea({
  label,
  className = '',
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-[11px] font-medium uppercase tracking-[0.1em] text-[#A1A1AA]">
          {label}
        </label>
      )}
      <textarea
        {...props}
        className={`w-full px-3.5 py-2.5 bg-[#0F0F12] border border-[#2E2E34] text-sm text-white placeholder:text-[#71717A] focus:border-[#E4E4E7] focus:outline-none transition-colors ${className}`}
      />
    </div>
  );
}

export function AdminSelect({
  label,
  className = '',
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-[11px] font-medium uppercase tracking-[0.1em] text-[#A1A1AA]">
          {label}
        </label>
      )}
      <select
        {...props}
        className={`w-full px-3.5 py-2.5 bg-[#0F0F12] border border-[#2E2E34] text-sm text-white focus:border-[#E4E4E7] focus:outline-none transition-colors cursor-pointer ${className}`}
      >
        {children}
      </select>
    </div>
  );
}
