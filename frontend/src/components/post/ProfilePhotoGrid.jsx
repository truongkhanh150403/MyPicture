import { useEffect, useRef, useState } from 'react';
import { Camera, Plus } from 'lucide-react';
import { getOptimizedImageUrl, postApi } from '../../api';
import { formatDateTime } from '../../utils/formatDate';
import AlertBanner from '../ui/AlertBanner';
import Button from '../ui/Button';
import PhotoLightboxModal from './PhotoLightboxModal';

const PAGE_SIZE = 12;

export default function ProfilePhotoGrid({
  userId,
  owner,
  isOwner = false,
  refreshKey = 0,
  onOpenUpload,
  onTotalChange,
}) {
  const fetchKey = `${userId || ''}:${refreshKey}`;
  const onTotalChangeRef = useRef(onTotalChange);

  useEffect(() => {
    onTotalChangeRef.current = onTotalChange;
  }, [onTotalChange]);

  const [feed, setFeed] = useState({
    key: '',
    userId: '',
    items: [],
    page: 0,
    totalElements: 0,
    error: '',
  });
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState('');
  const [activePost, setActivePost] = useState(null);

  useEffect(() => {
    if (!userId) return undefined;

    const controller = new AbortController();

    postApi
      .getUserPosts(userId, { page: 0, size: PAGE_SIZE, signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        const total = res?.totalElements ?? 0;
        setFeed({
          key: fetchKey,
          userId,
          items: res?.content || [],
          page: res?.page ?? 0,
          totalElements: total,
          error: '',
        });
        setLoadMoreError('');
        onTotalChangeRef.current?.(total);
      })
      .catch((error) => {
        if (error?.isCanceled || controller.signal.aborted) return;
        setFeed((prev) => ({
          key: fetchKey,
          userId,
          items: prev.userId === userId ? prev.items : [],
          page: prev.userId === userId ? prev.page : 0,
          totalElements: prev.userId === userId ? prev.totalElements : 0,
          error: error?.message || 'Failed to load photographs.',
        }));
      });

    return () => controller.abort();
  }, [userId, fetchKey]);

  const isDifferentUserPending = Boolean(userId) && feed.userId !== userId;
  const isRefreshingSameUser = Boolean(userId) && feed.userId === userId && feed.key !== fetchKey;

  const handleLoadMore = async () => {
    if (isLoadingMore || !userId) return;
    setIsLoadingMore(true);
    setLoadMoreError('');

    try {
      const nextPage = feed.page + 1;
      const res = await postApi.getUserPosts(userId, { page: nextPage, size: PAGE_SIZE });
      const incoming = res?.content || [];

      setFeed((prev) => {
        const existingIds = new Set(prev.items.map((item) => item.id));
        const merged = [...prev.items, ...incoming.filter((item) => !existingIds.has(item.id))];
        const total = res?.totalElements ?? prev.totalElements;
        return {
          ...prev,
          items: merged,
          page: res?.page ?? nextPage,
          totalElements: total,
        };
      });
    } catch (error) {
      setLoadMoreError(error?.message || 'Could not load more photographs.');
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handlePostDeleted = (deletedPostId) => {
    const nextTotal = Math.max(0, feed.totalElements - 1);
    setFeed((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== deletedPostId),
      totalElements: Math.max(0, prev.totalElements - 1),
    }));
    onTotalChangeRef.current?.(nextTotal);
  };

  if (isDifferentUserPending) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4" aria-busy="true">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="aspect-square animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]"
          />
        ))}
      </div>
    );
  }

  if (feed.error && feed.items.length === 0) {
    return <AlertBanner variant="error" message={feed.error} />;
  }

  if (feed.items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
          <Camera className="h-5 w-5" />
        </span>
        <h2 className="mt-4 text-base font-semibold tracking-tight text-[var(--text-primary)]">
          {isOwner ? 'Your gallery is waiting for its first frame' : 'No photographs yet'}
        </h2>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
          {isOwner
            ? 'Upload a favorite shot in JPG or PNG format to start curating your personal archive.'
            : `${owner?.displayName || 'This photographer'} hasn't published any photographs yet.`}
        </p>
        {isOwner && onOpenUpload && (
          <Button variant="accent" size="sm" onClick={onOpenUpload} className="mt-5">
            <Plus className="h-4 w-4" />
            Upload first photo
          </Button>
        )}
      </div>
    );
  }

  const hasMore = feed.items.length < feed.totalElements;

  return (
    <div className="space-y-6">
      {feed.error && <AlertBanner variant="error" message={feed.error} />}

      <div
        className={`grid grid-cols-2 gap-3 transition-opacity sm:grid-cols-3 sm:gap-4 ${
          isRefreshingSameUser ? 'opacity-70' : 'opacity-100'
        }`}
      >
        {feed.items.map((post) => {
          const thumbUrl = getOptimizedImageUrl(post.imageUrl, {
            width: 700,
            height: 700,
            crop: 'fill',
          });

          return (
            <button
              key={post.id}
              type="button"
              onClick={() => setActivePost(post)}
              className="group relative aspect-square cursor-pointer overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-left focus-visible:outline-none"
            >
              <img
                src={thumbUrl}
                alt={`Photograph published ${formatDateTime(post.createdAt)}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
            </button>
          );
        })}
      </div>

      {loadMoreError && <AlertBanner variant="error" message={loadMoreError} />}

      {hasMore && (
        <div className="flex justify-center pt-2">
          <Button
            variant="secondary"
            size="md"
            isLoading={isLoadingMore}
            onClick={handleLoadMore}
          >
            Load more ({feed.items.length} of {feed.totalElements})
          </Button>
        </div>
      )}

      <PhotoLightboxModal
        post={activePost}
        owner={owner}
        isOwner={isOwner}
        onClose={() => setActivePost(null)}
        onDeleted={handlePostDeleted}
      />
    </div>
  );
}
