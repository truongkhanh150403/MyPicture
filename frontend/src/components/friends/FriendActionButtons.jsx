import { useState } from 'react';
import { Check, Clock, UserCheck, UserMinus, UserPlus, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { friendApi } from '../../api';
import { FRIENDS_UPDATED_EVENT } from '../layout/AppLayout';
import Button from '../ui/Button';

function notifyFriendsBadgeChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(FRIENDS_UPDATED_EVENT));
  }
}

export default function FriendActionButtons({
  targetUserId,
  friendStatus,
  pendingRequestId = null,
  size = 'sm',
  onRelationChange,
  onError,
}) {
  const [busyAction, setBusyAction] = useState(''); // '' | 'send' | 'cancel' | 'accept' | 'decline' | 'unfriend'
  const [confirmUnfriend, setConfirmUnfriend] = useState(false);

  const isBusy = Boolean(busyAction);

  const handleSendRequest = async () => {
    onError?.('');
    setBusyAction('send');
    try {
      const created = await friendApi.sendRequest(targetUserId);
      onRelationChange?.({
        friendStatus: 'PENDING_SENT',
        pendingRequestId: created?.id || null,
      });
    } catch (error) {
      onError?.(error?.message || 'Could not send friend request.');
    } finally {
      setBusyAction('');
    }
  };

  const handleCancelRequest = async () => {
    if (!pendingRequestId) return;
    onError?.('');
    setBusyAction('cancel');
    try {
      await friendApi.cancelRequest(pendingRequestId);
      onRelationChange?.({
        friendStatus: 'NONE',
        pendingRequestId: null,
      });
    } catch (error) {
      onError?.(error?.message || 'Could not cancel friend request.');
    } finally {
      setBusyAction('');
    }
  };

  const handleAcceptRequest = async () => {
    if (!pendingRequestId) return;
    onError?.('');
    setBusyAction('accept');
    try {
      await friendApi.acceptRequest(pendingRequestId);
      notifyFriendsBadgeChanged();
      onRelationChange?.({
        friendStatus: 'FRIEND',
        pendingRequestId: null,
      });
    } catch (error) {
      onError?.(error?.message || 'Could not accept friend request.');
    } finally {
      setBusyAction('');
    }
  };

  const handleDeclineRequest = async () => {
    if (!pendingRequestId) return;
    onError?.('');
    setBusyAction('decline');
    try {
      await friendApi.declineRequest(pendingRequestId);
      notifyFriendsBadgeChanged();
      onRelationChange?.({
        friendStatus: 'NONE',
        pendingRequestId: null,
      });
    } catch (error) {
      onError?.(error?.message || 'Could not decline friend request.');
    } finally {
      setBusyAction('');
    }
  };

  const handleUnfriend = async () => {
    onError?.('');
    setBusyAction('unfriend');
    try {
      await friendApi.unfriend(targetUserId);
      setConfirmUnfriend(false);
      onRelationChange?.({
        friendStatus: 'NONE',
        pendingRequestId: null,
      });
    } catch (error) {
      onError?.(error?.message || 'Could not remove friend.');
    } finally {
      setBusyAction('');
    }
  };

  if (friendStatus === 'SELF') {
    return (
      <Link
        to="/profile"
        className="inline-flex h-8 items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        Your gallery
      </Link>
    );
  }

  if (friendStatus === 'PENDING_SENT') {
    return (
      <Button
        variant="secondary"
        size={size}
        disabled={!pendingRequestId || isBusy}
        isLoading={busyAction === 'cancel'}
        onClick={handleCancelRequest}
        title="Cancel sent friend request"
      >
        {busyAction !== 'cancel' && <Clock className="h-3.5 w-3.5 text-[var(--accent-primary)]" />}
        Cancel request
      </Button>
    );
  }

  if (friendStatus === 'PENDING_RECEIVED') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="accent"
          size={size}
          disabled={!pendingRequestId || isBusy}
          isLoading={busyAction === 'accept'}
          onClick={handleAcceptRequest}
        >
          {busyAction !== 'accept' && <Check className="h-3.5 w-3.5" />}
          Accept
        </Button>

        <Button
          variant="secondary"
          size={size}
          disabled={!pendingRequestId || isBusy}
          isLoading={busyAction === 'decline'}
          onClick={handleDeclineRequest}
        >
          {busyAction !== 'decline' && <X className="h-3.5 w-3.5" />}
          Decline
        </Button>
      </div>
    );
  }

  if (friendStatus === 'FRIEND') {
    if (confirmUnfriend) {
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            variant="danger"
            size="sm"
            isLoading={busyAction === 'unfriend'}
            onClick={handleUnfriend}
          >
            <UserMinus className="h-3.5 w-3.5" />
            Unfriend
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={isBusy}
            onClick={() => setConfirmUnfriend(false)}
          >
            Keep
          </Button>
        </div>
      );
    }

    return (
      <Button
        variant="secondary"
        size={size}
        onClick={() => setConfirmUnfriend(true)}
        title="Click to manage friendship"
      >
        <UserCheck className="h-3.5 w-3.5 text-emerald-700" />
        Friends
      </Button>
    );
  }

  return (
    <Button
      variant="primary"
      size={size}
      isLoading={busyAction === 'send'}
      onClick={handleSendRequest}
    >
      {busyAction !== 'send' && <UserPlus className="h-3.5 w-3.5" />}
      Add friend
    </Button>
  );
}
