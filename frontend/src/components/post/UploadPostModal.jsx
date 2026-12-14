import { useEffect, useRef, useState } from 'react';
import { ImagePlus, RefreshCw, Upload } from 'lucide-react';
import { postApi, uploadImageToCloudinary, validateImageFile } from '../../api';
import AlertBanner from '../ui/AlertBanner';
import Button from '../ui/Button';
import Modal from '../ui/Modal';

function formatFileSize(bytes) {
  if (!bytes) return '0 KB';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(2)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

function UploadPostForm({ onClose, onPublished }) {
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'uploading' | 'saving'
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const processSelectedFile = async (file) => {
    if (!file) return;
    setErrorMessage('');

    try {
      await validateImageFile(file);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    } catch (error) {
      setErrorMessage(error?.message || 'Please select a valid JPG or PNG image up to 10 MB.');
    }
  };

  const handleInputChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    processSelectedFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (phase !== 'idle') return;
    const file = event.dataTransfer.files?.[0];
    processSelectedFile(file);
  };

  const handleClearFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl('');
    setErrorMessage('');
  };

  const handlePublish = async (event) => {
    event.preventDefault();
    if (!selectedFile) {
      setErrorMessage('Please choose a photo before publishing.');
      return;
    }

    setErrorMessage('');
    setUploadProgress(0);
    setPhase('uploading');

    try {
      const uploaded = await uploadImageToCloudinary(selectedFile, {
        folder: 'mypicture/posts',
        onProgress: setUploadProgress,
      });

      setPhase('saving');
      const createdPost = await postApi.createPost({
        imageUrl: uploaded.imageUrl,
        imageId: uploaded.imageId,
      });

      onPublished?.(createdPost);
      onClose?.();
    } catch (error) {
      setErrorMessage(error?.message || 'Failed to publish photo. Please try again.');
      setPhase('idle');
    }
  };

  const isBusy = phase !== 'idle';

  return (
    <form onSubmit={handlePublish} className="space-y-5">
      <AlertBanner variant="error" message={errorMessage} />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png"
        onChange={handleInputChange}
        className="hidden"
      />

      {!selectedFile ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
            isDragging
              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/5'
              : 'border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:border-[var(--text-primary)]'
          }`}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-primary)]">
            <ImagePlus className="h-6 w-6" />
          </span>
          <p className="mt-4 text-sm font-semibold text-[var(--text-primary)]">
            Drag &amp; drop a photo here, or click to browse
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Single photograph · JPG or PNG · Maximum 10 MB
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#141413]">
            <img
              src={previewUrl}
              alt="Selected upload preview"
              className="mx-auto max-h-[380px] w-full object-contain"
            />
          </div>

          <div className="flex items-center justify-between gap-3 rounded-lg bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs">
            <div className="min-w-0 truncate">
              <span className="font-medium text-[var(--text-primary)]">{selectedFile.name}</span>
              <span className="ml-2 text-[var(--text-muted)]">
                ({formatFileSize(selectedFile.size)})
              </span>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isBusy}
              onClick={handleClearFile}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Replace
            </Button>
          </div>
        </div>
      )}

      {isBusy && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[var(--text-secondary)]">
            <span>
              {phase === 'uploading' ? 'Uploading to Cloudinary...' : 'Saving to gallery...'}
            </span>
            <span>{phase === 'uploading' ? `${uploadProgress}%` : '100%'}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-150"
              style={{ width: `${phase === 'uploading' ? uploadProgress : 100}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] pt-4">
        <Button type="button" variant="secondary" onClick={onClose} disabled={isBusy}>
          Cancel
        </Button>
        <Button
          type="submit"
          variant="accent"
          disabled={!selectedFile}
          isLoading={isBusy}
        >
          {!isBusy && <Upload className="h-4 w-4" />}
          Publish photo
        </Button>
      </div>
    </form>
  );
}

export default function UploadPostModal({ isOpen, onClose, onPublished }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Publish a New Photograph"
      size="lg"
    >
      {isOpen && <UploadPostForm onClose={onClose} onPublished={onPublished} />}
    </Modal>
  );
}
