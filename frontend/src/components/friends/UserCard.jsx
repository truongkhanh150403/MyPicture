import { useState } from 'react';
import { Link } from 'react-router-dom';
import AlertBanner from '../ui/AlertBanner';
import Avatar from '../ui/Avatar';
import FriendActionButtons from './FriendActionButtons';

export default function UserCard({ person, subtitle = '', onRelationChange }) {
  const [actionError, setActionError] = useState('');

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-2xs transition-colors hover:border-[var(--border-strong)]">
      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
        <Link
          to={`/users/${person.id}`}
          className="group flex min-w-0 items-center gap-3.5 rounded-lg focus-visible:outline-none"
        >
          <Avatar src={person.avatarUrl} name={person.displayName} size="md" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
              {person.displayName}
            </p>
            {subtitle ? (
              <p className="truncate text-xs text-[var(--text-muted)]">{subtitle}</p>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">View gallery</p>
            )}
          </div>
        </Link>

        <div className="flex shrink-0 items-center">
          <FriendActionButtons
            targetUserId={person.id}
            friendStatus={person.friendStatus}
            pendingRequestId={person.pendingRequestId}
            onRelationChange={(nextRelation) => onRelationChange?.(person.id, nextRelation)}
            onError={setActionError}
          />
        </div>
      </div>

      {actionError && <AlertBanner variant="error" message={actionError} className="mt-3" />}
    </div>
  );
}
