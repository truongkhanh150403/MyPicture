import { useCallback, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { friendApi } from '../../api';
import Button from '../ui/Button';
import Container from '../ui/Container';
import Modal from '../ui/Modal';
import Navbar from './Navbar';

export const FRIENDS_UPDATED_EVENT = 'mypicture:friends-updated';

export default function AppLayout() {
  const [incomingCount, setIncomingCount] = useState(0);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [postVersion, setPostVersion] = useState(0);

  const refreshIncomingCount = useCallback(async (signal) => {
    try {
      const page = await friendApi.getIncomingRequests({ page: 0, size: 1, signal });
      setIncomingCount(page?.totalElements || 0);
    } catch {
      // Ignore background badge count errors silently
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    friendApi
      .getIncomingRequests({ page: 0, size: 1, signal: controller.signal })
      .then((page) => {
        if (!controller.signal.aborted) {
          setIncomingCount(page?.totalElements || 0);
        }
      })
      .catch(() => {
        // Ignore background badge count errors silently
      });

    const handleFriendsUpdated = () => {
      refreshIncomingCount();
    };

    window.addEventListener(FRIENDS_UPDATED_EVENT, handleFriendsUpdated);
    return () => {
      controller.abort();
      window.removeEventListener(FRIENDS_UPDATED_EVENT, handleFriendsUpdated);
    };
  }, [refreshIncomingCount]);

  const openUploadModal = useCallback(() => {
    setIsUploadModalOpen(true);
  }, []);

  const closeUploadModal = useCallback(() => {
    setIsUploadModalOpen(false);
  }, []);

  const notifyPostCreated = useCallback(() => {
    setPostVersion((prev) => prev + 1);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Navbar incomingCount={incomingCount} onOpenUpload={openUploadModal} />

      <main className="flex-1 py-8 pb-24 sm:py-10 sm:pb-12">
        <Container>
          <Outlet
            context={{
              openUploadModal,
              refreshIncomingCount,
              notifyPostCreated,
              postVersion,
            }}
          />
        </Container>
      </main>

      <Modal
        isOpen={isUploadModalOpen}
        onClose={closeUploadModal}
        title="Upload New Photo"
        size="sm"
      >
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          Direct Cloudinary photo uploader and gallery grid will be connected in{' '}
          <strong className="font-medium text-[var(--text-primary)]">Step 6</strong>.
        </p>
        <div className="mt-6 flex justify-end">
          <Button variant="secondary" size="sm" onClick={closeUploadModal}>
            Close
          </Button>
        </div>
      </Modal>
    </div>
  );
}
