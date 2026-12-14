import { useEffect, useRef, useState } from 'react';
import { Camera, RotateCcw } from 'lucide-react';
import { uploadImageToCloudinary, userApi, validateImageFile } from '../../api';
import AlertBanner from '../ui/AlertBanner';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';
import InputField from '../ui/InputField';
import Modal from '../ui/Modal';

function EditProfileForm({ user, onClose, onSaved }) {
  const fileInputRef = useRef(null);

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    return () => {
      if (avatarPreviewUrl) {
        URL.revokeObjectURL(avatarPreviewUrl);
      }
    };
  }, [avatarPreviewUrl]);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setServerError('');
    try {
      await validateImageFile(file);
      if (avatarPreviewUrl) {
        URL.revokeObjectURL(avatarPreviewUrl);
      }
      setAvatarFile(file);
      setAvatarPreviewUrl(URL.createObjectURL(file));
      setFieldErrors((prev) => ({ ...prev, avatar: '' }));
    } catch (error) {
      setFieldErrors((prev) => ({
        ...prev,
        avatar: error?.message || 'Please choose a valid JPG or PNG image up to 10 MB.',
      }));
    }
  };

  const handleResetAvatar = () => {
    if (avatarPreviewUrl) {
      URL.revokeObjectURL(avatarPreviewUrl);
    }
    setAvatarFile(null);
    setAvatarPreviewUrl('');
    setFieldErrors((prev) => ({ ...prev, avatar: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const trimmedName = displayName.trim();
    const errors = {};
    if (!trimmedName) {
      errors.displayName = 'Display name cannot be empty.';
    } else if (trimmedName.length > 100) {
      errors.displayName = 'Display name must be at most 100 characters.';
    }

    if (bio.length > 500) {
      errors.bio = 'Bio must be at most 500 characters.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors((prev) => ({ ...prev, ...errors }));
      return;
    }

    setIsSaving(true);
    setUploadProgress(0);

    try {
      const payload = {
        displayName: trimmedName,
        bio,
      };

      if (avatarFile) {
        const uploaded = await uploadImageToCloudinary(avatarFile, {
          folder: 'mypicture/avatars',
          onProgress: setUploadProgress,
        });
        payload.avatarUrl = uploaded.imageUrl;
        payload.avatarId = uploaded.imageId;
      }

      const updatedUser = await userApi.updateMe(payload);
      onSaved?.(updatedUser);
      onClose?.();
    } catch (error) {
      setServerError(error?.message || 'Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const previewSrc = avatarPreviewUrl || user?.avatarUrl;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <AlertBanner variant="error" message={serverError} />

      {/* Avatar Upload Row */}
      <div className="flex flex-col gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:flex-row sm:items-center">
        <Avatar src={previewSrc} name={displayName || user?.displayName} size="lg" />

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isSaving}
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera className="h-3.5 w-3.5" />
              Change avatar
            </Button>

            {avatarFile && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isSaving}
                onClick={handleResetAvatar}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Revert
              </Button>
            )}
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            JPG or PNG, up to 10 MB. Uploaded directly to Cloudinary.
          </p>
          {fieldErrors.avatar && (
            <p role="alert" className="text-xs text-[var(--danger)]">
              {fieldErrors.avatar}
            </p>
          )}
        </div>
      </div>

      <InputField
        label="Display Name"
        name="displayName"
        value={displayName}
        onChange={(e) => {
          setDisplayName(e.target.value);
          if (fieldErrors.displayName) {
            setFieldErrors((prev) => ({ ...prev, displayName: '' }));
          }
        }}
        error={fieldErrors.displayName}
        disabled={isSaving}
        placeholder="Your full or artist name"
      />

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="profile-bio"
            className="block text-xs font-medium tracking-wide text-[var(--text-primary)]"
          >
            Bio
          </label>
          <span
            className={`text-[11px] ${
              bio.length > 500 ? 'font-medium text-[var(--danger)]' : 'text-[var(--text-muted)]'
            }`}
          >
            {bio.length} / 500
          </span>
        </div>

        <textarea
          id="profile-bio"
          rows={3}
          value={bio}
          disabled={isSaving}
          onChange={(e) => {
            setBio(e.target.value);
            if (fieldErrors.bio) {
              setFieldErrors((prev) => ({ ...prev, bio: '' }));
            }
          }}
          placeholder="Tell visitors what you love to photograph..."
          className={`w-full resize-none rounded-lg border bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none ${
            fieldErrors.bio
              ? 'border-[var(--danger)] focus:border-[var(--danger)]'
              : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)] focus:border-[var(--text-primary)]'
          }`}
        />

        {fieldErrors.bio && (
          <p role="alert" className="text-xs text-[var(--danger)]">
            {fieldErrors.bio}
          </p>
        )}
      </div>

      {isSaving && avatarFile && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[var(--text-secondary)]">
            <span>Uploading avatar...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-150"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] pt-4">
        <Button type="button" variant="secondary" onClick={onClose} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isLoading={isSaving}>
          Save changes
        </Button>
      </div>
    </form>
  );
}

export default function EditProfileModal({ isOpen, onClose, user, onSaved }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Profile" size="md">
      {isOpen && <EditProfileForm user={user} onClose={onClose} onSaved={onSaved} />}
    </Modal>
  );
}
