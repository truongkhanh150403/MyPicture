import { useEffect, useState } from 'react';
import { Compass, Inbox, Users } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { friendApi } from '../api';
import UserCard from '../components/friends/UserCard';
import AlertBanner from '../components/ui/AlertBanner';
import Button from '../components/ui/Button';
import { formatDateTime } from '../utils/formatDate';

const PAGE_SIZE = 12;

export default function FriendsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'requests' ? 'requests' : 'friends';
  const [activeTab, setActiveTab] = useState(initialTab);

  const [friendsState, setFriendsState] = useState({
    loaded: false,
    items: [],
    page: 0,
    totalElements: 0,
    error: '',
  });

  const [requestsState, setRequestsState] = useState({
    loaded: false,
    items: [],
    page: 0,
    totalElements: 0,
    error: '',
  });

  const [loadingMoreFriends, setLoadingMoreFriends] = useState(false);
  const [loadingMoreRequests, setLoadingMoreRequests] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    friendApi
      .getFriends({ page: 0, size: PAGE_SIZE, signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        setFriendsState({
          loaded: true,
          items: res?.content || [],
          page: res?.page ?? 0,
          totalElements: res?.totalElements ?? 0,
          error: '',
        });
      })
      .catch((error) => {
        if (error?.isCanceled || controller.signal.aborted) return;
        setFriendsState({
          loaded: true,
          items: [],
          page: 0,
          totalElements: 0,
          error: error?.message || 'Failed to load friends list.',
        });
      });

    friendApi
      .getIncomingRequests({ page: 0, size: PAGE_SIZE, signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        const incomingTotal = res?.totalElements ?? 0;
        setRequestsState({
          loaded: true,
          items: res?.content || [],
          page: res?.page ?? 0,
          totalElements: incomingTotal,
          error: '',
        });
      })
      .catch((error) => {
        if (error?.isCanceled || controller.signal.aborted) return;
        setRequestsState({
          loaded: true,
          items: [],
          page: 0,
          totalElements: 0,
          error: error?.message || 'Failed to load incoming requests.',
        });
      });

    return () => controller.abort();
  }, []);

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    setStatusNotice('');
    setSearchParams(tab === 'requests' ? { tab: 'requests' } : {}, { replace: true });
  };

  const handleLoadMoreFriends = async () => {
    if (loadingMoreFriends) return;
    setLoadingMoreFriends(true);
    try {
      const nextPage = friendsState.page + 1;
      const res = await friendApi.getFriends({ page: nextPage, size: PAGE_SIZE });
      const incoming = res?.content || [];
      setFriendsState((prev) => {
        const existingIds = new Set(prev.items.map((u) => u.id));
        return {
          ...prev,
          items: [...prev.items, ...incoming.filter((u) => !existingIds.has(u.id))],
          page: res?.page ?? nextPage,
          totalElements: res?.totalElements ?? prev.totalElements,
        };
      });
    } catch (error) {
      setFriendsState((prev) => ({
        ...prev,
        error: error?.message || 'Could not load more friends.',
      }));
    } finally {
      setLoadingMoreFriends(false);
    }
  };

  const handleLoadMoreRequests = async () => {
    if (loadingMoreRequests) return;
    setLoadingMoreRequests(true);
    try {
      const nextPage = requestsState.page + 1;
      const res = await friendApi.getIncomingRequests({ page: nextPage, size: PAGE_SIZE });
      const incoming = res?.content || [];
      setRequestsState((prev) => {
        const existingIds = new Set(prev.items.map((r) => r.id));
        return {
          ...prev,
          items: [...prev.items, ...incoming.filter((r) => !existingIds.has(r.id))],
          page: res?.page ?? nextPage,
          totalElements: res?.totalElements ?? prev.totalElements,
        };
      });
    } catch (error) {
      setRequestsState((prev) => ({
        ...prev,
        error: error?.message || 'Could not load more invitations.',
      }));
    } finally {
      setLoadingMoreRequests(false);
    }
  };

  const handleFriendRelationChange = (friendUserId, nextRelation) => {
    if (nextRelation.friendStatus === 'NONE') {
      const removedFriend = friendsState.items.find((f) => f.id === friendUserId);
      setFriendsState((prev) => ({
        ...prev,
        items: prev.items.filter((f) => f.id !== friendUserId),
        totalElements: Math.max(0, prev.totalElements - 1),
      }));
      if (removedFriend) {
        setStatusNotice(`Removed ${removedFriend.displayName} from your friends.`);
      }
    }
  };

  const handleIncomingRelationChange = (requestItem, nextRelation) => {
    setRequestsState((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== requestItem.id),
      totalElements: Math.max(0, prev.totalElements - 1),
    }));

    if (nextRelation.friendStatus === 'FRIEND') {
      const newFriend = {
        ...requestItem.from,
        friendStatus: 'FRIEND',
        pendingRequestId: null,
      };
      setFriendsState((prev) => {
        const alreadyListed = prev.items.some((f) => f.id === newFriend.id);
        return {
          ...prev,
          items: alreadyListed ? prev.items : [newFriend, ...prev.items],
          totalElements: prev.totalElements + 1,
        };
      });
      setStatusNotice(`You and ${requestItem.from.displayName} are now friends.`);
    }
  };

  return (
    <section className="space-y-6">
      {/* Page Header & Tabs */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Friends &amp; Invitations
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Manage your photography circle and respond to incoming friend requests.
            </p>
          </div>

          <Link to="/search">
            <Button variant="secondary" size="sm">
              <Compass className="h-3.5 w-3.5" />
              Find people
            </Button>
          </Link>
        </div>

        <div
          role="tablist"
          aria-label="Friends sections"
          className="mt-6 flex gap-2 border-t border-[var(--border-subtle)] pt-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'friends'}
            onClick={() => handleSelectTab('friends')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'friends'
                ? 'bg-[var(--text-primary)] text-white'
                : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>My Friends</span>
            {friendsState.loaded && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === 'friends'
                    ? 'bg-white/15 text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {friendsState.totalElements}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'requests'}
            onClick={() => handleSelectTab('requests')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'requests'
                ? 'bg-[var(--text-primary)] text-white'
                : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Inbox className="h-4 w-4" />
            <span>Incoming Requests</span>
            {requestsState.loaded && requestsState.totalElements > 0 && (
              <span className="rounded-full bg-[var(--accent-primary)] px-2 py-0.5 text-xs font-semibold text-white">
                {requestsState.totalElements}
              </span>
            )}
          </button>
        </div>
      </div>

      {statusNotice && <AlertBanner variant="success" message={statusNotice} />}

      {/* Tab Content: My Friends */}
      {activeTab === 'friends' && (
        <div role="tabpanel" className="space-y-4">
          {!friendsState.loaded ? (
            <div className="grid gap-3 sm:grid-cols-2" aria-busy="true">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-20 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]"
                />
              ))}
            </div>
          ) : friendsState.error && friendsState.items.length === 0 ? (
            <AlertBanner variant="error" message={friendsState.error} />
          ) : friendsState.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-16 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                <Users className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-base font-semibold tracking-tight text-[var(--text-primary)]">
                No friends in your circle yet
              </h2>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
                Discover fellow photographers by name and send a friend request to stay connected.
              </p>
              <Link to="/search" className="mt-5">
                <Button variant="accent" size="sm">
                  <Compass className="h-4 w-4" />
                  Discover photographers
                </Button>
              </Link>
            </div>
          ) : (
            <>
              {friendsState.error && <AlertBanner variant="error" message={friendsState.error} />}

              <div className="grid gap-3 sm:grid-cols-2">
                {friendsState.items.map((friend) => (
                  <UserCard
                    key={friend.id}
                    person={friend}
                    onRelationChange={handleFriendRelationChange}
                  />
                ))}
              </div>

              {friendsState.items.length < friendsState.totalElements && (
                <div className="flex justify-center pt-2">
                  <Button
                    variant="secondary"
                    size="md"
                    isLoading={loadingMoreFriends}
                    onClick={handleLoadMoreFriends}
                  >
                    Load more ({friendsState.items.length} of {friendsState.totalElements})
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Tab Content: Incoming Requests */}
      {activeTab === 'requests' && (
        <div role="tabpanel" className="space-y-4">
          {!requestsState.loaded ? (
            <div className="grid gap-3 sm:grid-cols-2" aria-busy="true">
              {Array.from({ length: 2 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-20 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]"
                />
              ))}
            </div>
          ) : requestsState.error && requestsState.items.length === 0 ? (
            <AlertBanner variant="error" message={requestsState.error} />
          ) : requestsState.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-16 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                <Inbox className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-base font-semibold tracking-tight text-[var(--text-primary)]">
                No pending friend invitations
              </h2>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
                When another photographer invites you to connect, their request will appear here.
              </p>
            </div>
          ) : (
            <>
              {requestsState.error && <AlertBanner variant="error" message={requestsState.error} />}

              <div className="grid gap-3 sm:grid-cols-2">
                {requestsState.items.map((reqItem) => {
                  const sender = {
                    ...reqItem.from,
                    friendStatus: 'PENDING_RECEIVED',
                    pendingRequestId: reqItem.id,
                  };
                  const receivedText = formatDateTime(reqItem.createdAt);

                  return (
                    <UserCard
                      key={reqItem.id}
                      person={sender}
                      subtitle={receivedText ? `Received ${receivedText}` : 'Sent you a request'}
                      onRelationChange={(_userId, nextRelation) =>
                        handleIncomingRelationChange(reqItem, nextRelation)
                      }
                    />
                  );
                })}
              </div>

              {requestsState.items.length < requestsState.totalElements && (
                <div className="flex justify-center pt-2">
                  <Button
                    variant="secondary"
                    size="md"
                    isLoading={loadingMoreRequests}
                    onClick={handleLoadMoreRequests}
                  >
                    Load more ({requestsState.items.length} of {requestsState.totalElements})
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
