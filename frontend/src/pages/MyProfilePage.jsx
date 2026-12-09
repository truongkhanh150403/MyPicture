import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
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

  const handleProfileSaved = (updatedUser) => {
    updateUser(updatedUser);
    setSavedNotice('Your profile has been updated.');
  };

  return (
    <section className="space-y-6">
      {savedNotice && <AlertBanner variant="success" message={savedNotice} />}

      <ProfileHeader
        user={user}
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

      <EditProfileModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        user={user}
        onSaved={handleProfileSaved}
      />
    </section>
  );
}
