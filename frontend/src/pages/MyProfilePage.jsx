import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import ProfilePhotoGrid from '../components/post/ProfilePhotoGrid';
import EditProfileModal from '../components/profile/EditProfileModal';
import ProfileHeader from '../components/profile/ProfileHeader';
import AlertBanner from '../components/ui/AlertBanner';
import Button from '../components/ui/Button';
import { useAuth } from '../contexts';

export default function MyProfilePage() {
  const { user, updateUser } = useAuth();
  const outletContext = useOutletContext() || {};
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [totalPosts, setTotalPosts] = useState(null);

  const handleProfileSaved = (updatedUser) => {
    updateUser(updatedUser);
    setSavedNotice('Your profile has been updated.');
  };

  return (
    <section className="space-y-8">
      {savedNotice && <AlertBanner variant="success" message={savedNotice} />}

      <ProfileHeader
        user={user}
        totalPosts={totalPosts}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSavedNotice('');
                setIsEditOpen(true);
              }}
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Profile
            </Button>

            <Button
              variant="accent"
              size="sm"
              onClick={() => {
                setSavedNotice('');
                outletContext.openUploadModal?.();
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              New Photo
            </Button>
          </>
        }
      />

      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <h2 className="text-xs font-semibold tracking-widest text-[var(--text-secondary)] uppercase">
            Photographs
          </h2>
          {typeof totalPosts === 'number' && (
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {totalPosts} {totalPosts === 1 ? 'FRAME' : 'FRAMES'}
            </span>
          )}
        </div>

        <ProfilePhotoGrid
          userId={user?.id}
          owner={user}
          isOwner
          refreshKey={outletContext.postVersion || 0}
          onOpenUpload={outletContext.openUploadModal}
          onTotalChange={setTotalPosts}
        />
      </div>

      <EditProfileModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        user={user}
        onSaved={handleProfileSaved}
      />
    </section>
  );
}
