import { useEffect, useState } from 'react';
import { ExternalLink, Trash2, X } from 'lucide-react';
import { getOptimizedImageUrl, postApi } from '../../api';
import { formatDateTime } from '../../utils/formatDate';
import AlertBanner from '../ui/AlertBanner';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';

function LightboxBody({ post, owner, isOwner, onClose, onDeleted }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const handleDelete = async () => {
    setDeleteError('');
    setIsDeleting(true);
    try {
      await postApi.deletePost(post.id);
      onDeleted?.(post.id);
      onClose?.();
    } catch (error) {
      setDeleteError(error?.message || 'Unable to delete this photo.');
      setIsDeleting(false);
    }
  };

  const fullImageUrl = getOptimizedImageUrl(post.imageUrl, {
    width: 1600,
    crop: 'limit',
  });

  return (
    <div className="relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141413] text-[#faf9f6] shadow-2xl">
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar src={owner?.avatarUrl} name={owner?.displayName} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{owner?.displayName}</p>
            <p className="text-xs text-neutral-400">{formatDateTime(post.createdAt)}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={post.imageUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Open original image"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo viewer"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Image Canvas */}
      <div className="flex min-h-[280px] flex-1 items-center justify-center overflow-auto bg-[#0d0d0c] p-2 sm:p-4">
        <img
          src={fullImageUrl}
          alt={`Photograph by ${owner?.displayName || 'photographer'}`}
          className="max-h-[72vh] w-auto max-w-full rounded object-contain"
        />
      </div>

      {/* Owner Action Footer */}
      {isOwner && (
        <div className="border-t border-white/10 bg-[#171614] px-4 py-3 sm:px-6">
          {deleteError && <AlertBanner variant="error" message={deleteError} className="mb-3" />}

          {!confirmingDelete ? (
            <div className="flex items-center justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setConfirmingDelete(true)}
                className="!text-red-400 hover:!bg-red-950/50 hover:!text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete photo
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-neutral-300">
                Permanently remove this photograph from your gallery?
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isDeleting}
                  onClick={() => setConfirmingDelete(false)}
                  className="!text-neutral-300 hover:!bg-white/10"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  isLoading={isDeleting}
                  onClick={handleDelete}
                >
                  Confirm delete
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function PhotoLightboxModal({ post, owner, isOwner = false, onClose, onDeleted }) {
  useEffect(() => {
    if (!post) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [post, onClose]);

  if (!post) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photograph viewer"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-black/85 backdrop-blur-xs"
      />
      <LightboxBody
        key={post.id}
        post={post}
        owner={owner}
        isOwner={isOwner}
        onClose={onClose}
        onDeleted={onDeleted}
      />
    </div>
  );
}
