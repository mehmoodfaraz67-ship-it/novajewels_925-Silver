import { useState } from 'react';
import { Check, Copy, Film, Trash2 } from 'lucide-react';
import { deleteAdminMedia } from '../../services/adminApi';
import type { MediaAsset } from '../../types/admin';
import { ConfirmDialog, MediaUploadButton } from './AdminUi';

interface AdminMediaLibraryProps {
  media: MediaAsset[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export function AdminMediaLibrary({ media, onRefresh, onToast }: AdminMediaLibraryProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleCopy = async (asset: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedId(asset.id);
      onToast('success', 'Media URL copied to clipboard.');
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      onToast('error', 'Could not copy URL.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminMedia(deleteTarget.id);
      onToast('success', `Deleted "${deleteTarget.filename}".`);
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to delete media.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#27272A] pb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#A1A1AA]">Persistent Assets</p>
          <h1 className="font-display text-3xl font-medium text-white mt-1">Image &amp; Media Library</h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Upload JPG, JPEG, PNG, WebP, GIF (max 5 MB) or MP4/WebM videos (max 14 MB). Stored securely in PostgreSQL.
          </p>
        </div>
        <MediaUploadButton
          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
          label="Upload Image or Video"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#0B0B0C] text-xs font-semibold uppercase tracking-wider hover:bg-[#E4E4E7] transition-colors cursor-pointer"
          onUploaded={async () => {
            onToast('success', 'Media uploaded and saved.');
            await onRefresh();
          }}
          onError={(msg) => onToast('error', msg)}
        />
      </div>

      {media.length === 0 ? (
        <div className="bg-[#141418] border border-[#27272A] p-12 text-center space-y-2">
          <p className="font-display text-2xl text-white">No uploaded media yet</p>
          <p className="text-sm text-[#71717A]">
            Uploaded product photos, category banners, and hero videos appear here for reuse across the site.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {media.map((asset) => {
            const isVideo = asset.mimeType.startsWith('video/');
            return (
              <div
                key={asset.id}
                className="bg-[#141418] border border-[#27272A] overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#0B0B0C] flex items-center justify-center overflow-hidden border-b border-[#27272A]">
                  {isVideo ? (
                    <div className="flex flex-col items-center gap-2 text-[#A1A1AA]">
                      <Film className="w-8 h-8" />
                      <span className="text-xs uppercase tracking-wider">{asset.mimeType}</span>
                    </div>
                  ) : (
                    <img
                      src={asset.url}
                      alt={asset.filename}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-sm text-white font-medium truncate">{asset.filename}</p>
                    <p className="text-[11px] text-[#71717A] tabular-nums">
                      {Math.round(asset.sizeBytes / 1024)} KB · {asset.mimeType}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#222228]">
                    <button
                      type="button"
                      onClick={() => handleCopy(asset)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#3F3F46] text-xs text-[#E4E4E7] hover:bg-[#1C1C22] cursor-pointer"
                    >
                      {copiedId === asset.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === asset.id ? 'Copied' : 'Copy URL'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(asset)}
                      className="p-1.5 border border-[#2E2E34] text-[#A1A1AA] hover:text-red-400 hover:border-red-800 cursor-pointer"
                      title="Delete media"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media Asset"
        message={`Delete "${deleteTarget?.filename}"? Make sure no active product or banner currently references this URL.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
