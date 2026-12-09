import { useEffect, useState } from 'react';
import { ArrowLeft, UserX } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { userApi } from '../api';
import FriendActionButtons from '../components/friends/FriendActionButtons';
import ProfilePhotoGrid from '../components/post/ProfilePhotoGrid';
import ProfileHeader from '../components/profile/ProfileHeader';
import AlertBanner from '../components/ui/AlertBanner';
import Button from '../components/ui/Button';
import { useAuth } from '../contexts';

export default function UserProfilePage() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();

  const [profileState, setProfileState] = useState({
    loadedId: '',
    profile: null,
    error: '',
    notFound: false,
  });
  const [actionError, setActionError] = useState('');
  const [postCountsByUser, setPostCountsByUser] = useState({});

  const isOwnProfile = Boolean(currentUser?.id && id === currentUser.id);

  useEffect(() => {
    if (!id || isOwnProfile) return undefined;

    const controller = new AbortController();

    userApi
      .getProfile(id, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setProfileState({
          loadedId: id,
          profile: data,
          error: '',
          notFound: false,
        });
        setActionError('');
      })
      .catch((error) => {
        if (error?.isCanceled || controller.signal.aborted) return;
        setProfileState({
          loadedId: id,
          profile: null,
          error: error?.message || 'Unable to load this profile.',
          notFound: error?.status === 404,
        });
      });

    return () => controller.abort();
  }, [id, isOwnProfile]);

  if (isOwnProfile) {
    return <Navigate to="/profile" replace />;
  }

  const isLoading = Boolean(id) && profileState.loadedId !== id;

  const handleRelationChange = (nextRelation) => {
    setProfileState((prev) =>
      prev.profile
        ? {
            ...prev,
            profile: { ...prev.profile, ...nextRelation },
          }
        : prev
    );
  };

  if (isLoading) {
    return (
      <section className="space-y-8" aria-busy="true">
        <div className="h-44 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-square animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]"
            />
          ))}
        </div>
      </section>
    );
  }

  if (profileState.notFound) {
    return (
      <section className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-16 text-center shadow-xs">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
          <UserX className="h-5 w-5" />
        </span>
        <h1 className="mt-4 text-lg font-semibold tracking-tight text-[var(--text-primary)]">
          Photographer not found
        </h1>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
          The profile you are looking for does not exist or may have been removed.
        </p>
        <Link to="/search" className="mt-5">
          <Button variant="secondary" size="sm">
            Discover photographers
          </Button>
        </Link>
      </section>
    );
  }

  if (profileState.error || !profileState.profile) {
    return <AlertBanner variant="error" message={profileState.error || 'Profile unavailable.'} />;
  }

  const { profile } = profileState;
  const totalPosts = postCountsByUser[profile.id] ?? null;

  return (
    <section className="space-y-8">
      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>
      </div>

      {actionError && <AlertBanner variant="error" message={actionError} />}

      <ProfileHeader
        user={profile}
        totalPosts={totalPosts}
        actions={
          <FriendActionButtons
            targetUserId={profile.id}
            friendStatus={profile.friendStatus}
            pendingRequestId={profile.pendingRequestId}
            onRelationChange={handleRelationChange}
            onError={setActionError}
          />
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
          key={profile.id}
          userId={profile.id}
          owner={profile}
          isOwner={false}
          onTotalChange={(count) =>
            setPostCountsByUser((prev) => ({ ...prev, [profile.id]: count }))
          }
        />
      </div>
    </section>
  );
}
