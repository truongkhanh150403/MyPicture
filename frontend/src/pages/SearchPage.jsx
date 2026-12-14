import { useEffect, useState } from 'react';
import { Compass, Search, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { userApi } from '../api';
import UserCard from '../components/friends/UserCard';
import AlertBanner from '../components/ui/AlertBanner';
import Button from '../components/ui/Button';
import { useDebounce } from '../utils/useDebounce';

const PAGE_SIZE = 12;

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [inputValue, setInputValue] = useState(() => searchParams.get('q') || '');

  const debouncedValue = useDebounce(inputValue, 350);
  const trimmedQuery = debouncedValue.trim();

  const [results, setResults] = useState({
    query: '',
    items: [],
    page: 0,
    totalElements: 0,
    error: '',
  });
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState('');

  useEffect(() => {
    setSearchParams(trimmedQuery ? { q: trimmedQuery } : {}, { replace: true });
  }, [trimmedQuery, setSearchParams]);

  useEffect(() => {
    if (!trimmedQuery) return undefined;

    const controller = new AbortController();

    userApi
      .searchUsers({ q: trimmedQuery, page: 0, size: PAGE_SIZE, signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        setResults({
          query: trimmedQuery,
          items: res?.content || [],
          page: res?.page ?? 0,
          totalElements: res?.totalElements ?? 0,
          error: '',
        });
        setLoadMoreError('');
      })
      .catch((error) => {
        if (error?.isCanceled || controller.signal.aborted) return;
        setResults({
          query: trimmedQuery,
          items: [],
          page: 0,
          totalElements: 0,
          error: error?.message || 'Search failed. Please try again.',
        });
      });

    return () => controller.abort();
  }, [trimmedQuery]);

  const handleLoadMore = async () => {
    if (isLoadingMore || !trimmedQuery) return;
    setIsLoadingMore(true);
    setLoadMoreError('');

    try {
      const nextPage = results.page + 1;
      const res = await userApi.searchUsers({
        q: trimmedQuery,
        page: nextPage,
        size: PAGE_SIZE,
      });
      const incoming = res?.content || [];

      setResults((prev) => {
        const existingIds = new Set(prev.items.map((u) => u.id));
        return {
          ...prev,
          items: [...prev.items, ...incoming.filter((u) => !existingIds.has(u.id))],
          page: res?.page ?? nextPage,
          totalElements: res?.totalElements ?? prev.totalElements,
        };
      });
    } catch (error) {
      setLoadMoreError(error?.message || 'Unable to load more results.');
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleRelationChange = (targetUserId, nextRelation) => {
    setResults((prev) => ({
      ...prev,
      items: prev.items.map((person) =>
        person.id === targetUserId ? { ...person, ...nextRelation } : person
      ),
    }));
  };

  const isSearching = Boolean(trimmedQuery) && results.query !== trimmedQuery;
  const hasMore = results.items.length < results.totalElements;

  return (
    <section className="space-y-6">
      {/* Search Header */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Discover Photographers
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Search people by display name to explore their galleries and send friend invitations.
        </p>

        <div className="relative mt-5">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Search by display name (e.g. Alice Nguyen)..."
            aria-label="Search users by display name"
            className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pr-10 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--text-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
          />
          {inputValue && (
            <button
              type="button"
              onClick={() => setInputValue('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Results Area */}
      {!trimmedQuery ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
            <Compass className="h-5 w-5" />
          </span>
          <h2 className="mt-4 text-base font-semibold tracking-tight text-[var(--text-primary)]">
            Find friends on MyPicture
          </h2>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
            Start typing a name above to search across all registered photographers.
          </p>
        </div>
      ) : isSearching ? (
        <div className="grid gap-3 sm:grid-cols-2" aria-busy="true">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-20 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]"
            />
          ))}
        </div>
      ) : results.error ? (
        <AlertBanner variant="error" message={results.error} />
      ) : results.items.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-14 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            No photographers matching &ldquo;{trimmedQuery}&rdquo;
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Try searching with a different part of their display name.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold tracking-widest text-[var(--text-secondary)] uppercase">
              Search Results
            </span>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {results.totalElements} {results.totalElements === 1 ? 'MATCH' : 'MATCHES'}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {results.items.map((person) => (
              <UserCard
                key={person.id}
                person={person}
                onRelationChange={handleRelationChange}
              />
            ))}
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
                Load more ({results.items.length} of {results.totalElements})
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
