import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { friendApi } from '../../api';
import UploadPostModal from '../post/UploadPostModal';
import Container from '../ui/Container';
import Navbar from './Navbar';

export const FRIENDS_UPDATED_EVENT = 'mypicture:friends-updated';

export default function AppLayout() {
  const [incomingCount, setIncomingCount] = useState(0);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [postVersion, setPostVersion] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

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

  const handlePostPublished = useCallback(() => {
    setPostVersion((prev) => prev + 1);
    if (location.pathname !== '/profile') {
      navigate('/profile');
    }
  }, [location.pathname, navigate]);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Navbar incomingCount={incomingCount} onOpenUpload={openUploadModal} />

      <main className="flex-1 py-8 pb-24 sm:py-10 sm:pb-12">
        <Container>
          <Outlet
            context={{
              openUploadModal,
              refreshIncomingCount,
              postVersion,
            }}
          />
        </Container>
      </main>

      <UploadPostModal
        isOpen={isUploadModalOpen}
        onClose={closeUploadModal}
        onPublished={handlePostPublished}
      />
    </div>
  );
}
